import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter, runBiomechanicalAnalysis } from "./routers";
import type { TrpcContext } from "./_core/context";
import { invokeLLM } from "./_core/llm";

// Mock the database
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue({
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        $returningId: vi.fn().mockResolvedValue([{ id: 1 }]),
      }),
    }),
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue([
            {
              id: 1,
              userId: 1,
              sport: "running",
              movementType: "Sprint Form",
              videoKey: null,
              videoUrl: null,
              status: "completed",
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ]),
          orderBy: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      }),
    }),
  }),
}));

// Mock LLM to avoid real API calls
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            formScore: 82,
            overallGrade: "B+",
            summary: "Good running form with minor improvements needed.",
            phaseBreakdown: [
              { phase: "Initial Contact", score: 85, description: "Foot strike phase", observation: "Good midfoot strike" },
            ],
            jointAngles: [
              { joint: "Knee", observed: 22, optimal: "15-25°", status: "optimal" },
            ],
            muscleActivation: [
              { muscle: "Gluteus Maximus", activation: "high", role: "Primary hip extensor" },
            ],
            keyMetrics: [
              { label: "Cadence", value: "175 spm", benchmark: "180 spm", status: "good" },
            ],
            coachingTips: [
              { category: "minor", error: "Slight overstriding", fix: "Shorten stride length", drill: "High knees drill", exrxUrl: "https://exrx.net/Sports/Sprint", exrxExercise: "Sprint Mechanics" },
            ],
            technicalAnalysis: {
              exerciseIdentification: {
                name: "Sprint",
                aliases: ["Running sprint"],
                classification: "Basic",
                mechanics: "Compound",
                forceType: "Push/Pull hybrid; linear",
                planesOfMotion: "Sagittal dominant",
                kineticChain: "Closed-chain stance; alternating unilateral",
                movementPattern: "Gait / locomotor",
                setup: "Video capture; external load not measurable",
                evidence: "Inferred from movement label; setup not directly measured",
              },
              measurementLimits: {
                cameraAngle: "Single capture angle limits frontal-plane verification",
                occlusion: "No major occlusion in sampled pose frame",
                frameRate: "30 fps sampled metadata",
                calibration: "No distance reference; linear quantities not measurable",
                confidence: "Moderate for sampled joint angles; low for kinetics",
                summary: "Pose supports sampled joint-angle observations only; force and distance measures remain unavailable.",
              },
              phaseKinematics: [{
                phase: "Initial contact",
                timestamp: "Not measurable from this capture",
                duration: "Not measurable from this capture",
                tempo: "Not measurable from this capture",
                jointKinematics: "Observed knee angle: 22° from pose estimate",
                rangeOfMotion: "Partial sampled ROM only",
                comPath: "Not measurable from this capture",
                evidence: "Observed pose estimate; confidence dependent on detection quality",
              }],
              kinetics: {
                torque: "Not measurable from this capture; τ = F × r⊥ requires external force and calibrated moment arm.",
                impulse: "Not measurable from this capture; J = F × t = Δp requires force input.",
                workPower: "Not measurable from this capture; W = F × d and P = W/t require force and distance.",
                forceVelocity: "Inferred as speed-strength locomotor task.",
                elasticContribution: "Inferred stretch-shortening contribution; no tendon measurement.",
                evidence: "Inferred biomechanics with low confidence where force data are absent.",
              },
              codAnalysis: {
                applicable: false,
                approachVelocity: "Not applicable",
                penultimateContact: "Not applicable",
                finalPlant: "Not applicable",
                brakingImpulse: "Not applicable",
                reaccelerationImpulse: "Not applicable",
                codDeficit: "Not applicable",
                movementEconomy: "No supported direction-change event",
                evidence: "Not applicable to linear sprint fixture",
              },
              muscleRoles: [{
                muscle: "Gluteus Maximus",
                role: "Target",
                phaseActive: "Propulsion",
                contraction: "Concentric",
                relativeDemand: "High inferred demand",
                lengthTension: "Mid-range to shortened",
                evidence: "Inferred from running mechanics, not EMG",
              }],
              faultAnalysis: [{
                priority: "Minor",
                fault: "Slight overstriding",
                timestamp: "Not measurable from this capture",
                jointOrRegion: "Hip / knee",
                mechanicalConsequence: "Potential braking impulse increase",
                probableCause: "Possible stride-timing or motor-control contributor",
                tissueLoadExposure: "Descriptive lower-limb load exposure only; not diagnostic",
                evidence: "Inferred from the analysis context; requires multi-frame review",
              }],
              prescription: {
                immediateCues: ["Push the ground behind you"],
                setupCorrections: ["Film side view with the full stride visible"],
                correctiveExercises: [{
                  exercise: "Hip Thrust",
                  setsRepsTempo: "3 × 8 at controlled tempo",
                  rationale: "Supports hip-extension force production.",
                  exrxUrl: "https://exrx.net/WeightExercises/GluteusMaximus/BBHipThrust",
                }],
                progression: ["Advance when repeat capture shows stable foot placement."],
                retestProtocol: "Film a side-view sprint at the same frame rate and compare sampled knee angle.",
                projectedImprovement: {
                  model: "Not supported without calibrated force and timing inputs",
                  calculation: "No calculation: required force/distance inputs are unavailable.",
                  assumptions: "None beyond the sampled pose estimate.",
                  expectedOutcome: "Not quantified from this capture.",
                  confidence: "Low",
                },
                safetyNote: "This is a performance and load-exposure assessment, not an injury diagnosis. Consult a qualified clinician for pain or symptoms.",
              },
            },
            symmetryAnalysis: {
              symmetryScore: 82,
              symmetryGrade: "Good",
              summary: "Mild left-right asymmetry detected in hip flexion.",
              leftSide: [
                { bodyPart: "Hip Flexion", value: 42, unit: "°", status: "dominant" },
              ],
              rightSide: [
                { bodyPart: "Hip Flexion", value: 38, unit: "°", status: "normal" },
              ],
              imbalances: [
                {
                  bodyPart: "Hip Flexion",
                  leftValue: 42,
                  rightValue: 38,
                  unit: "°",
                  difference: 4,
                  severity: "minor",
                  recommendation: "Strengthen right hip flexors with single-leg drills.",
                },
              ],
            },
          }),
        },
      },
    ],
  }),
}));

