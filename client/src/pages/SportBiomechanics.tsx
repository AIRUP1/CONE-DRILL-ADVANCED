import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Activity,
  Zap,
  Target,
  BarChart2,
  BookOpen,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MovementPhase {
  name: string;
  description: string;
  keyJoints: { joint: string; action: string; optimalAngle: string }[];
  primaryMuscles: string[];
  coachingCues: string[];
  commonErrors: string[];
}

interface MuscleFunction {
  muscle: string;
  role: "agonist" | "antagonist" | "stabilizer" | "synergist";
  action: string;
  exrxUrl: string;
}

interface JointMechanic {
  joint: string;
  optimalROM: string;
  limitingFactor: string;
  injuryRisk: string;
  trainingFocus: string;
}

interface SportSection {
  id: string;
  sport: string;
  icon: string;
  tagline: string;
  exrxUrl: string;
  phases: MovementPhase[];
  muscleFunctions: MuscleFunction[];
  jointMechanics: JointMechanic[];
  kinesiologyPrinciples: { title: string; description: string; exrxUrl: string }[];
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const SPORT_SECTIONS: SportSection[] = [
  {
    id: "running",
    sport: "Running & Sprinting",
    icon: "🏃",
    tagline: "Propulsion mechanics, stride optimization, and speed development",
    exrxUrl: "https://exrx.net/Sports/Sprint",
    phases: [
      {
        name: "Propulsion Phase",
        description: "The foot pushes against the ground with maximum force to drive the body forward. This is the power-generating phase where ground reaction forces are highest.",
        keyJoints: [
          { joint: "Ankle", action: "Plantar Flexion", optimalAngle: "Full plantar flexion at toe-off" },
          { joint: "Knee", action: "Extension", optimalAngle: "Near full extension at toe-off" },
          { joint: "Hip", action: "Extension", optimalAngle: "10-15° hyperextension at toe-off" },
        ],
        primaryMuscles: ["Gastrocnemius", "Soleus", "Gluteus Maximus", "Hamstrings"],
        coachingCues: [
          "Push the ground away, not down",
          "Full triple extension at toe-off",
          "Drive through the ball of the foot",
          "Maintain forward body lean",
        ],
        commonErrors: [
          "Heel push-off (reduces power transfer)",
          "Insufficient hip extension",
          "Upright torso during acceleration",
        ],
      },
      {
        name: "Drive Phase",
        description: "The recovery leg is pulled forward with the thigh horizontal. The opposite arm is bent 90° and pulled forward with the hand at shoulder height.",
        keyJoints: [
          { joint: "Hip (recovery leg)", action: "Flexion", optimalAngle: "Thigh parallel to ground" },
          { joint: "Knee (recovery leg)", action: "Flexion", optimalAngle: "90° or greater" },
          { joint: "Ankle (recovery leg)", action: "Dorsiflexion", optimalAngle: "Locked dorsiflexed" },
        ],
        primaryMuscles: ["Hip Flexors (Iliopsoas)", "Rectus Femoris", "Tibialis Anterior"],
        coachingCues: [
          "Drive knee to hip height",
          "Keep ankle dorsiflexed (toes up)",
          "Arm swing 90° at elbow",
          "Hand reaches shoulder height",
        ],
        commonErrors: [
          "Low knee drive (reduces stride length)",
          "Foot not dorsiflexed (increases ground contact time)",
          "Arm crossing midline (wastes energy)",
        ],
      },
      {
        name: "Landing Phase",
        description: "The foot strikes the ground and is quickly pulled under the body. Optimal landing occurs under the center of mass to minimize braking forces.",
        keyJoints: [
          { joint: "Ankle", action: "Dorsiflexion → Plantar Flexion", optimalAngle: "Neutral at initial contact" },
          { joint: "Knee", action: "Slight Flexion", optimalAngle: "15-20° at contact" },
          { joint: "Hip", action: "Flexion", optimalAngle: "Contact under center of mass" },
        ],
        primaryMuscles: ["Tibialis Anterior", "Quadriceps (eccentric)", "Hamstrings (eccentric)"],
        coachingCues: [
          "Land under your hips, not in front",
          "Midfoot or forefoot strike",
          "Soft landing (absorb impact)",
          "Quick ground contact",
        ],
        commonErrors: [
          "Heel striking in front of body (braking force)",
          "Overstriding (increases injury risk)",
          "Stiff landing (poor shock absorption)",
        ],
      },
      {
        name: "Recovery Phase",
        description: "The heel of the propelling leg is quickly pulled toward the buttock. The opposite arm moves forward simultaneously. Minimizing ground contact time is critical.",
        keyJoints: [
          { joint: "Knee (propelling leg)", action: "Flexion", optimalAngle: "Heel to buttock" },
          { joint: "Hip (propelling leg)", action: "Flexion (begins)", optimalAngle: "Rapid transition" },
        ],
        primaryMuscles: ["Hamstrings (concentric)", "Hip Flexors", "Gluteus Maximus"],
        coachingCues: [
          "Heel flick toward buttock",
          "Relax the swing leg",
          "Minimize ground contact time",
          "Arm drives recovery",
        ],
        commonErrors: [
          "Slow heel recovery (increases moment of inertia)",
          "Overactive hip flexors (energy waste)",
          "Arm crossing body",
        ],
      },
    ],
    muscleFunctions: [
      { muscle: "Gluteus Maximus", role: "agonist", action: "Hip extension in propulsion phase", exrxUrl: "https://exrx.net/Muscles/GluteusMaximus" },
      { muscle: "Hamstrings", role: "agonist", action: "Hip extension + knee flexion in recovery", exrxUrl: "https://exrx.net/Muscles/Hamstrings" },
      { muscle: "Quadriceps", role: "antagonist", action: "Eccentric knee control at landing", exrxUrl: "https://exrx.net/Muscles/Quadriceps" },
      { muscle: "Gastrocnemius/Soleus", role: "agonist", action: "Ankle plantar flexion at toe-off", exrxUrl: "https://exrx.net/Muscles/Gastrocnemius" },
      { muscle: "Iliopsoas", role: "agonist", action: "Hip flexion in drive phase", exrxUrl: "https://exrx.net/Muscles/Iliopsoas" },
      { muscle: "Tibialis Anterior", role: "stabilizer", action: "Ankle dorsiflexion during swing", exrxUrl: "https://exrx.net/Muscles/TibialisAnterior" },
      { muscle: "Gluteus Medius", role: "stabilizer", action: "Frontal plane hip stability during stance", exrxUrl: "https://exrx.net/Muscles/GluteusMedius" },
      { muscle: "Core (Transverse Abdominis)", role: "stabilizer", action: "Spinal stability and force transfer", exrxUrl: "https://exrx.net/Muscles/TransverseAbdominis" },
    ],
    jointMechanics: [
      { joint: "Hip", optimalROM: "Extension: 10-15° | Flexion: 80-90°", limitingFactor: "Hip flexor tightness limits extension", injuryRisk: "Hamstring strain, hip flexor strain", trainingFocus: "Hip thrust, RDL, hip flexor mobility" },
      { joint: "Knee", optimalROM: "Flexion: 90-120° during swing", limitingFactor: "Quad/hamstring strength ratio", injuryRisk: "ACL, patellar tendinopathy", trainingFocus: "Nordic curl, single-leg squat, VMO activation" },
      { joint: "Ankle", optimalROM: "Dorsiflexion: 15-20° | Plantar flexion: 40-50°", limitingFactor: "Gastrocnemius/soleus tightness", injuryRisk: "Achilles tendinopathy, ankle sprain", trainingFocus: "Calf raises, ankle mobility drills" },
    ],
    kinesiologyPrinciples: [
      { title: "Lever System", description: "The lower limb acts as a Class 3 lever during swing phase. Shorter moment arm (bent knee) reduces rotational inertia and speeds up recovery.", exrxUrl: "https://exrx.net/Kinesiology/Levers" },
      { title: "Torque & Ground Reaction Force", description: "Optimal forward lean creates a torque that accelerates the body. Ground reaction force vector should align with the body's center of mass for maximum propulsion.", exrxUrl: "https://exrx.net/Kinesiology/Torque" },
      { title: "Stretch-Shortening Cycle", description: "The Achilles tendon stores elastic energy during landing and releases it at toe-off. Well-trained tendons can return 90%+ of stored energy, reducing metabolic cost.", exrxUrl: "https://exrx.net/Sports/Sprint" },
      { title: "Stride Rate vs Stride Length", description: "Elite sprinters achieve speed through both stride rate (4.5-5 strides/sec) and stride length (2.2-2.5m). Training should address both components.", exrxUrl: "https://exrx.net/Sports/Sprint" },
    ],
  },
  {
    id: "catching",
    sport: "Catching & Throwing",
    icon: "🏈",
    tagline: "Upper extremity mechanics, shoulder stability, and hand-eye coordination",
    exrxUrl: "https://exrx.net/Kinesiology",
    phases: [
      {
        name: "Preparation Phase",
        description: "The athlete positions the body to intercept the ball. Eyes track the ball, body rotates to face the trajectory, and hands are positioned in the catch zone.",
        keyJoints: [
          { joint: "Shoulder", action: "Abduction + External Rotation", optimalAngle: "90° abduction, 90° external rotation" },
          { joint: "Elbow", action: "Flexion", optimalAngle: "90-120° flexion" },
          { joint: "Wrist", action: "Extension", optimalAngle: "Neutral to slight extension" },
        ],
        primaryMuscles: ["Posterior Deltoid", "Infraspinatus", "Teres Minor", "Biceps Brachii"],
        coachingCues: [
          "Eyes on the ball throughout",
          "Hands form a triangle (thumbs together for high balls)",
          "Soft hands — give with the catch",
          "Position body behind the ball",
        ],
        commonErrors: [
          "Looking away before catch",
          "Stiff arms (no give)",
          "Catching with body instead of hands",
        ],
      },
      {
        name: "Contact Phase",
        description: "The ball contacts the hands. Fingers spread to maximize contact surface. The catch is secured by closing the fingers and flexing the wrists.",
        keyJoints: [
          { joint: "Fingers", action: "Flexion (grip)", optimalAngle: "Full grip closure" },
          { joint: "Wrist", action: "Flexion", optimalAngle: "Slight flexion to absorb impact" },
          { joint: "Elbow", action: "Flexion (increases)", optimalAngle: "Absorbs impact force" },
        ],
        primaryMuscles: ["Finger Flexors", "Wrist Flexors", "Biceps Brachii"],
        coachingCues: [
          "Spread fingers wide",
          "Catch with fingertips, not palms",
          "Pull ball into body",
          "Secure before running",
        ],
        commonErrors: [
          "Catching with palms (reduces control)",
          "Fingers too close together",
          "Not securing before moving",
        ],
      },
      {
        name: "Deceleration Phase",
        description: "The arms decelerate the ball and absorb its momentum. Eccentric muscle contractions in the shoulder and elbow are critical to prevent injury.",
        keyJoints: [
          { joint: "Shoulder", action: "Horizontal Adduction (eccentric)", optimalAngle: "Controlled deceleration" },
          { joint: "Elbow", action: "Extension (eccentric)", optimalAngle: "Controlled extension" },
        ],
        primaryMuscles: ["Posterior Deltoid (eccentric)", "Rotator Cuff", "Biceps Brachii (eccentric)"],
        coachingCues: [
          "Absorb the ball into the body",
          "Don't fight the ball — redirect it",
          "Tuck ball away quickly",
        ],
        commonErrors: [
          "Rigid arms (injury risk)",
          "Not absorbing impact",
        ],
      },
    ],
    muscleFunctions: [
      { muscle: "Rotator Cuff (SITS)", role: "stabilizer", action: "Glenohumeral joint stability throughout catch", exrxUrl: "https://exrx.net/Muscles/RotatorCuff" },
      { muscle: "Posterior Deltoid", role: "agonist", action: "Shoulder horizontal abduction in preparation", exrxUrl: "https://exrx.net/Muscles/PosteriorDeltoid" },
      { muscle: "Pectoralis Major", role: "antagonist", action: "Horizontal adduction during deceleration", exrxUrl: "https://exrx.net/Muscles/PectoralisMajor" },
      { muscle: "Biceps Brachii", role: "agonist", action: "Elbow flexion and forearm supination", exrxUrl: "https://exrx.net/Muscles/BicepsBrachii" },
      { muscle: "Wrist Flexors", role: "agonist", action: "Grip and wrist control during catch", exrxUrl: "https://exrx.net/Muscles/WristFlexors" },
      { muscle: "Serratus Anterior", role: "stabilizer", action: "Scapular protraction and upward rotation", exrxUrl: "https://exrx.net/Muscles/SerratusAnterior" },
      { muscle: "Trapezius (Lower)", role: "stabilizer", action: "Scapular depression and retraction", exrxUrl: "https://exrx.net/Muscles/Trapezius" },
    ],
    jointMechanics: [
      { joint: "Glenohumeral (Shoulder)", optimalROM: "Abduction: 0-180° | External Rotation: 90°", limitingFactor: "Rotator cuff weakness, capsule tightness", injuryRisk: "Shoulder impingement, rotator cuff tear", trainingFocus: "Face pull, external rotation, scapular stability" },
      { joint: "Elbow", optimalROM: "Flexion: 0-145° | Supination: 90°", limitingFactor: "Bicep/tricep strength balance", injuryRisk: "Medial epicondylitis, UCL sprain", trainingFocus: "Bicep curl, reverse curl, wrist strengthening" },
      { joint: "Wrist", optimalROM: "Flexion: 80° | Extension: 70°", limitingFactor: "Forearm flexor/extensor balance", injuryRisk: "Wrist sprain, TFCC injury", trainingFocus: "Wrist curls, farmer's carry, grip training" },
    ],
    kinesiologyPrinciples: [
      { title: "Angle of Pull", description: "The rotator cuff muscles pull at varying angles depending on arm position. Supraspinatus initiates abduction (0-15°), then deltoid takes over. Optimal force production occurs at 90° abduction.", exrxUrl: "https://exrx.net/Kinesiology/AnglePull" },
      { title: "Scapulohumeral Rhythm", description: "For every 3° of shoulder abduction, 2° occurs at glenohumeral joint and 1° at scapulothoracic joint. Disruption causes impingement.", exrxUrl: "https://exrx.net/Kinesiology/Alignment" },
      { title: "Force Couple", description: "Rotator cuff muscles (subscapularis, infraspinatus, teres minor) create a force couple that centers the humeral head during deltoid activation.", exrxUrl: "https://exrx.net/Kinesiology/Torque" },
    ],
  },
  {
    id: "cone-drills",
    sport: "Cone Drills & Agility",
    icon: "🔺",
    tagline: "Deceleration mechanics, change of direction, and reactive speed",
    exrxUrl: "https://exrx.net/Sports/Sprint",
    phases: [
      {
        name: "Approach / Acceleration",
        description: "The athlete accelerates toward the cone. Forward lean, powerful triple extension, and high knee drive characterize this phase.",
        keyJoints: [
          { joint: "Hip", action: "Extension + Flexion", optimalAngle: "Forward lean 45° during acceleration" },
          { joint: "Knee", action: "Extension", optimalAngle: "Near full extension at toe-off" },
          { joint: "Ankle", action: "Plantar Flexion", optimalAngle: "Full plantar flexion at toe-off" },
        ],
        primaryMuscles: ["Gluteus Maximus", "Quadriceps", "Gastrocnemius"],
        coachingCues: [
          "Low center of gravity",
          "Short, powerful strides",
          "Eyes on the cone",
          "Arms drive the legs",
        ],
        commonErrors: [
          "Upright posture during acceleration",
          "Overstriding",
          "Looking down instead of at cone",
        ],
      },
      {
        name: "Deceleration / Braking",
        description: "The athlete decelerates before the cone. Eccentric quad and hamstring strength is critical. The body lowers its center of mass to prepare for direction change.",
        keyJoints: [
          { joint: "Knee", action: "Flexion (eccentric)", optimalAngle: "60-90° at maximum deceleration" },
          { joint: "Hip", action: "Flexion (eccentric)", optimalAngle: "Body lowers toward cone" },
          { joint: "Ankle", action: "Dorsiflexion", optimalAngle: "Heel contact for braking" },
        ],
        primaryMuscles: ["Quadriceps (eccentric)", "Hamstrings (eccentric)", "Gluteus Maximus"],
        coachingCues: [
          "Lower center of mass early",
          "Penultimate step is key",
          "Lean back slightly to brake",
          "Stay on balls of feet",
        ],
        commonErrors: [
          "Braking too late (overrunning cone)",
          "Upright posture (poor leverage)",
          "Knee valgus under load",
        ],
      },
      {
        name: "Direction Change",
        description: "The athlete pivots and redirects momentum. The outside foot plants wide, the inside hip drops, and the new direction is initiated by explosive hip extension.",
        keyJoints: [
          { joint: "Hip (pivot leg)", action: "External Rotation + Abduction", optimalAngle: "Foot planted 45-90° to direction" },
          { joint: "Knee (pivot leg)", action: "Flexion → Extension", optimalAngle: "90° at plant, full extension at push-off" },
          { joint: "Ankle (pivot leg)", action: "Dorsiflexion → Plantar Flexion", optimalAngle: "Heel down at plant, toe-off at push" },
        ],
        primaryMuscles: ["Gluteus Medius", "Gluteus Maximus", "Quadriceps", "Hip Abductors"],
        coachingCues: [
          "Plant foot outside shoulder width",
          "Drop hip toward inside",
          "Explosive push-off with outside leg",
          "Eyes up, not at feet",
        ],
        commonErrors: [
          "Narrow foot plant (poor leverage)",
          "Knee valgus at plant (ACL risk)",
          "Slow hip drop",
          "Looking at feet",
        ],
      },
      {
        name: "Re-acceleration",
        description: "After the direction change, the athlete re-accelerates in the new direction. The first 3-5 steps are critical for regaining top speed.",
        keyJoints: [
          { joint: "Hip", action: "Extension (explosive)", optimalAngle: "Forward lean re-established" },
          { joint: "Knee", action: "Extension", optimalAngle: "Powerful triple extension" },
        ],
        primaryMuscles: ["Gluteus Maximus", "Hamstrings", "Quadriceps"],
        coachingCues: [
          "Immediate forward lean",
          "Short, powerful first steps",
          "Arm drive matches leg drive",
          "Eyes on next target",
        ],
        commonErrors: [
          "Upright posture after turn",
          "Long first steps (slow acceleration)",
        ],
      },
    ],
    muscleFunctions: [
      { muscle: "Gluteus Medius", role: "stabilizer", action: "Frontal plane hip stability during single-leg stance", exrxUrl: "https://exrx.net/Muscles/GluteusMedius" },
      { muscle: "Quadriceps", role: "agonist", action: "Eccentric deceleration + concentric re-acceleration", exrxUrl: "https://exrx.net/Muscles/Quadriceps" },
      { muscle: "Hamstrings", role: "agonist", action: "Eccentric deceleration and hip extension", exrxUrl: "https://exrx.net/Muscles/Hamstrings" },
      { muscle: "Gluteus Maximus", role: "agonist", action: "Hip extension power for acceleration", exrxUrl: "https://exrx.net/Muscles/GluteusMaximus" },
      { muscle: "Obliques", role: "stabilizer", action: "Anti-rotation during direction changes", exrxUrl: "https://exrx.net/Muscles/Obliques" },
      { muscle: "Peroneals", role: "stabilizer", action: "Ankle stability during lateral movements", exrxUrl: "https://exrx.net/Muscles/Peroneals" },
      { muscle: "Hip Adductors", role: "stabilizer", action: "Medial knee stability during plant", exrxUrl: "https://exrx.net/Muscles/HipAdductors" },
    ],
    jointMechanics: [
      { joint: "Knee", optimalROM: "Flexion: 60-90° at deceleration | Full extension at push-off", limitingFactor: "Quad/hamstring strength, hip abductor weakness", injuryRisk: "ACL tear (knee valgus at plant), patellar tendinopathy", trainingFocus: "Single-leg squat, lateral band walk, Nordic curl" },
      { joint: "Hip", optimalROM: "Abduction: 30-45° at plant | Extension: full at push-off", limitingFactor: "Hip abductor weakness, limited hip mobility", injuryRisk: "Groin strain, hip labral tear", trainingFocus: "Hip thrust, lateral bound, clamshell" },
      { joint: "Ankle", optimalROM: "Dorsiflexion: 15-20° at plant | Plantar flexion: full at push-off", limitingFactor: "Gastrocnemius tightness, ankle instability", injuryRisk: "Ankle sprain (lateral), Achilles tendinopathy", trainingFocus: "Ankle mobility, single-leg calf raise, lateral hop" },
    ],
    kinesiologyPrinciples: [
      { title: "Center of Mass & Stability", description: "Lowering the center of mass increases stability and improves deceleration efficiency. Athletes with lower COG can decelerate faster and change direction more explosively.", exrxUrl: "https://exrx.net/Kinesiology/COG" },
      { title: "Penultimate Step Mechanics", description: "The second-to-last step before direction change is the most important. A longer penultimate step lowers the COG and positions the body for an explosive push-off.", exrxUrl: "https://exrx.net/Sports/Sprint" },
      { title: "Reactive Strength Index (RSI)", description: "RSI = Jump height / Ground contact time. Elite agility athletes have RSI > 2.5. Training with depth jumps and lateral bounds improves RSI.", exrxUrl: "https://exrx.net/Sports/FitnessComponents" },
      { title: "Alignment & Knee Tracking", description: "Knee must track over the second toe during all landing and direction-change movements. Knee valgus (inward collapse) is the primary mechanism of ACL injury.", exrxUrl: "https://exrx.net/Kinesiology/Alignment" },
    ],
  },
  {
    id: "strength",
    sport: "Strength Training",
    icon: "🏋️",
    tagline: "Fundamental movement patterns, force production, and structural balance",
    exrxUrl: "https://exrx.net/Kinesiology",
    phases: [
      {
        name: "Squat Pattern",
        description: "The squat is the foundational lower body movement. Hip, knee, and ankle flexion simultaneously with a neutral spine. See ExRx Squat Analysis for detailed breakdown.",
        keyJoints: [
          { joint: "Hip", action: "Flexion → Extension", optimalAngle: "Below parallel (femur below horizontal)" },
          { joint: "Knee", action: "Flexion → Extension", optimalAngle: "Tracks over 2nd toe, 90-120° at bottom" },
          { joint: "Ankle", action: "Dorsiflexion", optimalAngle: "15-20° dorsiflexion required" },
        ],
        primaryMuscles: ["Quadriceps", "Gluteus Maximus", "Hamstrings", "Erector Spinae"],
        coachingCues: [
          "Knees track over toes",
          "Chest up, neutral spine",
          "Break parallel",
          "Drive through mid-foot",
        ],
        commonErrors: [
          "Knee valgus (inward collapse)",
          "Butt wink (lumbar flexion at bottom)",
          "Forward lean (ankle mobility issue)",
          "Shallow depth",
        ],
      },
      {
        name: "Hip Hinge Pattern",
        description: "The hip hinge is the foundation of deadlift, RDL, and kettlebell swing. The spine remains neutral while the hips move backward, loading the posterior chain.",
        keyJoints: [
          { joint: "Hip", action: "Flexion → Extension", optimalAngle: "Hinge to 45-90° hip flexion" },
          { joint: "Knee", action: "Slight Flexion", optimalAngle: "Soft bend (15-20°)" },
          { joint: "Spine", action: "Neutral (no flexion)", optimalAngle: "Natural lumbar curve maintained" },
        ],
        primaryMuscles: ["Gluteus Maximus", "Hamstrings", "Erector Spinae"],
        coachingCues: [
          "Push hips back, not down",
          "Neutral spine throughout",
          "Feel hamstring stretch",
          "Drive hips forward at top",
        ],
        commonErrors: [
          "Squatting instead of hinging",
          "Rounding lower back",
          "Hyperextending at top",
        ],
      },
      {
        name: "Push Pattern (Horizontal)",
        description: "Horizontal pressing (bench press, push-up) trains the pectorals, anterior deltoid, and triceps. See ExRx Bench Press Analysis for detailed biomechanics.",
        keyJoints: [
          { joint: "Shoulder", action: "Horizontal Adduction", optimalAngle: "Elbows 45-75° from torso" },
          { joint: "Elbow", action: "Extension", optimalAngle: "Full extension at top" },
          { joint: "Scapula", action: "Retraction → Protraction", optimalAngle: "Retracted at bottom, protracted at top" },
        ],
        primaryMuscles: ["Pectoralis Major", "Anterior Deltoid", "Triceps Brachii"],
        coachingCues: [
          "5-point contact (feet, glutes, upper back, head)",
          "Bar path to lower chest",
          "Elbows 45-75° (not flared)",
          "Leg drive transfers force",
        ],
        commonErrors: [
          "Elbows flared 90° (shoulder impingement risk)",
          "Bar bouncing off chest",
          "Losing arch under load",
        ],
      },
      {
        name: "Pull Pattern (Vertical)",
        description: "Vertical pulling (pull-up, lat pulldown) trains the latissimus dorsi, biceps, and scapular retractors. Critical for shoulder health and posture.",
        keyJoints: [
          { joint: "Shoulder", action: "Adduction + Extension", optimalAngle: "Full ROM from dead hang to chin over bar" },
          { joint: "Elbow", action: "Flexion", optimalAngle: "Full flexion at top" },
          { joint: "Scapula", action: "Depression + Retraction", optimalAngle: "Scapulae retract before elbow bends" },
        ],
        primaryMuscles: ["Latissimus Dorsi", "Teres Major", "Biceps Brachii", "Rhomboids"],
        coachingCues: [
          "Initiate with scapular depression",
          "Elbows point down at top",
          "Full dead hang at bottom",
          "Chest to bar",
        ],
        commonErrors: [
          "Shrugging shoulders up",
          "Not reaching full extension",
          "Kipping (momentum)",
        ],
      },
    ],
    muscleFunctions: [
      { muscle: "Erector Spinae", role: "stabilizer", action: "Spinal extension and neutral spine maintenance", exrxUrl: "https://exrx.net/Muscles/ErectorSpinae" },
      { muscle: "Transverse Abdominis", role: "stabilizer", action: "Intra-abdominal pressure and spinal stability", exrxUrl: "https://exrx.net/Muscles/TransverseAbdominis" },
      { muscle: "Quadriceps", role: "agonist", action: "Knee extension in squat and leg press", exrxUrl: "https://exrx.net/Muscles/Quadriceps" },
      { muscle: "Gluteus Maximus", role: "agonist", action: "Hip extension in squat, deadlift, hip thrust", exrxUrl: "https://exrx.net/Muscles/GluteusMaximus" },
      { muscle: "Latissimus Dorsi", role: "agonist", action: "Shoulder adduction and extension in pulling", exrxUrl: "https://exrx.net/Muscles/LatissimusDorsi" },
      { muscle: "Pectoralis Major", role: "agonist", action: "Shoulder horizontal adduction in pressing", exrxUrl: "https://exrx.net/Muscles/PectoralisMajor" },
    ],
    jointMechanics: [
      { joint: "Lumbar Spine", optimalROM: "Neutral curve maintained throughout", limitingFactor: "Core weakness, hamstring tightness", injuryRisk: "Disc herniation, lumbar strain", trainingFocus: "Plank, deadbug, McGill Big 3" },
      { joint: "Thoracic Spine", optimalROM: "Extension: 25-35° | Rotation: 35-40°", limitingFactor: "Thoracic kyphosis, pec tightness", injuryRisk: "Shoulder impingement, neck pain", trainingFocus: "Thoracic extension mobility, face pull" },
      { joint: "Scapulothoracic", optimalROM: "Full protraction/retraction and upward rotation", limitingFactor: "Serratus anterior weakness", injuryRisk: "Shoulder impingement, rotator cuff", trainingFocus: "Push-up plus, serratus wall slides" },
    ],
    kinesiologyPrinciples: [
      { title: "Lever Mechanics", description: "The body uses Class 1, 2, and 3 levers. Most muscle actions are Class 3 levers (force between fulcrum and load), which sacrifices mechanical advantage for speed and ROM.", exrxUrl: "https://exrx.net/Kinesiology/Levers" },
      { title: "Torque Production", description: "Torque = Force × Moment Arm. Longer moment arms require more muscle force. Understanding torque helps explain why certain exercises are harder at specific joint angles.", exrxUrl: "https://exrx.net/Kinesiology/Torque" },
      { title: "Squat Analysis", description: "ExRx's comprehensive squat analysis covers stance width, depth, bar position, and individual anatomy effects. Hip anatomy (acetabular depth, femoral anteversion) determines optimal squat stance.", exrxUrl: "https://exrx.net/Kinesiology/Squats" },
      { title: "Deadlift Form", description: "Bar path, back angle, and hip/knee extension timing all affect force production and injury risk. Conventional vs sumo deadlift differences are primarily determined by hip anatomy.", exrxUrl: "https://exrx.net/Kinesiology/DeadliftForm" },
    ],
  },
];

// ─── Sub-components ────────────────────────────────────────────────────────────

const ROLE_COLORS = {
  agonist: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
  antagonist: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  stabilizer: "text-green-400 bg-green-400/10 border-green-400/20",
  synergist: "text-purple-400 bg-purple-400/10 border-purple-400/20",
};

function PhaseAccordion({ phase, index }: { phase: MovementPhase; index: number }) {
  const [open, setOpen] = useState(index === 0);

  return (
    <div className="rounded-xl border border-white/5 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-500/10 font-['Bebas_Neue'] text-sm text-cyan-400">
            {index + 1}
          </span>
          <span className="font-['Bebas_Neue'] text-lg tracking-wide text-white">{phase.name}</span>
        </div>
        {open ? <ChevronUp size={14} className="text-white/40" /> : <ChevronDown size={14} className="text-white/40" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-white/5 p-4">
              <p className="text-sm leading-relaxed text-white/70">{phase.description}</p>

              {/* Joint Actions */}
              <div>
                <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Key Joint Actions</h5>
                <div className="space-y-2">
                  {phase.keyJoints.map((kj) => (
                    <div key={kj.joint} className="flex items-start gap-3 rounded-lg bg-white/[0.02] p-2">
                      <span className="shrink-0 rounded bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-400">{kj.joint}</span>
                      <div className="min-w-0">
                        <p className="text-xs text-white/70">{kj.action}</p>
                        <p className="text-[10px] text-white/40">{kj.optimalAngle}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Primary Muscles */}
              <div>
                <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Primary Muscles</h5>
                <div className="flex flex-wrap gap-1.5">
                  {phase.primaryMuscles.map((m) => (
                    <span key={m} className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-white/60">{m}</span>
                  ))}
                </div>
              </div>

              {/* Cues & Errors */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h5 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-green-400">
                    <CheckCircle size={10} /> Coaching Cues
                  </h5>
                  <ul className="space-y-1">
                    {phase.coachingCues.map((cue) => (
                      <li key={cue} className="flex items-start gap-1.5 text-xs text-white/60">
                        <ArrowRight size={10} className="mt-0.5 shrink-0 text-green-400" />
                        {cue}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-400">
                    <AlertTriangle size={10} /> Common Errors
                  </h5>
                  <ul className="space-y-1">
                    {phase.commonErrors.map((err) => (
                      <li key={err} className="flex items-start gap-1.5 text-xs text-white/60">
                        <span className="mt-0.5 shrink-0 text-red-400">×</span>
                        {err}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function SportBiomechanics() {
  const [activeSport, setActiveSport] = useState("running");
  const section = SPORT_SECTIONS.find((s) => s.id === activeSport)!;

  return (
    <div className="min-h-screen bg-[#020510] text-white">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-[#0a0f1e] to-[#020510] px-6 py-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.08),transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-4 flex items-center gap-3">
            <Link href="/" className="text-xs text-white/40 hover:text-white/70 transition-colors">Home</Link>
            <span className="text-white/20">/</span>
            <span className="text-xs text-purple-400">Sport Biomechanics</span>
          </div>
          <h1 className="font-['Bebas_Neue'] text-5xl tracking-wider text-white md:text-6xl">
            Sport Biomechanics Hub
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/60">
            Evidence-based biomechanical analysis for athletic performance — movement phases, joint mechanics, muscle function tables, and kinesiology principles sourced from{" "}
            <a href="https://exrx.net/Kinesiology" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300 transition-colors">
              ExRx.net Kinesiology
            </a>.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Sport Selector */}
        <div className="mb-8 flex gap-3 overflow-x-auto pb-2">
          {SPORT_SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSport(s.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                activeSport === s.id
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                  : "bg-white/[0.03] text-white/50 border border-white/5 hover:border-white/10 hover:text-white/70"
              }`}
            >
              <span>{s.icon}</span>
              {s.sport}
            </button>
          ))}
        </div>

        {/* Section Header */}
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-['Bebas_Neue'] text-4xl tracking-wide text-white">{section.sport}</h2>
            <p className="mt-1 text-sm text-white/50">{section.tagline}</p>
          </div>
          <a
            href={section.exrxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs text-purple-400 transition-all hover:bg-purple-500/20"
          >
            <BookOpen size={12} />
            ExRx Reference
            <ExternalLink size={10} />
          </a>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left: Movement Phases */}
          <div className="lg:col-span-2 space-y-6">
            {/* Movement Phases */}
            <div>
              <h3 className="mb-4 flex items-center gap-2 font-['Bebas_Neue'] text-2xl tracking-wide text-white">
                <Activity size={18} className="text-purple-400" />
                Movement Phases
              </h3>
              <div className="space-y-3">
                {section.phases.map((phase, i) => (
                  <PhaseAccordion key={phase.name} phase={phase} index={i} />
                ))}
              </div>
            </div>

            {/* Kinesiology Principles */}
            <div>
              <h3 className="mb-4 flex items-center gap-2 font-['Bebas_Neue'] text-2xl tracking-wide text-white">
                <BookOpen size={18} className="text-cyan-400" />
                Kinesiology Principles
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {section.kinesiologyPrinciples.map((kp) => (
                  <div key={kp.title} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <h4 className="mb-2 font-['Bebas_Neue'] text-lg tracking-wide text-cyan-300">{kp.title}</h4>
                    <p className="mb-3 text-xs leading-relaxed text-white/60">{kp.description}</p>
                    <a
                      href={kp.exrxUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[10px] text-cyan-400/60 hover:text-cyan-400 transition-colors"
                    >
                      <ExternalLink size={9} />
                      ExRx Reference
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Muscle Function + Joint Mechanics */}
          <div className="space-y-6">
            {/* Muscle Function Table */}
            <div>
              <h3 className="mb-4 flex items-center gap-2 font-['Bebas_Neue'] text-2xl tracking-wide text-white">
                <Zap size={18} className="text-yellow-400" />
                Muscle Functions
              </h3>
              <div className="space-y-2">
                {section.muscleFunctions.map((mf) => (
                  <div key={mf.muscle} className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <a
                        href={mf.exrxUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-white/80 hover:text-cyan-300 transition-colors"
                      >
                        {mf.muscle} ↗
                      </a>
                      <span className={`rounded-full border px-2 py-0.5 text-[9px] font-medium ${ROLE_COLORS[mf.role]}`}>
                        {mf.role}
                      </span>
                    </div>
                    <p className="text-[10px] text-white/40">{mf.action}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Joint Mechanics */}
            <div>
              <h3 className="mb-4 flex items-center gap-2 font-['Bebas_Neue'] text-2xl tracking-wide text-white">
                <Target size={18} className="text-orange-400" />
                Joint Mechanics
              </h3>
              <div className="space-y-3">
                {section.jointMechanics.map((jm) => (
                  <div key={jm.joint} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <h4 className="mb-2 font-['Bebas_Neue'] text-lg tracking-wide text-orange-300">{jm.joint}</h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex gap-2">
                        <span className="w-20 shrink-0 text-white/30">Optimal ROM</span>
                        <span className="text-white/60">{jm.optimalROM}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="w-20 shrink-0 text-white/30">Limiter</span>
                        <span className="text-white/60">{jm.limitingFactor}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="w-20 shrink-0 text-red-400/60">Injury Risk</span>
                        <span className="text-red-300/70">{jm.injuryRisk}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="w-20 shrink-0 text-green-400/60">Training</span>
                        <span className="text-green-300/70">{jm.trainingFocus}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/40">ExRx Quick Links</h4>
              <div className="space-y-2">
                {[
                  { label: "Exercise Directory", url: "https://exrx.net/Lists/Directory" },
                  { label: "Kinesiology Hub", url: "https://exrx.net/Kinesiology" },
                  { label: "Squat Analysis", url: "https://exrx.net/Kinesiology/Squats" },
                  { label: "Deadlift Form", url: "https://exrx.net/Kinesiology/DeadliftForm" },
                  { label: "Speed & Agility", url: "https://exrx.net/Sports/Sprint" },
                  { label: "Sports Conditioning", url: "https://exrx.net/Sports" },
                  { label: "Muscle Directory", url: "https://exrx.net/Lists/Muscle" },
                  { label: "Articulations", url: "https://exrx.net/Lists/Articulations" },
                ].map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between text-xs text-white/40 hover:text-white/70 transition-colors"
                  >
                    {link.label}
                    <ExternalLink size={9} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <Link href="/exrx">
            <div className="group cursor-pointer rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-6 transition-all hover:border-cyan-500/40 hover:bg-cyan-500/10">
              <div className="mb-2 font-['Bebas_Neue'] text-2xl tracking-wide text-cyan-300 group-hover:text-cyan-200 transition-colors">
                Exercise Database →
              </div>
              <p className="text-sm text-white/50">Browse 100+ exercises with biomechanical breakdowns, muscle function data, and ExRx references.</p>
            </div>
          </Link>
          <Link href="/analyze">
            <div className="group cursor-pointer rounded-xl border border-purple-500/20 bg-purple-500/5 p-6 transition-all hover:border-purple-500/40 hover:bg-purple-500/10">
              <div className="mb-2 font-['Bebas_Neue'] text-2xl tracking-wide text-purple-300 group-hover:text-purple-200 transition-colors">
                Analyze Your Movement →
              </div>
              <p className="text-sm text-white/50">Upload a video to receive AI-powered biomechanical analysis with YOLO11 Pose + MediaPipe.</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
