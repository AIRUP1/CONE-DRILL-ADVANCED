import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { analyses, analysisResults, coneDrillSessions } from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { invokeLLM, type Message } from "./_core/llm";
import { storagePut } from "./storage";
import { createRequire } from "module";
import express from "express";
import { kindForMovement } from "@shared/referenceLibrary";
import { formatPrinciplesForPrompt } from "@shared/principlesLibrary";
import type { Express } from "express";
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-require-imports
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const multer = require("multer") as any;

// ─── Pose Service Helper ──────────────────────────────────────────────────────
const POSE_SERVICE_URL = process.env.POSE_SERVICE_URL ?? "http://localhost:5001";

async function fetchFileFromStorage(videoKey: string): Promise<Buffer | null> {
  try {
    // The storage proxy serves files at /manus-storage/{key}
    // We need to fetch from the internal server URL
    const { storageGetSignedUrl } = await import("./storage");
    const signedUrl = await storageGetSignedUrl(videoKey);
    const resp = await fetch(signedUrl, { signal: AbortSignal.timeout(60_000) });
    if (!resp.ok) {
      console.error(`[PoseService] Failed to fetch file from storage: ${resp.status}`);
      return null;
    }
    const arrayBuf = await resp.arrayBuffer();
    return Buffer.from(arrayBuf);
  } catch (err) {
    console.error("[PoseService] fetchFileFromStorage error:", err);
    return null;
  }
}

async function callPoseService(
  endpoint: "analyze-photo" | "analyze-video" | "analyze-movement",
  fileBuffer: Buffer,
  filename: string,
  mimetype: string,
  fields: Record<string, string> = {}
): Promise<Record<string, unknown> | null> {
  try {
    // Use FormData via node built-in fetch (Node 18+)
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(fileBuffer)], { type: mimetype });
    formData.append("file", blob, filename);
    for (const [k, v] of Object.entries(fields)) formData.append(k, v);

    const response = await fetch(`${POSE_SERVICE_URL}/${endpoint}`, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(120_000), // 2 min timeout for video
    });

    if (!response.ok) {
      console.error(`[PoseService] ${endpoint} returned ${response.status}`);
      return null;
    }
    return (await response.json()) as Record<string, unknown>;
  } catch (err) {
    console.error(`[PoseService] ${endpoint} error:`, err);
    return null;
  }
}

async function persistBase64Frame(
  b64: string,
  keyPrefix: string,
  mimeType = "image/png"
): Promise<string | null> {
  try {
    const buf = Buffer.from(b64, "base64");
    const key = `${keyPrefix}-${Date.now()}.png`;
    const { url } = await storagePut(key, buf, mimeType);
    return url;
  } catch (err) {
    console.error("[PoseService] Failed to persist frame:", err);
    return null;
  }
}

// ─── Analysis AI Helper ───────────────────────────────────────────────────────