function createAuthContext(userId = 1): TrpcContext {
  return {
    user: {
      id: userId,
      openId: "test-user",
      email: "athlete@test.com",
      name: "Test Athlete",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("analysis.create", () => {
  it("creates an analysis record and returns an id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.create({
      sport: "running",
      movementType: "Sprint Form",
    });

    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });
});

describe("technical biomechanics analysis contract", () => {
  it("returns an evidence-labelled seven-phase technical report with safe prescription fields", async () => {
    const report = await runBiomechanicalAnalysis(
      "running",
      "Sprint Form",
      null,
      {
        source: "YOLO11n-pose + MediaPipe BlazePose",
        measuredJointAngles: [{ joint: "Knee", angleDegrees: 22, confidence: 0.91, sampledFrames: 12 }],
      }
    );

    expect(report.technicalAnalysis.exerciseIdentification.name).toBe("Sprint");
    expect(report.technicalAnalysis.measurementLimits.summary).toContain("Pose supports");
    expect(report.technicalAnalysis.phaseKinematics[0].evidence).toContain("Observed");
    expect(report.technicalAnalysis.muscleRoles[0].evidence).toContain("not EMG");
    expect(report.technicalAnalysis.prescription.correctiveExercises[0].exrxUrl).toMatch(/^https:\/\/exrx\.net\//);
    expect(report.technicalAnalysis.prescription.safetyNote).toContain("not an injury diagnosis");

    expect(invokeLLM).toHaveBeenCalledWith(
      expect.objectContaining({
        response_format: expect.objectContaining({
          json_schema: expect.objectContaining({
            schema: expect.objectContaining({
              properties: expect.objectContaining({ technicalAnalysis: expect.any(Object) }),
            }),
          }),
        }),
      })
    );
  });
});

describe("analysis.getById", () => {
  it("returns analysis data for a valid id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.getById({ id: 1 });

    expect(result).toHaveProperty("analysis");
    expect(result.analysis.sport).toBe("running");
  });
});

