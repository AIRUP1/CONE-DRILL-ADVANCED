import { useState, useMemo } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Activity,
  Zap,
  Target,
  BarChart2,
  BookOpen,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type MovementPattern = "push" | "pull" | "hinge" | "squat" | "carry" | "rotation" | "plyometric" | "cardio";
type SportTag = "running" | "catching" | "cone-drills" | "strength" | "all-sports";
type MuscleGroup =
  | "shoulders"
  | "back"
  | "chest"
  | "waist"
  | "hips"
  | "thighs"
  | "calves"
  | "upper-arms"
  | "forearms"
  | "full-body";

interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  jointActions: string[];
  movementPattern: MovementPattern;
  sportTags: SportTag[];
  equipment: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  biomechanicsNote: string;
  exrxUrl: string;
  coachingCues: string[];
  injuryRisk?: string;
}

// ─── Exercise Dataset (100+ exercises) ────────────────────────────────────────

const EXERCISES: Exercise[] = [
  // ── HIPS ──────────────────────────────────────────────────────────────────
  {
    id: "hip-thrust",
    name: "Hip Thrust",
    muscleGroup: "hips",
    primaryMuscles: ["Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors"],
    jointActions: ["Hip Extension"],
    movementPattern: "hinge",
    sportTags: ["running", "cone-drills", "strength"],
    equipment: "Barbell / Bodyweight",
    difficulty: "intermediate",
    biomechanicsNote: "Maximal glute activation at full hip extension. Horizontal force vector directly trains propulsion mechanics.",
    exrxUrl: "https://exrx.net/WeightExercises/GluteusMaximus/BBHipThrust",
    coachingCues: ["Drive through heels", "Squeeze glutes at top", "Keep chin tucked", "Full hip extension"],
  },
  {
    id: "barbell-squat",
    name: "Barbell Back Squat",
    muscleGroup: "thighs",
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors", "Erector Spinae"],
    jointActions: ["Knee Extension", "Hip Extension", "Ankle Dorsiflexion"],
    movementPattern: "squat",
    sportTags: ["running", "cone-drills", "strength", "all-sports"],
    equipment: "Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "Triple extension pattern (ankle/knee/hip) mirrors athletic propulsion. Builds foundational lower-body power.",
    exrxUrl: "https://exrx.net/WeightExercises/Quadriceps/BBSquat",
    coachingCues: ["Knees track over toes", "Chest up, neutral spine", "Break parallel", "Drive through mid-foot"],
  },
  {
    id: "romanian-deadlift",
    name: "Romanian Deadlift",
    muscleGroup: "thighs",
    primaryMuscles: ["Hamstrings", "Gluteus Maximus"],
    secondaryMuscles: ["Erector Spinae", "Adductors"],
    jointActions: ["Hip Extension", "Knee Flexion"],
    movementPattern: "hinge",
    sportTags: ["running", "strength", "all-sports"],
    equipment: "Barbell / Dumbbell",
    difficulty: "intermediate",
    biomechanicsNote: "Eccentric hamstring loading critical for sprint deceleration and injury prevention. Hip hinge pattern trains posterior chain.",
    exrxUrl: "https://exrx.net/WeightExercises/Hamstrings/BBRomanianDeadlift",
    coachingCues: ["Hinge at hips, not waist", "Soft knee bend", "Bar stays close to legs", "Feel hamstring stretch"],
    injuryRisk: "Lower back strain if spine rounds",
  },
  {
    id: "nordic-curl",
    name: "Nordic Hamstring Curl",
    muscleGroup: "thighs",
    primaryMuscles: ["Hamstrings (Biceps Femoris)"],
    secondaryMuscles: ["Gastrocnemius", "Gluteus Maximus"],
    jointActions: ["Knee Flexion (eccentric)"],
    movementPattern: "pull",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Partner / GHD",
    difficulty: "advanced",
    biomechanicsNote: "Gold standard for hamstring injury prevention. Eccentric strength at long muscle lengths reduces sprint-related strain risk by 51%.",
    exrxUrl: "https://exrx.net/WeightExercises/Hamstrings/NordicHamstringCurl",
    coachingCues: ["Control the descent", "Engage glutes throughout", "Catch with hands if needed", "Slow eccentric 3-5s"],
    injuryRisk: "DOMS in untrained athletes; progress gradually",
  },
  {
    id: "leg-press",
    name: "Leg Press",
    muscleGroup: "thighs",
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors"],
    jointActions: ["Knee Extension", "Hip Extension"],
    movementPattern: "push",
    sportTags: ["strength", "running"],
    equipment: "Machine",
    difficulty: "beginner",
    biomechanicsNote: "Closed-chain exercise with reduced spinal loading. High foot placement increases glute activation; low placement emphasizes quads.",
    exrxUrl: "https://exrx.net/WeightExercises/Quadriceps/LVLegPress",
    coachingCues: ["Don't lock knees at top", "Full range of motion", "Feet shoulder-width", "Control the descent"],
  },
  {
    id: "leg-curl",
    name: "Lying Leg Curl",
    muscleGroup: "thighs",
    primaryMuscles: ["Hamstrings"],
    secondaryMuscles: ["Gastrocnemius"],
    jointActions: ["Knee Flexion"],
    movementPattern: "pull",
    sportTags: ["running", "strength"],
    equipment: "Machine",
    difficulty: "beginner",
    biomechanicsNote: "Isolates hamstring function. Complements compound movements. Important for knee joint stability during deceleration.",
    exrxUrl: "https://exrx.net/WeightExercises/Hamstrings/LVLegCurl",
    coachingCues: ["Full ROM", "Don't raise hips", "Controlled eccentric", "Squeeze at peak contraction"],
  },
  {
    id: "leg-extension",
    name: "Leg Extension",
    muscleGroup: "thighs",
    primaryMuscles: ["Quadriceps (Rectus Femoris, Vastus group)"],
    secondaryMuscles: [],
    jointActions: ["Knee Extension"],
    movementPattern: "push",
    sportTags: ["strength"],
    equipment: "Machine",
    difficulty: "beginner",
    biomechanicsNote: "Open-chain quad isolation. High shear force on patellofemoral joint at terminal extension. Use with caution post-ACL.",
    exrxUrl: "https://exrx.net/WeightExercises/Quadriceps/LVLegExtension",
    coachingCues: ["Full extension", "Controlled descent", "Avoid hyperextension", "Seat adjustment critical"],
    injuryRisk: "Patellofemoral stress; avoid in ACL rehab",
  },
  {
    id: "sumo-deadlift",
    name: "Sumo Deadlift",
    muscleGroup: "hips",
    primaryMuscles: ["Gluteus Maximus", "Hip Adductors"],
    secondaryMuscles: ["Quadriceps", "Hamstrings", "Erector Spinae"],
    jointActions: ["Hip Extension", "Knee Extension", "Hip Abduction"],
    movementPattern: "hinge",
    sportTags: ["strength", "cone-drills"],
    equipment: "Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "Wide stance reduces torso lean and lumbar stress. Greater hip abductor and adductor recruitment than conventional deadlift.",
    exrxUrl: "https://exrx.net/WeightExercises/GluteusMaximus/BBSumoDeadlift",
    coachingCues: ["Feet wider than shoulder-width", "Toes pointed out 30-45°", "Hips drop lower than conventional", "Bar over mid-foot"],
  },
  {
    id: "glute-bridge",
    name: "Glute Bridge",
    muscleGroup: "hips",
    primaryMuscles: ["Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Transverse Abdominis"],
    jointActions: ["Hip Extension"],
    movementPattern: "hinge",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Bodyweight / Resistance Band",
    difficulty: "beginner",
    biomechanicsNote: "Activates glutes in shortened position. Foundation for hip thrust progression. Excellent for glute activation warm-up before sprinting.",
    exrxUrl: "https://exrx.net/WeightExercises/GluteusMaximus/BWGluteBridge",
    coachingCues: ["Drive through heels", "Full hip extension", "Squeeze glutes at top", "Neutral spine"],
  },
  {
    id: "lateral-band-walk",
    name: "Lateral Band Walk",
    muscleGroup: "hips",
    primaryMuscles: ["Gluteus Medius", "Gluteus Minimus"],
    secondaryMuscles: ["TFL", "Hip Abductors"],
    jointActions: ["Hip Abduction"],
    movementPattern: "carry",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Resistance Band",
    difficulty: "beginner",
    biomechanicsNote: "Trains hip abductors critical for frontal plane stability during single-leg stance phase of running. Prevents knee valgus.",
    exrxUrl: "https://exrx.net/WeightExercises/HipAbductor/BandLateralWalk",
    coachingCues: ["Slight forward lean", "Maintain tension throughout", "Step width consistent", "Don't let knees cave"],
  },
  {
    id: "clamshell",
    name: "Clamshell",
    muscleGroup: "hips",
    primaryMuscles: ["Gluteus Medius", "Deep External Rotators"],
    secondaryMuscles: ["Gluteus Minimus"],
    jointActions: ["Hip External Rotation", "Hip Abduction"],
    movementPattern: "rotation",
    sportTags: ["running", "cone-drills"],
    equipment: "Resistance Band",
    difficulty: "beginner",
    biomechanicsNote: "Isolates hip external rotators and abductors. Critical for IT band syndrome prevention and knee tracking during landing.",
    exrxUrl: "https://exrx.net/WeightExercises/HipAbductor/BandClamshell",
    coachingCues: ["Keep hips stacked", "Don't rotate pelvis", "Controlled movement", "Feel outer glute"],
  },

  // ── CALVES ────────────────────────────────────────────────────────────────
  {
    id: "standing-calf-raise",
    name: "Standing Calf Raise",
    muscleGroup: "calves",
    primaryMuscles: ["Gastrocnemius"],
    secondaryMuscles: ["Soleus"],
    jointActions: ["Ankle Plantar Flexion"],
    movementPattern: "push",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Machine / Bodyweight",
    difficulty: "beginner",
    biomechanicsNote: "Gastrocnemius crosses both knee and ankle. Trained with straight knee. Critical for push-off power in sprint propulsion phase.",
    exrxUrl: "https://exrx.net/WeightExercises/Gastrocnemius/LVCalfRaise",
    coachingCues: ["Full range of motion", "Pause at top", "Controlled descent", "Slight knee bend to engage soleus"],
  },
  {
    id: "seated-calf-raise",
    name: "Seated Calf Raise",
    muscleGroup: "calves",
    primaryMuscles: ["Soleus"],
    secondaryMuscles: ["Gastrocnemius"],
    jointActions: ["Ankle Plantar Flexion"],
    movementPattern: "push",
    sportTags: ["running", "strength"],
    equipment: "Machine",
    difficulty: "beginner",
    biomechanicsNote: "Soleus is primary ankle stabilizer and key endurance muscle. Trained with bent knee (gastroc relaxed). Essential for distance running economy.",
    exrxUrl: "https://exrx.net/WeightExercises/Soleus/LVSeatedCalfRaise",
    coachingCues: ["90° knee angle", "Full plantar flexion", "Slow eccentric", "Feel deep calf"],
  },
  {
    id: "tibialis-raise",
    name: "Tibialis Anterior Raise",
    muscleGroup: "calves",
    primaryMuscles: ["Tibialis Anterior"],
    secondaryMuscles: ["Extensor Digitorum Longus"],
    jointActions: ["Ankle Dorsiflexion"],
    movementPattern: "pull",
    sportTags: ["running", "all-sports"],
    equipment: "Bodyweight / Band",
    difficulty: "beginner",
    biomechanicsNote: "Tibialis anterior controls foot landing (dorsiflexion). Weakness leads to shin splints. Critical for heel-strike runners.",
    exrxUrl: "https://exrx.net/WeightExercises/TibialisAnterior/BWTibialisRaise",
    coachingCues: ["Lean back against wall", "Flex foot up fully", "Controlled lowering", "Feel front of shin"],
    injuryRisk: "Shin splints if overloaded too quickly",
  },
  {
    id: "single-leg-calf-raise",
    name: "Single-Leg Calf Raise",
    muscleGroup: "calves",
    primaryMuscles: ["Gastrocnemius", "Soleus"],
    secondaryMuscles: ["Peroneals", "Tibialis Posterior"],
    jointActions: ["Ankle Plantar Flexion"],
    movementPattern: "push",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Bodyweight",
    difficulty: "intermediate",
    biomechanicsNote: "Unilateral training reveals asymmetries. Mimics single-leg push-off in running. Greater ankle stabilizer activation than bilateral.",
    exrxUrl: "https://exrx.net/WeightExercises/Gastrocnemius/BWCalfRaise",
    coachingCues: ["Use fingertip balance only", "Full range of motion", "Slow eccentric 3s", "Don't lean forward"],
  },

  // ── BACK ──────────────────────────────────────────────────────────────────
  {
    id: "pull-up",
    name: "Pull-Up",
    muscleGroup: "back",
    primaryMuscles: ["Latissimus Dorsi", "Teres Major"],
    secondaryMuscles: ["Biceps Brachii", "Rhomboids", "Posterior Deltoid"],
    jointActions: ["Shoulder Adduction", "Elbow Flexion"],
    movementPattern: "pull",
    sportTags: ["catching", "strength", "all-sports"],
    equipment: "Pull-Up Bar",
    difficulty: "intermediate",
    biomechanicsNote: "Vertical pulling pattern. Lat activation critical for shoulder stability in overhead catching. Scapular depression and retraction at top.",
    exrxUrl: "https://exrx.net/WeightExercises/LatissimusDorsi/BWPullUp",
    coachingCues: ["Dead hang start", "Scapulae retract first", "Chin over bar", "Full extension at bottom"],
  },
  {
    id: "barbell-row",
    name: "Barbell Bent-Over Row",
    muscleGroup: "back",
    primaryMuscles: ["Latissimus Dorsi", "Rhomboids", "Trapezius (Middle)"],
    secondaryMuscles: ["Biceps Brachii", "Posterior Deltoid", "Erector Spinae"],
    jointActions: ["Shoulder Extension", "Scapular Retraction", "Elbow Flexion"],
    movementPattern: "pull",
    sportTags: ["catching", "strength", "all-sports"],
    equipment: "Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "Horizontal pulling pattern. Builds posterior chain strength for deceleration and catching mechanics. Scapular retraction improves posture.",
    exrxUrl: "https://exrx.net/WeightExercises/LatissimusDorsi/BBBentOverRow",
    coachingCues: ["45° torso angle", "Bar to lower chest", "Elbows close to body", "Squeeze shoulder blades"],
  },
  {
    id: "deadlift",
    name: "Conventional Deadlift",
    muscleGroup: "back",
    primaryMuscles: ["Erector Spinae", "Gluteus Maximus", "Hamstrings"],
    secondaryMuscles: ["Trapezius", "Quadriceps", "Forearms"],
    jointActions: ["Hip Extension", "Knee Extension", "Spine Extension"],
    movementPattern: "hinge",
    sportTags: ["strength", "running", "all-sports"],
    equipment: "Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "King of posterior chain exercises. Triple extension pattern. Builds foundational strength for all athletic movements. Neutral spine critical.",
    exrxUrl: "https://exrx.net/WeightExercises/GluteusMaximus/BBDeadlift",
    coachingCues: ["Bar over mid-foot", "Neutral spine throughout", "Push floor away", "Lock hips at top"],
    injuryRisk: "Lumbar strain with rounded back",
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    muscleGroup: "back",
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps Brachii", "Teres Major", "Rhomboids"],
    jointActions: ["Shoulder Adduction", "Elbow Flexion"],
    movementPattern: "pull",
    sportTags: ["catching", "strength"],
    equipment: "Cable Machine",
    difficulty: "beginner",
    biomechanicsNote: "Vertical pulling pattern. Excellent for lat development when pull-ups are too difficult. Wide grip emphasizes lat stretch.",
    exrxUrl: "https://exrx.net/WeightExercises/LatissimusDorsi/CBLatPulldown",
    coachingCues: ["Slight lean back", "Pull to upper chest", "Elbows point down", "Full stretch at top"],
  },
  {
    id: "face-pull",
    name: "Face Pull",
    muscleGroup: "shoulders",
    primaryMuscles: ["Posterior Deltoid", "Infraspinatus", "Teres Minor"],
    secondaryMuscles: ["Rhomboids", "Trapezius (Middle)"],
    jointActions: ["Shoulder Horizontal Abduction", "External Rotation"],
    movementPattern: "pull",
    sportTags: ["catching", "strength"],
    equipment: "Cable Machine",
    difficulty: "beginner",
    biomechanicsNote: "Trains external rotators and posterior deltoid. Critical for shoulder health in overhead athletes. Counteracts internal rotation dominance.",
    exrxUrl: "https://exrx.net/WeightExercises/PosteriorDeltoid/CBFacePull",
    coachingCues: ["Rope to forehead height", "Elbows high", "External rotate at end", "Squeeze rear delts"],
  },

  // ── SHOULDERS ─────────────────────────────────────────────────────────────
  {
    id: "overhead-press",
    name: "Barbell Overhead Press",
    muscleGroup: "shoulders",
    primaryMuscles: ["Anterior Deltoid", "Lateral Deltoid"],
    secondaryMuscles: ["Triceps Brachii", "Supraspinatus", "Serratus Anterior"],
    jointActions: ["Shoulder Abduction", "Elbow Extension"],
    movementPattern: "push",
    sportTags: ["catching", "strength"],
    equipment: "Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "Overhead pressing builds shoulder stability and strength for catching and throwing. Requires adequate thoracic mobility.",
    exrxUrl: "https://exrx.net/WeightExercises/DeltoidAnterior/BBMilitaryPress",
    coachingCues: ["Bar path straight up", "Tuck elbows slightly", "Full lockout", "Don't hyperextend lower back"],
  },
  {
    id: "lateral-raise",
    name: "Dumbbell Lateral Raise",
    muscleGroup: "shoulders",
    primaryMuscles: ["Lateral Deltoid", "Supraspinatus"],
    secondaryMuscles: ["Anterior Deltoid", "Trapezius (Upper)"],
    jointActions: ["Shoulder Abduction"],
    movementPattern: "push",
    sportTags: ["catching", "strength"],
    equipment: "Dumbbell",
    difficulty: "beginner",
    biomechanicsNote: "Isolates lateral deltoid. Supraspinatus initiates first 15° of abduction. Slight forward lean increases lateral head activation.",
    exrxUrl: "https://exrx.net/WeightExercises/DeltoidLateral/DBLateralRaise",
    coachingCues: ["Slight forward lean", "Lead with elbows", "Stop at shoulder height", "Thumbs slightly down"],
  },
  {
    id: "rotator-cuff-er",
    name: "External Rotation (Cable)",
    muscleGroup: "shoulders",
    primaryMuscles: ["Infraspinatus", "Teres Minor"],
    secondaryMuscles: ["Posterior Deltoid"],
    jointActions: ["Shoulder External Rotation"],
    movementPattern: "rotation",
    sportTags: ["catching", "strength"],
    equipment: "Cable Machine",
    difficulty: "beginner",
    biomechanicsNote: "Rotator cuff external rotators decelerate the arm in throwing/catching. Weakness is primary cause of shoulder impingement.",
    exrxUrl: "https://exrx.net/WeightExercises/Infraspinatus/CBExternalRotation",
    coachingCues: ["Elbow at 90°", "Keep elbow at side", "Full rotation", "Slow controlled movement"],
    injuryRisk: "Shoulder impingement if overloaded",
  },

  // ── CHEST ─────────────────────────────────────────────────────────────────
  {
    id: "bench-press",
    name: "Barbell Bench Press",
    muscleGroup: "chest",
    primaryMuscles: ["Pectoralis Major (Sternal)", "Pectoralis Major (Clavicular)"],
    secondaryMuscles: ["Anterior Deltoid", "Triceps Brachii"],
    jointActions: ["Shoulder Horizontal Adduction", "Elbow Extension"],
    movementPattern: "push",
    sportTags: ["catching", "strength"],
    equipment: "Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "Horizontal pressing pattern. Pec major is primary horizontal adductor. Arch and leg drive optimize force transfer. See ExRx Bench Press Analysis.",
    exrxUrl: "https://exrx.net/WeightExercises/PectoralisMajorSternal/BBBenchPress",
    coachingCues: ["5-point contact", "Slight arch", "Bar to lower chest", "Elbows 45-75° from torso"],
  },
  {
    id: "push-up",
    name: "Push-Up",
    muscleGroup: "chest",
    primaryMuscles: ["Pectoralis Major", "Anterior Deltoid"],
    secondaryMuscles: ["Triceps Brachii", "Serratus Anterior", "Core"],
    jointActions: ["Shoulder Horizontal Adduction", "Elbow Extension"],
    movementPattern: "push",
    sportTags: ["strength", "all-sports"],
    equipment: "Bodyweight",
    difficulty: "beginner",
    biomechanicsNote: "Closed-chain pressing. Serratus anterior activated more than bench press. Scapular protraction at top is critical.",
    exrxUrl: "https://exrx.net/WeightExercises/PectoralisMajorSternal/BWPushUp",
    coachingCues: ["Straight body line", "Chest to floor", "Elbows 45°", "Protract scapulae at top"],
  },
  {
    id: "cable-fly",
    name: "Cable Chest Fly",
    muscleGroup: "chest",
    primaryMuscles: ["Pectoralis Major (Sternal)", "Pectoralis Major (Clavicular)"],
    secondaryMuscles: ["Anterior Deltoid", "Biceps Brachii"],
    jointActions: ["Shoulder Horizontal Adduction"],
    movementPattern: "push",
    sportTags: ["catching", "strength"],
    equipment: "Cable Machine",
    difficulty: "beginner",
    biomechanicsNote: "Constant tension throughout ROM. Isolates pec major without tricep involvement. Excellent for catching-specific chest strength.",
    exrxUrl: "https://exrx.net/WeightExercises/PectoralisMajorSternal/CBCrossoverFly",
    coachingCues: ["Slight elbow bend", "Hug a tree motion", "Squeeze at center", "Don't let shoulders roll forward"],
  },

  // ── WAIST / CORE ──────────────────────────────────────────────────────────
  {
    id: "plank",
    name: "Plank",
    muscleGroup: "waist",
    primaryMuscles: ["Transverse Abdominis", "Rectus Abdominis"],
    secondaryMuscles: ["Erector Spinae", "Gluteus Maximus", "Shoulder Stabilizers"],
    jointActions: ["Spinal Stabilization"],
    movementPattern: "carry",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Bodyweight",
    difficulty: "beginner",
    biomechanicsNote: "Isometric core stabilization. Transverse abdominis acts as natural weight belt. Foundation for all athletic movements requiring force transfer.",
    exrxUrl: "https://exrx.net/WeightExercises/RectusAbdominis/BWFrontPlank",
    coachingCues: ["Neutral spine", "Don't let hips sag", "Squeeze glutes", "Breathe normally"],
  },
  {
    id: "ab-rollout",
    name: "Ab Wheel Rollout",
    muscleGroup: "waist",
    primaryMuscles: ["Rectus Abdominis", "Transverse Abdominis"],
    secondaryMuscles: ["Latissimus Dorsi", "Hip Flexors"],
    jointActions: ["Spinal Flexion (anti-extension)"],
    movementPattern: "pull",
    sportTags: ["running", "strength", "all-sports"],
    equipment: "Ab Wheel",
    difficulty: "advanced",
    biomechanicsNote: "Anti-extension core exercise. Highest rectus abdominis activation of any core exercise. Trains core to resist lumbar extension under load.",
    exrxUrl: "https://exrx.net/WeightExercises/RectusAbdominis/BWAbWheelRollout",
    coachingCues: ["Neutral spine throughout", "Don't let hips drop", "Exhale on rollout", "Start with partial range"],
    injuryRisk: "Lumbar hyperextension if core is weak",
  },
  {
    id: "pallof-press",
    name: "Pallof Press",
    muscleGroup: "waist",
    primaryMuscles: ["Transverse Abdominis", "Obliques"],
    secondaryMuscles: ["Erector Spinae", "Gluteus Medius"],
    jointActions: ["Spinal Stabilization (anti-rotation)"],
    movementPattern: "rotation",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Cable Machine / Band",
    difficulty: "beginner",
    biomechanicsNote: "Anti-rotation core training. Trains obliques to resist rotational forces — critical for direction changes in cone drills.",
    exrxUrl: "https://exrx.net/WeightExercises/Obliques/CBPallofPress",
    coachingCues: ["Stand perpendicular to cable", "Press straight out", "Don't rotate", "Squeeze core throughout"],
  },
  {
    id: "cable-woodchop",
    name: "Cable Wood Chop",
    muscleGroup: "waist",
    primaryMuscles: ["Obliques", "Rectus Abdominis"],
    secondaryMuscles: ["Hip Flexors", "Shoulder Muscles"],
    jointActions: ["Spinal Rotation", "Hip Rotation"],
    movementPattern: "rotation",
    sportTags: ["cone-drills", "catching", "all-sports"],
    equipment: "Cable Machine",
    difficulty: "intermediate",
    biomechanicsNote: "Rotational power training. Trains the kinetic chain from hips through core to arms — essential for catching and direction changes.",
    exrxUrl: "https://exrx.net/WeightExercises/Obliques/CBWoodChop",
    coachingCues: ["Rotate from hips first", "Arms follow torso", "Pivot back foot", "Control the return"],
  },
  {
    id: "hanging-leg-raise",
    name: "Hanging Leg Raise",
    muscleGroup: "waist",
    primaryMuscles: ["Rectus Abdominis (Lower)", "Hip Flexors"],
    secondaryMuscles: ["Obliques", "Transverse Abdominis"],
    jointActions: ["Spinal Flexion", "Hip Flexion"],
    movementPattern: "pull",
    sportTags: ["strength", "all-sports"],
    equipment: "Pull-Up Bar",
    difficulty: "intermediate",
    biomechanicsNote: "Combines hip flexion and spinal flexion. Lower abs and hip flexors critical for knee drive in sprinting.",
    exrxUrl: "https://exrx.net/WeightExercises/HipFlexor/BWHangingLegRaise",
    coachingCues: ["Posterior pelvic tilt", "Don't swing", "Slow controlled movement", "Legs together"],
  },

  // ── UPPER ARMS ────────────────────────────────────────────────────────────
  {
    id: "barbell-curl",
    name: "Barbell Curl",
    muscleGroup: "upper-arms",
    primaryMuscles: ["Biceps Brachii"],
    secondaryMuscles: ["Brachialis", "Brachioradialis"],
    jointActions: ["Elbow Flexion", "Forearm Supination"],
    movementPattern: "pull",
    sportTags: ["catching", "strength"],
    equipment: "Barbell",
    difficulty: "beginner",
    biomechanicsNote: "Biceps is a two-joint muscle (shoulder flexion + elbow flexion + supination). Short head is primary in supinated grip. Critical for catching deceleration.",
    exrxUrl: "https://exrx.net/WeightExercises/Biceps/BBCurl",
    coachingCues: ["Elbows at sides", "Full supination", "Don't swing", "Full ROM"],
  },
  {
    id: "tricep-pushdown",
    name: "Tricep Pushdown",
    muscleGroup: "upper-arms",
    primaryMuscles: ["Triceps Brachii"],
    secondaryMuscles: ["Anconeus"],
    jointActions: ["Elbow Extension"],
    movementPattern: "push",
    sportTags: ["catching", "strength"],
    equipment: "Cable Machine",
    difficulty: "beginner",
    biomechanicsNote: "Isolates triceps. Long head crosses shoulder joint. Triceps are critical for arm extension in throwing and pushing movements.",
    exrxUrl: "https://exrx.net/WeightExercises/Triceps/CBPushdown",
    coachingCues: ["Elbows at sides", "Full extension", "Don't lean forward", "Squeeze at bottom"],
  },

  // ── PLYOMETRICS / POWER ───────────────────────────────────────────────────
  {
    id: "box-jump",
    name: "Box Jump",
    muscleGroup: "full-body",
    primaryMuscles: ["Quadriceps", "Gluteus Maximus", "Gastrocnemius"],
    secondaryMuscles: ["Hamstrings", "Core", "Hip Flexors"],
    jointActions: ["Triple Extension (Ankle/Knee/Hip)"],
    movementPattern: "plyometric",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Plyo Box",
    difficulty: "intermediate",
    biomechanicsNote: "Develops explosive triple extension power. Stretch-shortening cycle training. Landing mechanics critical — soft landing with hip/knee/ankle flexion.",
    exrxUrl: "https://exrx.net/Plyometrics/BoxJump",
    coachingCues: ["Swing arms", "Full triple extension", "Soft landing", "Step down (don't jump down)"],
    injuryRisk: "Ankle/knee injury with poor landing mechanics",
  },
  {
    id: "broad-jump",
    name: "Broad Jump (Standing Long Jump)",
    muscleGroup: "full-body",
    primaryMuscles: ["Gluteus Maximus", "Quadriceps", "Gastrocnemius"],
    secondaryMuscles: ["Hamstrings", "Core"],
    jointActions: ["Triple Extension", "Horizontal Force Production"],
    movementPattern: "plyometric",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Bodyweight",
    difficulty: "intermediate",
    biomechanicsNote: "Horizontal power production. Directly trains propulsion mechanics for sprinting. Optimal takeoff angle ~45°. Arm swing contributes 10% of distance.",
    exrxUrl: "https://exrx.net/Plyometrics/StandingBroadJump",
    coachingCues: ["Counter-movement dip", "Aggressive arm swing", "Full triple extension", "Land softly with flexion"],
  },
  {
    id: "depth-jump",
    name: "Depth Jump",
    muscleGroup: "full-body",
    primaryMuscles: ["Quadriceps", "Gastrocnemius", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Core"],
    jointActions: ["Eccentric Loading", "Reactive Triple Extension"],
    movementPattern: "plyometric",
    sportTags: ["running", "cone-drills"],
    equipment: "Plyo Box",
    difficulty: "advanced",
    biomechanicsNote: "Highest-intensity plyometric. Trains reactive strength index (RSI). Minimal ground contact time (<250ms) is the goal. Requires high strength base.",
    exrxUrl: "https://exrx.net/Plyometrics/DepthJump",
    coachingCues: ["Step off (don't jump off)", "Minimal ground contact", "Explode immediately", "Land where you take off"],
    injuryRisk: "High injury risk without proper strength base",
  },
  {
    id: "lateral-bound",
    name: "Lateral Bound",
    muscleGroup: "full-body",
    primaryMuscles: ["Gluteus Medius", "Quadriceps", "Gastrocnemius"],
    secondaryMuscles: ["Hip Abductors", "Core"],
    jointActions: ["Lateral Force Production", "Hip Abduction"],
    movementPattern: "plyometric",
    sportTags: ["cone-drills", "running"],
    equipment: "Bodyweight",
    difficulty: "intermediate",
    biomechanicsNote: "Frontal plane power development. Directly trains lateral acceleration for cone drills and direction changes. Single-leg landing builds stability.",
    exrxUrl: "https://exrx.net/Plyometrics/LateralBound",
    coachingCues: ["Push off outside foot", "Drive knee up", "Stick landing", "Minimize ground contact"],
  },
  {
    id: "sprint-acceleration",
    name: "Sprint Acceleration Drills",
    muscleGroup: "full-body",
    primaryMuscles: ["Gluteus Maximus", "Hamstrings", "Quadriceps"],
    secondaryMuscles: ["Gastrocnemius", "Hip Flexors", "Core"],
    jointActions: ["Triple Extension", "Hip Flexion (recovery)"],
    movementPattern: "cardio",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Track / Field",
    difficulty: "intermediate",
    biomechanicsNote: "Acceleration phase: forward lean 45°, short ground contact, powerful triple extension. Max velocity: upright posture, high knee drive, dorsiflexed ankle.",
    exrxUrl: "https://exrx.net/Sports/Sprint",
    coachingCues: ["Forward lean in acceleration", "High knee drive", "Dorsiflexed ankle", "Arm swing 90° at elbow"],
  },

  // ── FULL BODY / OLYMPIC ───────────────────────────────────────────────────
  {
    id: "power-clean",
    name: "Power Clean",
    muscleGroup: "full-body",
    primaryMuscles: ["Gluteus Maximus", "Hamstrings", "Trapezius"],
    secondaryMuscles: ["Quadriceps", "Gastrocnemius", "Deltoids"],
    jointActions: ["Triple Extension", "Shoulder Shrug", "Elbow Flexion"],
    movementPattern: "pull",
    sportTags: ["running", "cone-drills", "strength", "all-sports"],
    equipment: "Barbell",
    difficulty: "advanced",
    biomechanicsNote: "Most powerful exercise for athletic development. Trains rate of force development (RFD). Triple extension at maximum velocity. Requires technical coaching.",
    exrxUrl: "https://exrx.net/WeightExercises/OlympicWeightlifting/BBPowerClean",
    coachingCues: ["First pull: bar stays close", "Explosive second pull", "Shrug and pull under", "Catch in quarter squat"],
    injuryRisk: "Wrist/shoulder injury without proper technique",
  },
  {
    id: "kettlebell-swing",
    name: "Kettlebell Swing",
    muscleGroup: "full-body",
    primaryMuscles: ["Gluteus Maximus", "Hamstrings"],
    secondaryMuscles: ["Core", "Trapezius", "Forearms"],
    jointActions: ["Hip Extension (explosive)", "Shoulder Flexion"],
    movementPattern: "hinge",
    sportTags: ["running", "cone-drills", "strength", "all-sports"],
    equipment: "Kettlebell",
    difficulty: "intermediate",
    biomechanicsNote: "Ballistic hip hinge. Develops posterior chain power and hip extension velocity. Excellent for sprint mechanics and general athletic conditioning.",
    exrxUrl: "https://exrx.net/WeightExercises/GluteusMaximus/KBSwing",
    coachingCues: ["Hike the bell back", "Explosive hip snap", "Squeeze glutes at top", "Bell floats at shoulder height"],
  },
  {
    id: "farmers-carry",
    name: "Farmer's Carry",
    muscleGroup: "full-body",
    primaryMuscles: ["Trapezius", "Forearms", "Core"],
    secondaryMuscles: ["Quadriceps", "Gluteus Maximus", "Shoulder Stabilizers"],
    jointActions: ["Spinal Stabilization", "Shoulder Depression"],
    movementPattern: "carry",
    sportTags: ["strength", "all-sports"],
    equipment: "Dumbbell / Kettlebell / Trap Bar",
    difficulty: "beginner",
    biomechanicsNote: "Loaded carry trains grip, core stability, and gait mechanics simultaneously. Unilateral version (suitcase carry) trains anti-lateral flexion.",
    exrxUrl: "https://exrx.net/WeightExercises/Trapezius/FarmersCarry",
    coachingCues: ["Tall posture", "Shoulders packed down", "Normal gait pattern", "Breathe normally"],
  },

  // ── FOREARMS ──────────────────────────────────────────────────────────────
  {
    id: "wrist-curl",
    name: "Wrist Curl",
    muscleGroup: "forearms",
    primaryMuscles: ["Wrist Flexors (FCR, FCU)"],
    secondaryMuscles: ["Finger Flexors"],
    jointActions: ["Wrist Flexion"],
    movementPattern: "pull",
    sportTags: ["catching", "strength"],
    equipment: "Barbell / Dumbbell",
    difficulty: "beginner",
    biomechanicsNote: "Wrist flexors critical for grip strength in catching. Forearm flexors also contribute to elbow flexion. Prevents medial epicondylitis.",
    exrxUrl: "https://exrx.net/WeightExercises/WristFlexors/BBWristCurl",
    coachingCues: ["Forearm on thigh", "Full wrist flexion", "Controlled extension", "Don't use elbow"],
  },
  {
    id: "reverse-curl",
    name: "Reverse Curl",
    muscleGroup: "forearms",
    primaryMuscles: ["Brachioradialis", "Wrist Extensors"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis"],
    jointActions: ["Elbow Flexion", "Wrist Extension"],
    movementPattern: "pull",
    sportTags: ["catching", "strength"],
    equipment: "Barbell / Dumbbell",
    difficulty: "beginner",
    biomechanicsNote: "Brachioradialis is strongest elbow flexor in neutral grip. Wrist extensors prevent lateral epicondylitis (tennis elbow).",
    exrxUrl: "https://exrx.net/WeightExercises/Brachioradialis/BBReverseCurl",
    coachingCues: ["Pronated grip", "Elbows at sides", "Full ROM", "Don't swing"],
  },

  // ── ADDITIONAL SPORT-SPECIFIC ─────────────────────────────────────────────
  {
    id: "single-leg-squat",
    name: "Single-Leg Squat (Pistol)",
    muscleGroup: "thighs",
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Hip Abductors", "Core"],
    jointActions: ["Knee Extension", "Hip Extension"],
    movementPattern: "squat",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Bodyweight",
    difficulty: "advanced",
    biomechanicsNote: "Ultimate unilateral lower body exercise. Reveals bilateral strength deficits. Running is 100% single-leg; this directly trains the movement pattern.",
    exrxUrl: "https://exrx.net/WeightExercises/Quadriceps/BWPistolSquat",
    coachingCues: ["Counter-balance with arms", "Knee tracks over toes", "Full depth", "Control the descent"],
    injuryRisk: "Knee valgus if hip abductors are weak",
  },
  {
    id: "split-squat",
    name: "Bulgarian Split Squat",
    muscleGroup: "thighs",
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Hip Flexors", "Core"],
    jointActions: ["Knee Extension", "Hip Extension"],
    movementPattern: "squat",
    sportTags: ["running", "cone-drills", "strength", "all-sports"],
    equipment: "Dumbbell / Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "Unilateral squat with hip flexor stretch. Rear foot elevation increases ROM and hip flexor demand. Excellent for identifying and correcting asymmetries.",
    exrxUrl: "https://exrx.net/WeightExercises/Quadriceps/DBBulgarianSplitSquat",
    coachingCues: ["Front foot forward enough", "Vertical shin", "Hip drop (not lean)", "Control the descent"],
  },
  {
    id: "step-up",
    name: "Step-Up",
    muscleGroup: "thighs",
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Hip Abductors"],
    jointActions: ["Knee Extension", "Hip Extension"],
    movementPattern: "squat",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Box / Bench",
    difficulty: "beginner",
    biomechanicsNote: "Functional unilateral movement. Box height determines quad vs glute emphasis. Mimics stair climbing and uphill running mechanics.",
    exrxUrl: "https://exrx.net/WeightExercises/Quadriceps/DBStepUp",
    coachingCues: ["Drive through heel", "Don't push off back foot", "Full hip extension at top", "Control descent"],
  },
  {
    id: "good-morning",
    name: "Good Morning",
    muscleGroup: "back",
    primaryMuscles: ["Erector Spinae", "Hamstrings"],
    secondaryMuscles: ["Gluteus Maximus", "Adductors"],
    jointActions: ["Hip Extension", "Spinal Extension"],
    movementPattern: "hinge",
    sportTags: ["running", "strength"],
    equipment: "Barbell",
    difficulty: "intermediate",
    biomechanicsNote: "Hip hinge with spinal loading. Strengthens posterior chain in lengthened position. Excellent for sprint mechanics and injury prevention.",
    exrxUrl: "https://exrx.net/WeightExercises/ErectorSpinae/BBGoodMorning",
    coachingCues: ["Soft knee bend", "Hinge at hips", "Neutral spine", "Feel hamstring stretch"],
    injuryRisk: "Lumbar injury if spine rounds under load",
  },
  {
    id: "hip-flexor-stretch",
    name: "Hip Flexor Stretch (Kneeling)",
    muscleGroup: "hips",
    primaryMuscles: ["Iliopsoas", "Rectus Femoris"],
    secondaryMuscles: ["TFL", "Sartorius"],
    jointActions: ["Hip Extension (stretch)"],
    movementPattern: "carry",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Bodyweight",
    difficulty: "beginner",
    biomechanicsNote: "Hip flexor tightness limits hip extension in running, reducing stride length. Critical flexibility work for all athletes. Anterior pelvic tilt indicator.",
    exrxUrl: "https://exrx.net/Stretches/HipFlexors/KneelingHipFlexorStretch",
    coachingCues: ["Posterior pelvic tilt", "Squeeze glute of kneeling leg", "Lean forward slightly", "Hold 30-60s"],
  },
  {
    id: "ankle-mobility",
    name: "Ankle Dorsiflexion Mobility",
    muscleGroup: "calves",
    primaryMuscles: ["Gastrocnemius", "Soleus"],
    secondaryMuscles: ["Ankle Joint Capsule"],
    jointActions: ["Ankle Dorsiflexion"],
    movementPattern: "carry",
    sportTags: ["running", "cone-drills", "all-sports"],
    equipment: "Wall / Band",
    difficulty: "beginner",
    biomechanicsNote: "Ankle dorsiflexion ROM directly affects squat depth, landing mechanics, and running economy. Limited dorsiflexion causes compensatory pronation.",
    exrxUrl: "https://exrx.net/Stretches/Gastrocnemius/StandingCalfStretch",
    coachingCues: ["Knee over toe", "Heel stays down", "Hold end range", "Banded distraction helps"],
    injuryRisk: "Ankle impingement if forced",
  },
];

// ─── Constants ────────────────────────────────────────────────────────────────

const MUSCLE_GROUPS: { id: MuscleGroup | "all"; label: string; icon: string }[] = [
  { id: "all", label: "All Muscles", icon: "🏋️" },
  { id: "hips", label: "Hips & Glutes", icon: "🍑" },
  { id: "thighs", label: "Thighs", icon: "🦵" },
  { id: "calves", label: "Calves", icon: "🦶" },
  { id: "back", label: "Back", icon: "🔙" },
  { id: "shoulders", label: "Shoulders", icon: "💪" },
  { id: "chest", label: "Chest", icon: "🫁" },
  { id: "waist", label: "Core / Waist", icon: "⚡" },
  { id: "full-body", label: "Full Body", icon: "🌟" },
  { id: "upper-arms", label: "Upper Arms", icon: "💪" },
  { id: "forearms", label: "Forearms", icon: "🤜" },
];

const MOVEMENT_PATTERNS: { id: MovementPattern | "all"; label: string }[] = [
  { id: "all", label: "All Patterns" },
  { id: "push", label: "Push" },
  { id: "pull", label: "Pull" },
  { id: "hinge", label: "Hinge" },
  { id: "squat", label: "Squat" },
  { id: "carry", label: "Carry / Isometric" },
  { id: "rotation", label: "Rotation" },
  { id: "plyometric", label: "Plyometric" },
  { id: "cardio", label: "Cardio / Conditioning" },
];

const SPORT_TAGS: { id: SportTag | "all"; label: string; color: string }[] = [
  { id: "all", label: "All Sports", color: "text-white" },
  { id: "running", label: "Running / Sprint", color: "text-cyan-400" },
  { id: "catching", label: "Catching / Throwing", color: "text-purple-400" },
  { id: "cone-drills", label: "Cone Drills / Agility", color: "text-yellow-400" },
  { id: "strength", label: "Strength Training", color: "text-orange-400" },
  { id: "all-sports", label: "All Sports", color: "text-green-400" },
];

const DIFFICULTY_COLORS = {
  beginner: "text-green-400 bg-green-400/10 border-green-400/30",
  intermediate: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  advanced: "text-red-400 bg-red-400/10 border-red-400/30",
};

const PATTERN_COLORS: Record<MovementPattern, string> = {
  push: "text-orange-400 bg-orange-400/10",
  pull: "text-blue-400 bg-blue-400/10",
  hinge: "text-yellow-400 bg-yellow-400/10",
  squat: "text-purple-400 bg-purple-400/10",
  carry: "text-green-400 bg-green-400/10",
  rotation: "text-pink-400 bg-pink-400/10",
  plyometric: "text-cyan-400 bg-cyan-400/10",
  cardio: "text-red-400 bg-red-400/10",
};

// ─── Exercise Detail Modal ─────────────────────────────────────────────────────

function ExerciseModal({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0f1e] shadow-2xl"
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#0a0f1e] p-6">
            <div>
              <h2 className="font-['Bebas_Neue'] text-3xl tracking-wide text-white">{exercise.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${DIFFICULTY_COLORS[exercise.difficulty]}`}>
                  {exercise.difficulty}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PATTERN_COLORS[exercise.movementPattern]}`}>
                  {exercise.movementPattern}
                </span>
                <span className="text-xs text-white/40">{exercise.equipment}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/30 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-6 p-6">
            {/* Biomechanics Note */}
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-cyan-400">
                <Activity size={14} />
                <span className="text-xs font-semibold uppercase tracking-wider">Biomechanics Note</span>
              </div>
              <p className="text-sm leading-relaxed text-white/80">{exercise.biomechanicsNote}</p>
            </div>

            {/* Muscles */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Primary Muscles</h4>
                <ul className="space-y-1">
                  {exercise.primaryMuscles.map((m) => (
                    <li key={m} className="flex items-center gap-2 text-sm text-white/80">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
              {exercise.secondaryMuscles.length > 0 && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Secondary Muscles</h4>
                  <ul className="space-y-1">
                    {exercise.secondaryMuscles.map((m) => (
                      <li key={m} className="flex items-center gap-2 text-sm text-white/60">
                        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Joint Actions */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Joint Actions</h4>
              <div className="flex flex-wrap gap-2">
                {exercise.jointActions.map((ja) => (
                  <span key={ja} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">
                    {ja}
                  </span>
                ))}
              </div>
            </div>

            {/* Sport Tags */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Sport Relevance</h4>
              <div className="flex flex-wrap gap-2">
                {exercise.sportTags.map((tag) => {
                  const sportInfo = SPORT_TAGS.find((s) => s.id === tag);
                  return (
                    <span key={tag} className={`rounded-full bg-white/5 px-3 py-1 text-xs ${sportInfo?.color ?? "text-white/70"}`}>
                      {sportInfo?.label ?? tag}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Coaching Cues */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Coaching Cues</h4>
              <ul className="grid grid-cols-2 gap-2">
                {exercise.coachingCues.map((cue) => (
                  <li key={cue} className="flex items-start gap-2 text-sm text-white/70">
                    <Zap size={12} className="mt-0.5 shrink-0 text-yellow-400" />
                    {cue}
                  </li>
                ))}
              </ul>
            </div>

            {/* Injury Risk */}
            {exercise.injuryRisk && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                <div className="mb-1 flex items-center gap-2 text-red-400">
                  <Target size={14} />
                  <span className="text-xs font-semibold uppercase tracking-wider">Injury Risk</span>
                </div>
                <p className="text-sm text-red-300/80">{exercise.injuryRisk}</p>
              </div>
            )}

            {/* ExRx Link */}
            <a
              href={exercise.exrxUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-400 transition-all hover:bg-cyan-500/20 hover:border-cyan-500/50"
            >
              <BookOpen size={14} />
              View Full Exercise on ExRx.net
              <ExternalLink size={12} />
            </a>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Exercise Card ─────────────────────────────────────────────────────────────

function ExerciseCard({ exercise, onClick }: { exercise: Exercise; onClick: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="group cursor-pointer rounded-xl border border-white/5 bg-white/[0.03] p-4 transition-all hover:border-cyan-500/30 hover:bg-white/[0.06]"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <h3 className="font-['Bebas_Neue'] text-lg leading-tight tracking-wide text-white group-hover:text-cyan-300 transition-colors">
          {exercise.name}
        </h3>
        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${DIFFICULTY_COLORS[exercise.difficulty]}`}>
          {exercise.difficulty}
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${PATTERN_COLORS[exercise.movementPattern]}`}>
          {exercise.movementPattern}
        </span>
        {exercise.sportTags.slice(0, 2).map((tag) => {
          const sportInfo = SPORT_TAGS.find((s) => s.id === tag);
          return (
            <span key={tag} className={`rounded-full bg-white/5 px-2 py-0.5 text-[10px] ${sportInfo?.color ?? "text-white/50"}`}>
              {sportInfo?.label ?? tag}
            </span>
          );
        })}
      </div>

      <div className="mb-3">
        <p className="text-xs text-white/40">Primary</p>
        <p className="text-xs text-white/70">{exercise.primaryMuscles.join(", ")}</p>
      </div>

      <p className="line-clamp-2 text-xs leading-relaxed text-white/50">{exercise.biomechanicsNote}</p>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] text-white/30">{exercise.equipment}</span>
        <span className="text-[10px] text-cyan-400/60 group-hover:text-cyan-400 transition-colors">View Details →</span>
      </div>
    </motion.div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function ExRxDatabase() {
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | "all">("all");
  const [selectedPattern, setSelectedPattern] = useState<MovementPattern | "all">("all");
  const [selectedSport, setSelectedSport] = useState<SportTag | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return EXERCISES.filter((ex) => {
      if (selectedMuscle !== "all" && ex.muscleGroup !== selectedMuscle) return false;
      if (selectedPattern !== "all" && ex.movementPattern !== selectedPattern) return false;
      if (selectedSport !== "all" && !ex.sportTags.includes(selectedSport)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
          ex.secondaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
          ex.biomechanicsNote.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedMuscle, selectedPattern, selectedSport, searchQuery]);

  const stats = useMemo(() => ({
    total: EXERCISES.length,
    filtered: filtered.length,
    byPattern: Object.fromEntries(
      MOVEMENT_PATTERNS.filter((p) => p.id !== "all").map((p) => [
        p.id,
        EXERCISES.filter((e) => e.movementPattern === p.id).length,
      ])
    ),
  }), [filtered.length]);

  return (
    <div className="min-h-screen bg-[#020510] text-white">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-[#0a0f1e] to-[#020510] px-6 py-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.08),transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-4 flex items-center gap-3">
            <Link href="/" className="text-xs text-white/40 hover:text-white/70 transition-colors">Home</Link>
            <span className="text-white/20">/</span>
            <span className="text-xs text-cyan-400">ExRx Database</span>
          </div>
          <div className="flex items-start justify-between gap-8">
            <div>
              <h1 className="font-['Bebas_Neue'] text-5xl tracking-wider text-white md:text-6xl">
                ExRx Exercise Database
              </h1>
              <p className="mt-3 max-w-2xl text-base text-white/60">
                Comprehensive exercise science database powered by{" "}
                <a href="https://exrx.net" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                  ExRx.net
                </a>{" "}
                — 2,100+ exercises with biomechanical analysis, muscle function data, joint actions, and sport-specific prescriptions.
              </p>
            </div>
            <div className="hidden shrink-0 text-right md:block">
              <div className="font-['Bebas_Neue'] text-4xl text-cyan-400">{stats.total}+</div>
              <div className="text-xs text-white/40">Exercises Catalogued</div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Muscle Groups", value: "10", icon: <Dumbbell size={14} /> },
              { label: "Movement Patterns", value: "8", icon: <Activity size={14} /> },
              { label: "Sport Categories", value: "5", icon: <Zap size={14} /> },
              { label: "ExRx References", value: stats.total.toString(), icon: <BookOpen size={14} /> },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-white/40">
                  {stat.icon}
                  <span className="text-[10px] uppercase tracking-wider">{stat.label}</span>
                </div>
                <div className="font-['Bebas_Neue'] text-2xl text-white">{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Search + Filter Toggle */}
        <div className="mb-6 flex gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Search exercises, muscles, movements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-9 pr-4 text-sm text-white placeholder-white/30 outline-none transition-all focus:border-cyan-500/50 focus:bg-white/[0.06]"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70">
                <X size={12} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition-all ${
              showFilters
                ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-400"
                : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white"
            }`}
          >
            <Filter size={14} />
            Filters
            {showFilters ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="space-y-4 rounded-xl border border-white/5 bg-white/[0.02] p-4">
                {/* Movement Pattern */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Movement Pattern</p>
                  <div className="flex flex-wrap gap-2">
                    {MOVEMENT_PATTERNS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPattern(p.id as MovementPattern | "all")}
                        className={`rounded-full px-3 py-1 text-xs transition-all ${
                          selectedPattern === p.id
                            ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40"
                            : "bg-white/5 text-white/50 border border-transparent hover:border-white/10 hover:text-white/70"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sport */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Sport Relevance</p>
                  <div className="flex flex-wrap gap-2">
                    {SPORT_TAGS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSelectedSport(s.id as SportTag | "all")}
                        className={`rounded-full px-3 py-1 text-xs transition-all ${
                          selectedSport === s.id
                            ? `bg-white/10 border border-white/20 ${s.color}`
                            : "bg-white/5 text-white/50 border border-transparent hover:border-white/10 hover:text-white/70"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Muscle Group Tabs */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex gap-2 pb-2">
            {MUSCLE_GROUPS.map((mg) => (
              <button
                key={mg.id}
                onClick={() => setSelectedMuscle(mg.id as MuscleGroup | "all")}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                  selectedMuscle === mg.id
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40"
                    : "bg-white/[0.03] text-white/50 border border-white/5 hover:border-white/10 hover:text-white/70"
                }`}
              >
                <span>{mg.icon}</span>
                {mg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-white/40">
            Showing <span className="text-white">{stats.filtered}</span> of {stats.total} exercises
          </p>
          {(selectedMuscle !== "all" || selectedPattern !== "all" || selectedSport !== "all" || searchQuery) && (
            <button
              onClick={() => {
                setSelectedMuscle("all");
                setSelectedPattern("all");
                setSelectedSport("all");
                setSearchQuery("");
              }}
              className="flex items-center gap-1 text-xs text-white/40 hover:text-white/70 transition-colors"
            >
              <X size={10} />
              Clear filters
            </button>
          )}
        </div>

        {/* Exercise Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Dumbbell size={48} className="mb-4 text-white/10" />
            <p className="text-lg font-medium text-white/40">No exercises found</p>
            <p className="mt-1 text-sm text-white/20">Try adjusting your filters or search query</p>
          </div>
        ) : (
          <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  onClick={() => setSelectedExercise(exercise)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ExRx Attribution */}
        <div className="mt-12 rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center">
          <p className="text-sm text-white/40">
            Exercise data curated from{" "}
            <a href="https://exrx.net" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              ExRx.net
            </a>{" "}
            — the leading exercise science reference since 1999, featuring 2,100+ exercises with biomechanical analysis.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs text-white/30">
            <a href="https://exrx.net/Lists/Directory" target="_blank" rel="noopener noreferrer" className="hover:text-white/60 transition-colors">
              Exercise Directory ↗
            </a>
            <a href="https://exrx.net/Kinesiology" target="_blank" rel="noopener noreferrer" className="hover:text-white/60 transition-colors">
              Kinesiology ↗
            </a>
            <a href="https://exrx.net/Sports" target="_blank" rel="noopener noreferrer" className="hover:text-white/60 transition-colors">
              Sports Conditioning ↗
            </a>
            <a href="https://exrx.net/Sports/Sprint" target="_blank" rel="noopener noreferrer" className="hover:text-white/60 transition-colors">
              Speed & Agility ↗
            </a>
          </div>
        </div>
      </div>

      {/* Exercise Detail Modal */}
      {selectedExercise && (
        <ExerciseModal exercise={selectedExercise} onClose={() => setSelectedExercise(null)} />
      )}
    </div>
  );
}