export async function runBiomechanicalAnalysis(
  sport: string,
  movementType: string,
  videoUrl: string | null,
  poseEvidence: Record<string, unknown> | null = null
) {
  const sportContext: Record<string, string> = {
    running: `You are an elite biomechanics coach specializing in running form analysis, with deep expertise in ExRx.net exercise science principles. Analyze the athlete's running technique with expert precision.

Key ExRx biomechanics references for running:
- Propulsion phase: full triple extension (ankle plantar flexion, knee extension, hip extension)
- Drive phase: knee drive to hip height, ankle locked in dorsiflexion
- Landing: midfoot/forefoot strike under center of mass, 15-20° knee flexion at contact
- Recovery: heel flick toward buttock, minimize ground contact time
- Primary muscles: Gluteus Maximus (hip extension), Hamstrings (hip ext + knee flex), Gastrocnemius/Soleus (plantar flexion), Iliopsoas (hip flexion drive)
- Stretch-shortening cycle: Achilles tendon stores/releases elastic energy
- Optimal ExRx exercises: Hip Thrust (https://exrx.net/WeightExercises/GluteusMaximus/BBHipThrust), Nordic Curl (https://exrx.net/WeightExercises/Hamstrings/NordicHamstringCurl), Single-Leg Calf Raise (https://exrx.net/WeightExercises/Gastrocnemius/BWOneCalfRaise)`,
    catching: `You are an elite sports performance coach specializing in catching mechanics, with deep expertise in ExRx.net upper extremity biomechanics. Analyze the athlete's catching technique with expert precision.

Key ExRx biomechanics references for catching:
- Scapulohumeral rhythm: 2:1 ratio of glenohumeral to scapulothoracic movement
- Rotator cuff (SITS muscles) centers the humeral head during all arm movements
- Optimal catch position: 90° shoulder abduction, 90° external rotation, 90-120° elbow flexion
- Deceleration: eccentric rotator cuff and posterior deltoid control
- Primary muscles: Rotator Cuff (stabilizer), Posterior Deltoid (preparation), Biceps Brachii (elbow control), Serratus Anterior (scapular stability)
- Optimal ExRx exercises: Face Pull (https://exrx.net/WeightExercises/DeltoidPosterior/CBFacePull), External Rotation (https://exrx.net/WeightExercises/RotatorCuff/CBExternalRotation), Scapular Push-Up (https://exrx.net/WeightExercises/SerratusAnterior/BWScapularPushup)`,
    cone_drills: `You are an elite agility and speed coach specializing in cone drill performance, with deep expertise in ExRx.net deceleration and change-of-direction biomechanics. Analyze the athlete's agility drill execution with expert precision.

Key ExRx biomechanics references for cone drills:
- Deceleration: eccentric quad/hamstring strength critical, COG must lower before direction change
- Penultimate step: longer second-to-last step lowers COG and positions for explosive push-off
- Direction change: foot plant 45-90° to new direction, knee tracks over 2nd toe (NO valgus)
- Re-acceleration: immediate forward lean, short powerful first steps
- Primary muscles: Gluteus Medius (frontal plane stability), Quadriceps (eccentric decel + concentric accel), Hamstrings (eccentric decel), Peroneals (ankle stability)
- ACL injury prevention: knee must NOT collapse inward (valgus) at plant — this is the primary mechanism of ACL tears
- Optimal ExRx exercises: Single-Leg Squat (https://exrx.net/WeightExercises/Quadriceps/BWBulgarianSplitSquat), Nordic Curl (https://exrx.net/WeightExercises/Hamstrings/NordicHamstringCurl), Lateral Band Walk (https://exrx.net/WeightExercises/GluteusMedius/BWLateralBandWalk)`,
    sprint: `You are an elite sprint coach and biomechanist (track & field, straight-line speed). Analyze the athlete's sprint mechanics against the phases of a 100 m / 40-yard dash.

Key references for straight-line sprinting:
- Start/drive phase (0–~30 m): large forward trunk lean (~45° → progressively upright), shin angles ~40–50° at first contact, full triple extension, long ground contacts pushing BEHIND the centre of mass, heels recover low.
- Transition (~30–60 m): gradual trunk rise, stride length increases before frequency peaks.
- Max-velocity (~60 m+): tall posture, hips high, high knee drive to ~hip height, foot strikes under the centre of mass with a "claw" action, ground contact ≈ 0.08–0.11 s elite, step frequency ≈ 4.5–5 Hz, minimal vertical oscillation.
- Faults: overstriding (foot well ahead of COM), trunk rising too early, lateral arm cross-over, heel-first contact, excessive backside mechanics, asymmetric arm drive.
- Broadcast race film pans and zooms: only angles, phase timing and step frequency are measurable. Speed and distance are NOT measurable without a static calibrated camera.
- Optimal ExRx references: https://exrx.net/Sports/Sprint , Hip Thrust (https://exrx.net/WeightExercises/GluteusMaximus/BBHipThrust), Nordic Curl (https://exrx.net/WeightExercises/Hamstrings/NordicHamstringCurl).`,
    combine: `You are an NFL Combine performance coach analysing the five standard drills: 40-yard dash, 20-yard (pro) shuttle, 3-cone (L-drill), vertical jump and broad jump. Judge technique against what each drill rewards and report only what the supplied measurements support.

Drill essentials:
- 40-yard dash: low 3-point start, drive angle, 10-yd split quality, upright transition, no overstride.
- 20-yard shuttle (5-10-5): short first steps, low COM at both 180° plants, hand touch of the line, no crossover, fast re-acceleration (first 3 steps).
- 3-cone: tight inside-foot plants, hip/shoulder dip around cone 2, minimal arc width, lean into the bend, speed carried through the weave.
- Vertical jump: counter-movement depth ~90–110° knee flexion, coordinated arm swing, full triple extension, flight-time height h = g·t²/8 (flight time is the only no-calibration height method; the official score is a Vertec reach).
- Broad jump: takeoff angle ~35–45°, deep hip load, aggressive arm swing, full extension at takeoff, knees/hips flexed to absorb and hold the landing.
- Knee valgus at plant is the main ACL-risk flag in the cutting drills; describe it as exposure, never as a diagnosis.`,
  };

  const systemPrompt = `${sportContext[sport] ?? sportContext.running}${formatPrinciplesForPrompt(sport, movementType)}
  
	You must return a detailed biomechanical analysis as structured JSON. Be specific, technical, and actionable.
For coachingTips, ALWAYS include relevant ExRx.net URLs (exrxUrl) and exercise names (exrxExercise) to give athletes direct access to corrective exercises. Use real ExRx URLs like https://exrx.net/WeightExercises/[Muscle]/[ExerciseName] or https://exrx.net/Kinesiology/[Topic] or https://exrx.net/Sports/Sprint.

Evidence and safety rules:
- Separate observed (directly supported by supplied pose evidence), derived (calculated from supported inputs), and inferred (reasoned from biomechanics) claims in the technicalAnalysis fields.
- Do not diagnose injury or pathology. Describe performance limitations and tissue-load exposure only; recommend a qualified clinician for high-load exposure or symptoms.
- Never invent video timestamps, distances, forces, torque, power, COM paths, or angular velocity. If camera calibration, frame sampling, or a required measurement is unavailable, write "Not measurable from this capture" and identify the limitation.
- If the pose evidence contains movementMetrics, quote those numbers exactly and respect its "limits" array: anything listed there is NOT measurable. Never replace a missing speed/distance/jump height with an estimate from general knowledge.
- Every kinetic or performance number must be explicitly labelled as an estimate with its assumptions and confidence. Do not present a derived estimate as a direct measurement.
- Muscle activation is inferred from kinematics, not EMG, unless a direct EMG source is supplied.
- Use coach-level language, metric units, and timestamp formatting MM:SS.ms when a timestamp is supported.`;

  const userPrompt = `Analyze this ${sport} movement — specifically: ${movementType}.
	${videoUrl ? `Video reference: ${videoUrl}` : "No video reference is available. State the resulting measurement limits."}

Pose evidence from YOLO11 Pose + MediaPipe (use only as a measured input where confidence and sampling support it):
${poseEvidence ? JSON.stringify(poseEvidence) : "No pose evidence was available. Do not claim direct observation of movement values."}

Return a JSON object with this exact schema:
{
  "formScore": <number 0-100>,
  "overallGrade": <"A+" | "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "D" | "F">,
  "summary": <2-3 sentence expert summary of the athlete's form>,
  "phaseBreakdown": [
    {
      "phase": <phase name>,
      "score": <0-100>,
      "description": <what happens in this phase>,
      "observation": <specific observation about the athlete's execution>
    }
  ],
  "jointAngles": [
    {
      "joint": <joint name>,
      "observed": <angle in degrees as number>,
      "optimal": <optimal angle range as string e.g. "15-25°">,
      "status": <"optimal" | "slight_deviation" | "needs_work">
    }
  ],
  "muscleActivation": [
    {
      "muscle": <muscle group name>,
      "activation": <"low" | "moderate" | "high" | "very_high">,
      "role": <role in this movement>
    }
  ],
  "keyMetrics": [
    {
      "label": <metric name>,
      "value": <value as string with units>,
      "benchmark": <elite benchmark as string>,
      "status": <"excellent" | "good" | "average" | "below_average">
    }
  ],
  "coachingTips": [
    {
      "category": <"critical" | "important" | "minor">,
      "error": <specific error observed>,
      "fix": <specific actionable correction>,
      "drill": <optional drill to practice the fix>,
      "exrxUrl": <optional ExRx.net URL for a relevant exercise or reference, e.g. "https://exrx.net/WeightExercises/Hamstrings/BBRomanianDeadlift" or "https://exrx.net/Sports/Sprint">,
      "exrxExercise": <optional short name of the ExRx exercise or page, e.g. "Romanian Deadlift" or "Speed & Agility">
    }
  ],
  "technicalAnalysis": {
    "exerciseIdentification": {
      "name": <identified exercise or most probable candidate>,
      "aliases": <common variants>,
      "classification": <Basic/Auxiliary>,
      "mechanics": <Compound/Isolated>,
      "forceType": <Push/Pull/hybrid; linear/rotational>,
      "planesOfMotion": <anatomical planes>,
      "kineticChain": <open/closed; unilateral/bilateral>,
      "movementPattern": <squat/hinge/lunge/push/pull/rotate/gait/COD/carry>,
      "setup": <implement, stance, grip, apparent load or capture limitation>,
      "evidence": <Observed/Derived/Inferred label and limitation>
    },
    "measurementLimits": {
      "cameraAngle": <support/limitation>, "occlusion": <support/limitation>, "frameRate": <support/limitation>, "calibration": <support/limitation>, "confidence": <low/moderate/high with reason>, "summary": <plain-language limitation summary>
    },
    "phaseKinematics": [
      {
        "phase": <setup/eccentric/amortization/concentric/terminal/recovery or sport phase>,
        "timestamp": <MM:SS.ms or "Not measurable from this capture">,
        "duration": <seconds or unavailable>, "tempo": <ratio or unavailable>,
        "jointKinematics": <angles/actions with evidence label>, "rangeOfMotion": <achieved vs expected or unavailable>, "comPath": <observed/derived/unavailable>, "evidence": <Observed/Derived/Inferred>
      }
    ],
    "kinetics": {
      "torque": <τ = F × r⊥ estimate or unavailable>, "impulse": <J = F × t = Δp estimate or unavailable>, "workPower": <W = F × d; P = W/t estimate or unavailable>, "forceVelocity": <classification or unavailable>, "elasticContribution": <SSC note with support level>, "evidence": <assumptions and confidence>
    },
    "codAnalysis": {
      "applicable": <boolean>, "approachVelocity": <value/estimate/unavailable>, "penultimateContact": <COM-lowering assessment>, "finalPlant": <plant/COM/trunk assessment>, "brakingImpulse": <estimate/unavailable>, "reaccelerationImpulse": <estimate/unavailable>, "codDeficit": <estimate/unavailable>, "movementEconomy": <energy leak assessment>, "evidence": <Observed/Derived/Inferred>
    },
    "muscleRoles": [
      { "muscle": <name>, "role": <Target/Synergist/Stabilizer/Dynamic Stabilizer/Antagonist Stabilizer>, "phaseActive": <phase>, "contraction": <concentric/eccentric/isometric>, "relativeDemand": <inferred low/moderate/high>, "lengthTension": <shortened/mid/lengthened>, "evidence": <inferred from kinematics, not EMG> }
    ],
    "faultAnalysis": [
      { "priority": <Critical/Moderate/Minor>, "fault": <root fault>, "timestamp": <supported timestamp or unavailable>, "jointOrRegion": <region>, "mechanicalConsequence": <force leak/moment-arm/impulse effect>, "probableCause": <possible contributor, not diagnosis>, "tissueLoadExposure": <descriptive only>, "evidence": <Observed/Derived/Inferred> }
    ],
    "prescription": {
      "immediateCues": <1-3 external-focus cues>, "setupCorrections": <setup/load adjustments>,
      "correctiveExercises": [{ "exercise": <name>, "setsRepsTempo": <dose>, "rationale": <mechanical rationale>, "exrxUrl": <valid ExRx URL> }],
      "progression": <advance criteria>, "retestProtocol": <camera angle + comparison metric>,
      "projectedImprovement": { "model": <physics model or "Not supported">, "calculation": <shown calculation or limitation>, "assumptions": <assumptions>, "expectedOutcome": <range or unavailable>, "confidence": <low/moderate/high> },
      "safetyNote": <non-diagnostic load-exposure and referral note if appropriate>
    }
  },
  "symmetryAnalysis": {
    "symmetryScore": <number 0-100, where 100 = perfect bilateral symmetry>,
    "symmetryGrade": <"Excellent" | "Good" | "Fair" | "Poor">,
    "summary": <1-2 sentence summary of bilateral symmetry findings>,
    "leftSide": [
      {
        "bodyPart": <body part name e.g. "Hip Flexion", "Knee Drive", "Arm Swing", "Ankle Dorsiflexion">,
        "value": <numeric measurement or activation % as number>,
        "unit": <unit string e.g. "°" or "%">,
        "status": <"dominant" | "normal" | "weak">
      }
    ],
    "rightSide": [
      {
        "bodyPart": <same body parts as leftSide, in same order>,
        "value": <numeric measurement>,
        "unit": <unit string>,
        "status": <"dominant" | "normal" | "weak">
      }
    ],
    "imbalances": [
      {
        "bodyPart": <body part with notable asymmetry>,
        "leftValue": <number>,
        "rightValue": <number>,
        "unit": <unit string>,
        "difference": <absolute difference as number>,
        "severity": <"critical" | "moderate" | "minor">,
        "recommendation": <specific corrective action>
      }
    ]
  }
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system" as const, content: systemPrompt },
      { role: "user" as const, content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "biomechanical_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            formScore: { type: "number" },
            overallGrade: { type: "string" },
            summary: { type: "string" },
            phaseBreakdown: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  phase: { type: "string" },
                  score: { type: "number" },
                  description: { type: "string" },
                  observation: { type: "string" },
                },
                required: ["phase", "score", "description", "observation"],
                additionalProperties: false,
              },
            },
            jointAngles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  joint: { type: "string" },
                  observed: { type: "number" },
                  optimal: { type: "string" },
                  status: { type: "string" },
                },
                required: ["joint", "observed", "optimal", "status"],
                additionalProperties: false,
              },
            },
            muscleActivation: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  muscle: { type: "string" },
                  activation: { type: "string" },
                  role: { type: "string" },
                },
                required: ["muscle", "activation", "role"],
                additionalProperties: false,
              },
            },
            keyMetrics: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: { type: "string" },
                  value: { type: "string" },
                  benchmark: { type: "string" },
                  status: { type: "string" },
                },
                required: ["label", "value", "benchmark", "status"],
                additionalProperties: false,
              },
            },
            coachingTips: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: { type: "string" },
                  error: { type: "string" },
                  fix: { type: "string" },
                  drill: { type: "string" },
                  exrxUrl: { type: "string" },
                  exrxExercise: { type: "string" },
                },
                required: ["category", "error", "fix", "drill", "exrxUrl", "exrxExercise"],
                additionalProperties: false,
              },
            },
            technicalAnalysis: {
              type: "object",
              properties: {
                exerciseIdentification: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    aliases: { type: "array", items: { type: "string" } },
                    classification: { type: "string" },
                    mechanics: { type: "string" },
                    forceType: { type: "string" },
                    planesOfMotion: { type: "string" },
                    kineticChain: { type: "string" },
                    movementPattern: { type: "string" },
                    setup: { type: "string" },
                    evidence: { type: "string" },
                  },
                  required: ["name", "aliases", "classification", "mechanics", "forceType", "planesOfMotion", "kineticChain", "movementPattern", "setup", "evidence"],
                  additionalProperties: false,
                },
                measurementLimits: {
                  type: "object",
                  properties: {
                    cameraAngle: { type: "string" },
                    occlusion: { type: "string" },
                    frameRate: { type: "string" },
                    calibration: { type: "string" },
                    confidence: { type: "string" },
                    summary: { type: "string" },
                  },
                  required: ["cameraAngle", "occlusion", "frameRate", "calibration", "confidence", "summary"],
                  additionalProperties: false,
                },
                phaseKinematics: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      phase: { type: "string" },
                      timestamp: { type: "string" },
                      duration: { type: "string" },
                      tempo: { type: "string" },
                      jointKinematics: { type: "string" },
                      rangeOfMotion: { type: "string" },
                      comPath: { type: "string" },
                      evidence: { type: "string" },
                    },
                    required: ["phase", "timestamp", "duration", "tempo", "jointKinematics", "rangeOfMotion", "comPath", "evidence"],
                    additionalProperties: false,
                  },
                },
                kinetics: {
                  type: "object",
                  properties: {
                    torque: { type: "string" },
                    impulse: { type: "string" },
                    workPower: { type: "string" },
                    forceVelocity: { type: "string" },
                    elasticContribution: { type: "string" },
                    evidence: { type: "string" },
                  },
                  required: ["torque", "impulse", "workPower", "forceVelocity", "elasticContribution", "evidence"],
                  additionalProperties: false,
                },
                codAnalysis: {
                  type: "object",
                  properties: {
                    applicable: { type: "boolean" },
                    approachVelocity: { type: "string" },
                    penultimateContact: { type: "string" },
                    finalPlant: { type: "string" },
                    brakingImpulse: { type: "string" },
                    reaccelerationImpulse: { type: "string" },
                    codDeficit: { type: "string" },
                    movementEconomy: { type: "string" },
                    evidence: { type: "string" },
                  },
                  required: ["applicable", "approachVelocity", "penultimateContact", "finalPlant", "brakingImpulse", "reaccelerationImpulse", "codDeficit", "movementEconomy", "evidence"],
                  additionalProperties: false,
                },
                muscleRoles: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      muscle: { type: "string" },
                      role: { type: "string" },
                      phaseActive: { type: "string" },
                      contraction: { type: "string" },
                      relativeDemand: { type: "string" },
                      lengthTension: { type: "string" },
                      evidence: { type: "string" },
                    },
                    required: ["muscle", "role", "phaseActive", "contraction", "relativeDemand", "lengthTension", "evidence"],
                    additionalProperties: false,
                  },
                },
                faultAnalysis: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      priority: { type: "string" },
                      fault: { type: "string" },
                      timestamp: { type: "string" },
                      jointOrRegion: { type: "string" },
                      mechanicalConsequence: { type: "string" },
                      probableCause: { type: "string" },
                      tissueLoadExposure: { type: "string" },
                      evidence: { type: "string" },
                    },
                    required: ["priority", "fault", "timestamp", "jointOrRegion", "mechanicalConsequence", "probableCause", "tissueLoadExposure", "evidence"],
                    additionalProperties: false,
                  },
                },
                prescription: {
                  type: "object",
                  properties: {
                    immediateCues: { type: "array", items: { type: "string" } },
                    setupCorrections: { type: "array", items: { type: "string" } },
                    correctiveExercises: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          exercise: { type: "string" },
                          setsRepsTempo: { type: "string" },
                          rationale: { type: "string" },
                          exrxUrl: { type: "string" },
                        },
                        required: ["exercise", "setsRepsTempo", "rationale", "exrxUrl"],
                        additionalProperties: false,
                      },
                    },
                    progression: { type: "array", items: { type: "string" } },
                    retestProtocol: { type: "string" },
                    projectedImprovement: {
                      type: "object",
                      properties: {
                        model: { type: "string" },
                        calculation: { type: "string" },
                        assumptions: { type: "string" },
                        expectedOutcome: { type: "string" },
                        confidence: { type: "string" },
                      },
                      required: ["model", "calculation", "assumptions", "expectedOutcome", "confidence"],
                      additionalProperties: false,
                    },
                    safetyNote: { type: "string" },
                  },
                  required: ["immediateCues", "setupCorrections", "correctiveExercises", "progression", "retestProtocol", "projectedImprovement", "safetyNote"],
                  additionalProperties: false,
                },
              },
              required: ["exerciseIdentification", "measurementLimits", "phaseKinematics", "kinetics", "codAnalysis", "muscleRoles", "faultAnalysis", "prescription"],
              additionalProperties: false,
            },
            symmetryAnalysis: {
              type: "object",
              properties: {
                symmetryScore: { type: "number" },
                symmetryGrade: { type: "string" },
                summary: { type: "string" },
                leftSide: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      bodyPart: { type: "string" },
                      value: { type: "number" },
                      unit: { type: "string" },
                      status: { type: "string" },
                    },
                    required: ["bodyPart", "value", "unit", "status"],
                    additionalProperties: false,
                  },
                },
                rightSide: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      bodyPart: { type: "string" },
                      value: { type: "number" },
                      unit: { type: "string" },
                      status: { type: "string" },
                    },
                    required: ["bodyPart", "value", "unit", "status"],
                    additionalProperties: false,
                  },
                },
                imbalances: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      bodyPart: { type: "string" },
                      leftValue: { type: "number" },
                      rightValue: { type: "number" },
                      unit: { type: "string" },
                      difference: { type: "number" },
                      severity: { type: "string" },
                      recommendation: { type: "string" },
                    },
                    required: ["bodyPart", "leftValue", "rightValue", "unit", "difference", "severity", "recommendation"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["symmetryScore", "symmetryGrade", "summary", "leftSide", "rightSide", "imbalances"],
              additionalProperties: false,
            },
          },
          required: [
            "formScore",
            "overallGrade",
            "summary",
            "phaseBreakdown",
            "jointAngles",
            "muscleActivation",
            "keyMetrics",
            "coachingTips",
            "technicalAnalysis",
            "symmetryAnalysis",
          ],
          additionalProperties: false,
        },
      },
    },
  });

  const rawContent = response.choices?.[0]?.message?.content;
  if (!rawContent) throw new Error("No response from AI");
  const content = typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent);
  return JSON.parse(content);
}

// ─── Agility Score Calculator ─────────────────────────────────────────────────

function calculateAgilityScore(drillType: string, completionTime: number): number {
  const benchmarks: Record<string, { elite: number; average: number }> = {
    "5-10-5 Shuttle": { elite: 4.0, average: 4.6 },
    "T-Drill": { elite: 8.5, average: 10.5 },
    "L-Drill": { elite: 6.9, average: 8.2 },
    "Box Drill": { elite: 4.5, average: 5.5 },
    "Illinois Agility": { elite: 15.2, average: 17.5 },
    "Pro Agility": { elite: 4.0, average: 4.6 },
    "3 Cone Drill": { elite: 6.9, average: 8.2 },
    "Football W-Drill": { elite: 7.0, average: 9.0 },
    "Football Mirror Shuffle Break": { elite: 6.2, average: 8.0 },
    "Football Route Break Circuit": { elite: 6.5, average: 8.5 },
    "Football Pursuit Figure Eight": { elite: 8.0, average: 10.2 },
    "Football Goal Line Four Corner": { elite: 5.4, average: 7.0 },
    "Basketball Lane Slide Closeout": { elite: 7.5, average: 10.0 },
    "Basketball Star Reaction": { elite: 11.0, average: 15.0 },
    "Basketball Baseline Elbow L-Drill": { elite: 8.5, average: 11.5 },
    "Basketball 4 Corner Recovery": { elite: 6.5, average: 9.0 },
    "Basketball X-Out Closeout": { elite: 9.0, average: 12.5 },
  };

  const bench = benchmarks[drillType] ?? { elite: 5.0, average: 7.0 };
  const range = bench.average - bench.elite;
  const diff = bench.average - completionTime;
  const raw = (diff / range) * 100;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

// ─── App Router ───────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ── Analysis ──────────────────────────────────────────────────────────────
  analysis: router({
    create: protectedProcedure
      .input(
        z.object({
          sport: z.enum(["running", "catching", "cone_drills", "sprint", "combine"]),
          // optional calibration so speed/distance can be reported in real units
          pxPerM: z.number().positive().max(100000).optional(),
          cameraStatic: z.boolean().optional(),
          movementType: z.string().min(1).max(128),
          videoKey: z.string().optional(),
          videoUrl: z.string().optional(),
          // videoBuffer removed — server fetches file from S3 directly to avoid 413 errors
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        // Create analysis record
        const [result] = await db
          .insert(analyses)
          .values({
            userId: ctx.user.id,
            sport: input.sport,
            movementType: input.movementType,
            videoKey: input.videoKey,
            videoUrl: input.videoUrl,
            status: "processing",
          })
          .$returningId();

        const analysisId = result.id;

        // Run AI analysis + Pose analysis asynchronously
        (async () => {
          try {
            // 1. Run YOLO11 + MediaPipe pose analysis before the AI pass.
            // This lets the technical report distinguish pose-supported evidence from inference.
            let poseKeypoints: Record<string, unknown> | null = null;
            let poseVideoInfo: Record<string, unknown> | null = null;
            let annotatedFrameUrl: string | null = null;
            let mediapipeFrameUrl: string | null = null;
            let poseSymmetry: Record<string, unknown> | null = null;
            let measuredAngles: unknown[] | null = null;
            let movementMetrics: Record<string, unknown> | null = null;
            let movementMeta: Record<string, unknown> | null = null;

            if (input.videoKey) {
              const isVideo = /\.(mp4|mov|avi|webm|mkv)$/i.test(input.videoKey);
              const endpoint = isVideo ? "analyze-video" : "analyze-photo";
              const filename = input.videoKey.split("/").pop() ?? "upload.mp4";
              const mimetype = isVideo ? "video/mp4" : "image/jpeg";

              console.log(`[PoseService] Fetching file from S3 for ${filename}`);
              const fileBuffer = await fetchFileFromStorage(input.videoKey);
              if (!fileBuffer) {
                console.warn(`[PoseService] Could not fetch file from S3, skipping pose analysis`);
              } else {
                console.log(`[PoseService] Calling ${endpoint} for ${filename} (${fileBuffer.length} bytes)`);
              const poseResult = await callPoseService(
                endpoint,
                fileBuffer,
                filename,
                mimetype
              );

              if (poseResult?.success) {
                // Extract and persist skeleton overlay frames
                const annotatedB64 = (poseResult.annotatedKeyFrame ?? poseResult.annotatedFrame) as string | undefined;
                const mpB64 = poseResult.mediapipeFrame as string | undefined;

                if (annotatedB64) {
                  annotatedFrameUrl = await persistBase64Frame(
                    annotatedB64,
                    `pose-overlays/yolo-${analysisId}`
                  );
                }
                if (mpB64) {
                  mediapipeFrameUrl = await persistBase64Frame(
                    mpB64,
                    `pose-overlays/mediapipe-${analysisId}`
                  );
                }

                // Store keypoints payload
                poseKeypoints = {
                  yolo: poseResult.yolo,
                  mediapipe: poseResult.mediapipe,
                  aggregatedJointAngles: poseResult.aggregatedJointAngles ?? null,
                  frames: isVideo ? (poseResult.frames as unknown[])?.length ?? 0 : null,
                };
                if (isVideo) {
                  poseVideoInfo = poseResult.videoInfo as Record<string, unknown>;
                }

                poseSymmetry = (poseResult.symmetry as Record<string, unknown> | undefined) ?? null;
                const rawAngles = poseResult.aggregatedJointAngles ?? (poseResult.yolo as Record<string, unknown> | null)?.jointAngles;
                measuredAngles = Array.isArray(rawAngles) ? rawAngles : null;
              }

              // Dense single-athlete tracking for sprint / Combine drills (splits, cuts,
              // flight time, jump distance). Runs only for movements that have a kind.
              const kind = isVideo ? kindForMovement(input.sport, input.movementType) : null;
              if (kind) {
                const mv = await callPoseService("analyze-movement", fileBuffer, filename, mimetype, {
                  kind,
                  camera_static: String(input.cameraStatic ?? !/broadcast/i.test(input.movementType)),
                  ...(input.pxPerM ? { px_per_m: String(input.pxPerM) } : {}),
                });
                if (mv?.success) {
                  movementMetrics = (mv.metrics as Record<string, unknown>) ?? null;
                  movementMeta = {
                    kind,
                    videoInfo: mv.videoInfo,
                    calibration: mv.calibration,
                    upscale: mv.upscale,
                  };
                  poseKeypoints = { ...(poseKeypoints ?? {}), movementMetrics, movementMeta };
                } else {
                  console.warn(`[PoseService] analyze-movement failed for ${kind}; continuing without dense metrics`);
                }
              }
              } // end else (fileBuffer exists)
            } // end if (input.videoKey)
            // ── end pose analysis block ──

            const poseEvidence: Record<string, unknown> | null = poseKeypoints
              ? {
                  source: "YOLO11n-pose + MediaPipe BlazePose",
                  videoInfo: poseVideoInfo,
                  measuredJointAngles: (measuredAngles ?? []).map((angle) => {
                    const value = angle as { joint?: string; angle?: number; confidence?: number; frameCount?: number };
                    return {
                      joint: value.joint ?? "Unknown joint",
                      angleDegrees: value.angle ?? null,
                      confidence: value.confidence ?? null,
                      sampledFrames: value.frameCount ?? null,
                    };
                  }),
                  symmetry: poseSymmetry,
                  // Dense tracking output. Numbers here are measured; anything absent
                  // (e.g. speed without calibration) must be reported as not measurable.
                  movementMetrics,
                  movementMeta,
                }
              : null;

            // 2. Run the evidence-aware AI biomechanical analysis.
            const aiResult = await runBiomechanicalAnalysis(
              input.sport,
              input.movementType,
              input.videoUrl ?? null,
              poseEvidence
            );

            if (poseSymmetry) {
              aiResult.symmetryAnalysis = {
                ...aiResult.symmetryAnalysis,
                ...poseSymmetry,
                source: "yolo11-mediapipe",
              };
            }

            if (measuredAngles && measuredAngles.length > 0) {
              aiResult.jointAngles = measuredAngles.map((ra: unknown) => {
                const r = ra as { joint: string; angle: number; confidence?: number };
                return {
                  joint: r.joint,
                  observed: r.angle,
                  optimal: "—",
                  status: "measured",
                  confidence: r.confidence ?? null,
                };
              });
            }

            await db.insert(analysisResults).values({
              analysisId,
              formScore: aiResult.formScore,
              overallGrade: aiResult.overallGrade,
              summary: aiResult.summary,
              phaseBreakdown: aiResult.phaseBreakdown,
              jointAngles: aiResult.jointAngles,
              muscleActivation: aiResult.muscleActivation,
              keyMetrics: aiResult.keyMetrics,
              technicalAnalysis: aiResult.technicalAnalysis,
              coachingTips: aiResult.coachingTips,
              symmetryAnalysis: aiResult.symmetryAnalysis,
              poseKeypoints: poseKeypoints,
              poseVideoInfo: poseVideoInfo,
              annotatedFrameUrl: annotatedFrameUrl,
              mediapipeFrameUrl: mediapipeFrameUrl,
            });

            await db
              .update(analyses)
              .set({ status: "completed" })
              .where(eq(analyses.id, analysisId));
          } catch (err) {
            console.error("[Analysis] AI failed:", err);
            await db
              .update(analyses)
              .set({ status: "failed" })
              .where(eq(analyses.id, analysisId));
          }
        })();

        return { id: analysisId };
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const [analysis] = await db
          .select()
          .from(analyses)
          .where(and(eq(analyses.id, input.id), eq(analyses.userId, ctx.user.id)))
          .limit(1);

        if (!analysis) throw new Error("Analysis not found");

        const [result] = await db
          .select()
          .from(analysisResults)
          .where(eq(analysisResults.analysisId, input.id))
          .limit(1);

        return { analysis, result: result ?? null };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const rows = await db
        .select({
          id: analyses.id,
          sport: analyses.sport,
          movementType: analyses.movementType,
          status: analyses.status,
          createdAt: analyses.createdAt,
          formScore: analysisResults.formScore,
          overallGrade: analysisResults.overallGrade,
        })
        .from(analyses)
        .leftJoin(analysisResults, eq(analysisResults.analysisId, analyses.id))
        .where(eq(analyses.userId, ctx.user.id))
        .orderBy(desc(analyses.createdAt))
        .limit(50);

      return rows;
    }),
  }),

  // ── Cone Drills ───────────────────────────────────────────────────────────
  coneDrill: router({
    logSession: protectedProcedure
      .input(
        z.object({
          drillType: z.string().min(1).max(128),
          completionTime: z.number().positive(),
          splitTimes: z.array(z.number()).optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        const agilityScore = calculateAgilityScore(input.drillType, input.completionTime);

        const [result] = await db
          .insert(coneDrillSessions)
          .values({
            userId: ctx.user.id,
            drillType: input.drillType,
            completionTime: input.completionTime,
            splitTimes: input.splitTimes ?? [],
            agilityScore,
            notes: input.notes,
          })
          .$returningId();

        return { id: result.id, agilityScore };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      return db
        .select()
        .from(coneDrillSessions)
        .where(eq(coneDrillSessions.userId, ctx.user.id))
        .orderBy(desc(coneDrillSessions.createdAt))
        .limit(100);
    }),

    getPersonalBests: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const sessions = await db
        .select()
        .from(coneDrillSessions)
        .where(eq(coneDrillSessions.userId, ctx.user.id))
        .orderBy(desc(coneDrillSessions.createdAt));

      // Group by drill type and find best (lowest) time
      const bests: Record<string, typeof sessions[0]> = {};
      for (const s of sessions) {
        if (!bests[s.drillType] || s.completionTime < bests[s.drillType]!.completionTime) {
          bests[s.drillType] = s;
        }
      }
      return Object.values(bests);
        }),
  }),
  // ── ExRx Exercise Database ──────────────────────────────────────────────────
  exrx: router({
    getExercisesByMuscle: publicProcedure
      .input(z.object({ muscleGroup: z.string() }))
      .query(({ input }) => {
        const EXRX_MUSCLE_MAP: Record<string, { name: string; exercises: string[]; exrxUrl: string }> = {
          hips: {
            name: "Hips & Glutes",
            exercises: ["Hip Thrust", "Glute Bridge", "Sumo Deadlift", "Lateral Band Walk", "Clamshell"],
            exrxUrl: "https://exrx.net/Lists/ExList/HipWt",
          },
          thighs: {
            name: "Thighs",
            exercises: ["Barbell Squat", "Romanian Deadlift", "Nordic Curl", "Leg Press", "Single-Leg Squat"],
            exrxUrl: "https://exrx.net/Lists/ExList/ThighWt",
          },
          calves: {
            name: "Calves",
            exercises: ["Standing Calf Raise", "Seated Calf Raise", "Single-Leg Calf Raise", "Tibialis Raise"],
            exrxUrl: "https://exrx.net/Lists/ExList/CalfWt",
          },
          back: {
            name: "Back",
            exercises: ["Pull-Up", "Barbell Row", "Deadlift", "Lat Pulldown", "Good Morning"],
            exrxUrl: "https://exrx.net/Lists/ExList/BackWt",
          },
          shoulders: {
            name: "Shoulders",
            exercises: ["Overhead Press", "Lateral Raise", "Face Pull", "External Rotation"],
            exrxUrl: "https://exrx.net/Lists/ExList/ShouldWt",
          },
          chest: {
            name: "Chest",
            exercises: ["Bench Press", "Push-Up", "Cable Fly"],
            exrxUrl: "https://exrx.net/Lists/ExList/ChestWt",
          },
          waist: {
            name: "Core / Waist",
            exercises: ["Plank", "Ab Rollout", "Pallof Press", "Cable Wood Chop", "Hanging Leg Raise"],
            exrxUrl: "https://exrx.net/Lists/ExList/WaistWt",
          },
        };
        const group = EXRX_MUSCLE_MAP[input.muscleGroup];
        if (!group) return { muscleGroup: input.muscleGroup, exercises: [], exrxUrl: "https://exrx.net/Lists/Directory" };
        return { ...group, muscleGroup: input.muscleGroup };
      }),

    getExercisesByMovement: publicProcedure
      .input(z.object({ movementPattern: z.string() }))
      .query(({ input }) => {
        const MOVEMENT_MAP: Record<string, { exercises: string[]; description: string; exrxUrl: string }> = {
          hinge: {
            exercises: ["Deadlift", "Romanian Deadlift", "Hip Thrust", "Kettlebell Swing", "Good Morning"],
            description: "Hip hinge pattern — posterior chain dominant, hip extension focus",
            exrxUrl: "https://exrx.net/Kinesiology/Deadlift",
          },
          squat: {
            exercises: ["Barbell Squat", "Bulgarian Split Squat", "Single-Leg Squat", "Step-Up", "Leg Press"],
            description: "Squat pattern — triple extension, knee and hip dominant",
            exrxUrl: "https://exrx.net/Kinesiology/Squats",
          },
          push: {
            exercises: ["Bench Press", "Overhead Press", "Push-Up", "Lateral Raise"],
            description: "Push pattern — anterior chain, pressing movements",
            exrxUrl: "https://exrx.net/Kinesiology/BenchPress",
          },
          pull: {
            exercises: ["Pull-Up", "Barbell Row", "Lat Pulldown", "Nordic Curl", "Barbell Curl"],
            description: "Pull pattern — posterior chain, pulling movements",
            exrxUrl: "https://exrx.net/Lists/ExList/BackWt",
          },
          plyometric: {
            exercises: ["Box Jump", "Broad Jump", "Depth Jump", "Lateral Bound", "Sprint Drills"],
            description: "Plyometric pattern — stretch-shortening cycle, explosive power",
            exrxUrl: "https://exrx.net/Sports/Sprint",
          },
          rotation: {
            exercises: ["Cable Wood Chop", "Pallof Press", "Clamshell", "External Rotation"],
            description: "Rotation pattern — anti-rotation and rotational power",
            exrxUrl: "https://exrx.net/Kinesiology",
          },
        };
        const movement = MOVEMENT_MAP[input.movementPattern];
        if (!movement) return { movementPattern: input.movementPattern, exercises: [], description: "", exrxUrl: "https://exrx.net/Lists/Directory" };
        return { ...movement, movementPattern: input.movementPattern };
      }),
  }),

  // ── Biomechanics AI Search ────────────────────────────────────────────────
  biomechanics: router({
    aiSearch: publicProcedure
      .input(z.object({ query: z.string().min(1).max(500) }))
      .mutation(async ({ input }) => {
        const { invokeLLM } = await import("./_core/llm");
        const prompt = `You are an elite sports scientist and biomechanics expert with deep knowledge of ExRx.net, PubMed research, NSCA guidelines, ACSM standards, and peer-reviewed sports science journals.

A user is searching for: "${input.query}"

Provide a comprehensive biomechanical analysis answer. Return ONLY valid JSON with this exact structure:
{
  "summary": "2-3 sentence expert summary directly answering the query",
  "keyFindings": ["finding 1", "finding 2", "finding 3", "finding 4"],
  "recommendedExercises": ["exercise 1", "exercise 2", "exercise 3"],
  "jointAngles": [
    { "joint": "Joint Name", "optimal": "X-Y degrees", "note": "brief note" }
  ],
  "relatedTopics": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5"]
}

Be specific, technical, and evidence-based. Reference ExRx, NSCA, or published research where relevant.`;

        const response = await invokeLLM({
          model: "gemini-2.5-flash",
          messages: [{ role: "user" as const, content: prompt }],
          response_format: {
            type: "json_schema" as const,
            json_schema: {
              name: "biomechanics_search",
              schema: {
                type: "object",
                properties: {
                  summary: { type: "string" },
                  keyFindings: { type: "array", items: { type: "string" } },
                  recommendedExercises: { type: "array", items: { type: "string" } },
                  jointAngles: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        joint: { type: "string" },
                        optimal: { type: "string" },
                        note: { type: "string" },
                      },
                      required: ["joint", "optimal", "note"],
                    },
                  },
                  relatedTopics: { type: "array", items: { type: "string" } },
                },
                required: ["summary", "keyFindings", "recommendedExercises", "jointAngles", "relatedTopics"],
              },
            },
          },
        });

        const content = response.choices[0]?.message?.content ?? "{}";
        return JSON.parse(typeof content === "string" ? content : JSON.stringify(content));
      }),
  }),
});
export type AppRouter = typeof appRouter;

// ─── Video Upload REST Endpoint ───────────────────────────────────────────────

export function registerUploadRoute(app: Express) {
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 200 * 1024 * 1024 } });

  app.post("/api/upload-video", upload.single("video"), async (req: express.Request, res: express.Response) => {
    try {
      const file = (req as any).file;
      if (!file) {
        res.status(400).json({ error: "No file uploaded" });
        return;
      }

      const ext = file.originalname.split(".").pop() ?? "mp4";
      const key = `videos/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { url } = await storagePut(key, file.buffer, file.mimetype);

      res.json({ key, url });
    } catch (err) {
      console.error("[Upload] Error:", err);
      res.status(500).json({ error: "Upload failed" });
    }
  });
}