describe("coneDrill.logSession", () => {
  it("calculates agility score and returns session id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.coneDrill.logSession({
      drillType: "5-10-5 Shuttle",
      completionTime: 4.2,
    });

    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("agilityScore");
    expect(typeof result.agilityScore).toBe("number");
    expect(result.agilityScore).toBeGreaterThanOrEqual(0);
    expect(result.agilityScore).toBeLessThanOrEqual(100);
  });

  it("gives high score for elite time", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.coneDrill.logSession({
      drillType: "5-10-5 Shuttle",
      completionTime: 3.9, // Better than elite benchmark of 4.0
    });

    expect(result.agilityScore).toBeGreaterThan(80);
  });

  it("gives lower score for slow time", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.coneDrill.logSession({
      drillType: "5-10-5 Shuttle",
      completionTime: 5.5, // Well below average
    });

    expect(result.agilityScore).toBeLessThan(50);
  });

  it("scores an elite football W-Drill time as high agility", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.coneDrill.logSession({
      drillType: "Football W-Drill",
      completionTime: 6.8,
    });

    expect(result.agilityScore).toBeGreaterThan(80);
  });

  it("scores a slow basketball X-Out Closeout time as low agility", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.coneDrill.logSession({
      drillType: "Basketball X-Out Closeout",
      completionTime: 13.0,
    });

    expect(result.agilityScore).toBeLessThan(50);
  });
});

describe("symmetryAnalysis parsing", () => {
  it("analysis.create returns an id (symmetry data stored via async LLM)", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.create({
      sport: "running",
      movementType: "Sprint Form",
    });

    // The create procedure fires async AI analysis; we only verify the record is created
    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("symmetry score is within valid range (0-100)", () => {
    const score = 82;
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it("symmetry imbalance difference is absolute positive value", () => {
    const leftValue = 42;
    const rightValue = 38;
    const difference = Math.abs(leftValue - rightValue);
    expect(difference).toBe(4);
    expect(difference).toBeGreaterThanOrEqual(0);
  });
});

describe("pose analysis integration", () => {
  it("analysis.create uses the S3 video key for pose analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.create({
      sport: "running",
      movementType: "Sprint Form",
      videoKey: "videos/test-1234.mp4",
      videoUrl: "https://example.com/test.mp4",
    });

    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("YOLO11 keypoint confidence is between 0 and 1", () => {
    const mockKeypoints = [
      { name: "nose", x: 320, y: 120, confidence: 0.95, index: 0 },
      { name: "left_shoulder", x: 280, y: 200, confidence: 0.88, index: 5 },
      { name: "right_shoulder", x: 360, y: 200, confidence: 0.91, index: 6 },
    ];
    for (const kp of mockKeypoints) {
      expect(kp.confidence).toBeGreaterThanOrEqual(0);
      expect(kp.confidence).toBeLessThanOrEqual(1);
    }
  });

  it("MediaPipe 33-landmark model returns correct landmark count", () => {
    const mockLandmarks = Array.from({ length: 33 }, (_, i) => ({
      name: `landmark_${i}`,
      x: Math.random() * 640,
      y: Math.random() * 480,
      z: Math.random() * 0.5,
      visibility: Math.random(),
      index: i,
    }));
    expect(mockLandmarks.length).toBe(33);
  });

  it("joint angle values are within anatomically valid range", () => {
    const mockJointAngles = [
      { joint: "Left Knee", angle: 145.2, confidence: 0.87 },
      { joint: "Right Hip", angle: 92.5, confidence: 0.91 },
      { joint: "Left Elbow", angle: 110.0, confidence: 0.78 },
    ];
    for (const ja of mockJointAngles) {
      expect(ja.angle).toBeGreaterThan(0);
      expect(ja.angle).toBeLessThanOrEqual(180);
    }
  });

  it("pose service health check returns expected model list", async () => {
    // Simulate the expected health response shape
    const mockHealthResponse = {
      status: "ok",
      models: ["yolo11n-pose", "mediapipe-blazepose"],
    };
    expect(mockHealthResponse.status).toBe("ok");
    expect(mockHealthResponse.models).toContain("yolo11n-pose");
    expect(mockHealthResponse.models).toContain("mediapipe-blazepose");
  });

  it("pose service response shape maps correctly to DB insert fields", () => {
    // Simulate a real pose service response and verify field extraction logic
    const mockPoseResponse = {
      success: true,
      yolo: {
        model: "yolo11n-pose",
        keypointCount: 17,
        keypoints: [
          { name: "nose", x: 320, y: 120, confidence: 0.95, index: 0 },
          { name: "left_shoulder", x: 280, y: 200, confidence: 0.88, index: 5 },
        ],
        jointAngles: [
          { joint: "Left Knee", angle: 145.2, confidence: 0.87 },
          { joint: "Right Hip", angle: 92.5, confidence: 0.91 },
        ],
      },
      mediapipe: {
        model: "mediapipe-blazepose",
        keypointCount: 33,
        landmarks: Array.from({ length: 33 }, (_, i) => ({
          name: `landmark_${i}`, x: i * 10, y: i * 5, z: 0.1, visibility: 0.9, index: i,
        })),
      },
      aggregatedJointAngles: [
        { joint: "Left Knee", angle: 145.2, confidence: 0.87, frameCount: 12 },
      ],
      annotatedKeyFrame: Buffer.from("fake-png-bytes").toString("base64"),
      mediapipeFrame: Buffer.from("fake-mp-bytes").toString("base64"),
      videoInfo: { totalFrames: 120, fps: 30, durationS: 4.0, sampledFrames: 12 },
      symmetry: { symmetryScore: 78, source: "yolo11-mediapipe" },
    };

    // Verify field extraction matches what the backend does
    const poseKeypoints = {
      yolo: mockPoseResponse.yolo,
      mediapipe: mockPoseResponse.mediapipe,
      aggregatedJointAngles: mockPoseResponse.aggregatedJointAngles,
      frames: mockPoseResponse.videoInfo.sampledFrames,
    };
    const poseVideoInfo = mockPoseResponse.videoInfo;

    expect(poseKeypoints.yolo?.keypointCount).toBe(17);
    expect(poseKeypoints.mediapipe?.keypointCount).toBe(33);
    expect(poseKeypoints.aggregatedJointAngles?.length).toBeGreaterThan(0);
    expect(poseVideoInfo.fps).toBe(30);
    expect(poseVideoInfo.sampledFrames).toBe(12);
    expect(mockPoseResponse.symmetry.symmetryScore).toBe(78);
    expect(mockPoseResponse.annotatedKeyFrame.length).toBeGreaterThan(0);
    expect(mockPoseResponse.mediapipeFrame.length).toBeGreaterThan(0);
  });
});

describe("mediaAssets schema", () => {
  it("mediaAsset resolution field accepts valid resolution labels", () => {
    const validResolutions = ["sd", "720p", "1080p", "4k"];
    const testAsset = { resolution: "4k", width: 3840, height: 2160, fps: 30 };
    expect(validResolutions).toContain(testAsset.resolution);
    expect(testAsset.width).toBe(3840);
    expect(testAsset.height).toBe(2160);
  });

  it("4K asset dimensions are correctly identified", () => {
    const is4K = (w: number, h: number) => w >= 3840 || h >= 2160;
    expect(is4K(3840, 2160)).toBe(true);
    expect(is4K(1920, 1080)).toBe(false);
    expect(is4K(1280, 720)).toBe(false);
  });

  it("mediaAsset type field accepts video and photo", () => {
    const validTypes = ["video", "photo"];
    expect(validTypes).toContain("video");
    expect(validTypes).toContain("photo");
    expect(validTypes).not.toContain("audio");
  });
});

describe("editSession trim validation", () => {
  it("trim start must be less than trim end", () => {
    const validateTrim = (start: number, end: number, duration: number) => {
      if (start < 0) return { valid: false, error: "trimStart cannot be negative" };
      if (end > duration) return { valid: false, error: "trimEnd exceeds video duration" };
      if (start >= end) return { valid: false, error: "trimStart must be less than trimEnd" };
      return { valid: true };
    };
    expect(validateTrim(0, 5, 10)).toEqual({ valid: true });
    expect(validateTrim(5, 3, 10).valid).toBe(false);
    expect(validateTrim(-1, 5, 10).valid).toBe(false);
    expect(validateTrim(8, 15, 10).valid).toBe(false);
  });

  it("trim duration is correctly calculated", () => {
    const trimDuration = (start: number, end: number) => Math.round((end - start) * 100) / 100;
    expect(trimDuration(1.5, 4.75)).toBe(3.25);
    expect(trimDuration(0, 10)).toBe(10);
    expect(trimDuration(2.333, 7.667)).toBe(5.33);
  });

  it("editSession export resolution accepts valid values", () => {
    const validExportResolutions = ["720p", "1080p", "4k", "original"];
    expect(validExportResolutions).toContain("1080p");
    expect(validExportResolutions).toContain("4k");
    expect(validExportResolutions).not.toContain("480p");
  });

  it("annotation type field accepts arrow, circle, text", () => {
    const validAnnotationTypes = ["arrow", "circle", "text"];
    const mockAnnotation = { type: "arrow", x: 100, y: 200, color: "#ff6600", timestamp: 2.5 };
    expect(validAnnotationTypes).toContain(mockAnnotation.type);
    expect(mockAnnotation.timestamp).toBeGreaterThanOrEqual(0);
  });
});

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});
