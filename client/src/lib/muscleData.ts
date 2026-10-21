/**
 * muscleData.ts
 * Comprehensive muscle group data extracted from the anatomy diagram.
 * Each group includes: exercises from diagram, sport-specific movements,
 * cone drill linkages, movement phase breakdown, and 3D model positioning.
 */

export type MovementPhase = "acceleration" | "cut" | "deceleration" | "plant" | "push-off" | "stabilization";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type BodyRegion = "upper" | "core" | "lower" | "full";
export type BodySide = "front" | "back" | "both";

export interface SportMovement {
  sport: string;
  movement: string;
  description: string;
  phase: MovementPhase[];
}

export interface ConeDrillLinkage {
  drillName: string;
  activationLevel: "primary" | "secondary" | "stabilizer";
  phase: MovementPhase;
  coachingCue: string;
}

export interface MuscleExercise {
  name: string;
  equipment: string;
  sets?: string;
  reps?: string;
  notes?: string;
}

export interface MuscleGroup {
  id: string;
  name: string;
  shortName: string;
  region: BodyRegion;
  side: BodySide;
  riskLevel: RiskLevel;
  color: string;           // hex color for 3D highlight
  glowColor: string;       // hex color for glow effect
  // 3D model hotspot position (normalized -1 to 1 in model space)
  position3D: { x: number; y: number; z: number };
  // Label anchor offset from hotspot
  labelOffset: { x: number; y: number };
  exercises: MuscleExercise[];
  sportMovements: SportMovement[];
  coneDrillLinkages: ConeDrillLinkage[];
  injuryRisks: string[];
  preventionTips: string[];
  myofascialNotes: string;
}

export const MUSCLE_GROUPS: MuscleGroup[] = [
  // ─── TRAPS ───────────────────────────────────────────────────────────────
  {
    id: "traps",
    name: "Trapezius",
    shortName: "TRAPS",
    region: "upper",
    side: "back",
    riskLevel: "medium",
    color: "#e74c3c",
    glowColor: "#ff6b6b",
    position3D: { x: 0, y: 1.55, z: -0.15 },
    labelOffset: { x: -1.2, y: 0.3 },
    exercises: [
      { name: "Dumbbell Shrug", equipment: "Dumbbells", sets: "4", reps: "12-15" },
      { name: "Barbell Upright Row", equipment: "Barbell", sets: "3", reps: "10-12" },
      { name: "Angled Cable Shrug", equipment: "Cable Machine", sets: "3", reps: "12-15" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Blocking stance neck resistance", description: "Traps stabilize the neck and shoulders during contact blocking", phase: ["stabilization", "acceleration"] },
      { sport: "Basketball", movement: "Box-out positioning", description: "Upper traps elevate shoulders for rebounding position", phase: ["stabilization"] },
      { sport: "Soccer", movement: "Aerial heading", description: "Traps stabilize neck during jumping headers", phase: ["stabilization", "cut"] },
      { sport: "Hockey", movement: "Stick-check resistance", description: "Traps resist shoulder displacement during physical play", phase: ["stabilization"] },
      { sport: "Wrestling", movement: "Clinch and takedown", description: "Upper traps critical for neck bridging and grappling", phase: ["stabilization", "push-off"] },
    ],
    coneDrillLinkages: [
      { drillName: "T-Drill", activationLevel: "secondary", phase: "cut", coachingCue: "Keep shoulders square, traps engaged to maintain upright posture through lateral cuts" },
      { drillName: "5-10-5 Shuttle", activationLevel: "stabilizer", phase: "deceleration", coachingCue: "Traps stabilize the shoulder girdle during explosive direction changes" },
      { drillName: "L-Drill", activationLevel: "stabilizer", phase: "cut", coachingCue: "Upper traps prevent shoulder drop during tight cone turns" },
    ],
    injuryRisks: ["Trap strain from heavy shrugging", "Neck-trap junction overuse", "Postural imbalance from tight upper traps"],
    preventionTips: ["Stretch upper traps daily", "Balance with lower trap exercises", "Avoid excessive shrugging under fatigue"],
    myofascialNotes: "The trapezius myofascial chain connects to the thoracolumbar fascia, linking upper body rotation to lower body power transfer during cutting movements.",
  },

  // ─── NECK ─────────────────────────────────────────────────────────────────
  {
    id: "neck",
    name: "Neck Flexors / Extensors",
    shortName: "NECK",
    region: "upper",
    side: "both",
    riskLevel: "high",
    color: "#c0392b",
    glowColor: "#e74c3c",
    position3D: { x: 0, y: 1.75, z: 0 },
    labelOffset: { x: 1.2, y: 0.4 },
    exercises: [
      { name: "Neck Flexion & Extension", equipment: "Bodyweight / Resistance Band", sets: "3", reps: "15-20", notes: "Slow controlled tempo" },
      { name: "Standing Neck Rotation", equipment: "Bodyweight / Resistance Band", sets: "3", reps: "10 each side", notes: "Full range of motion" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Tackle absorption", description: "Neck muscles critical for concussion prevention during contact", phase: ["stabilization", "deceleration"] },
      { sport: "Basketball", movement: "Court vision scanning", description: "Neck rotation for peripheral awareness during dribbling", phase: ["acceleration", "cut"] },
      { sport: "Soccer", movement: "Heading technique", description: "Neck flexors generate power in aerial headers", phase: ["push-off", "cut"] },
      { sport: "Wrestling", movement: "Neck bridge", description: "Neck extensors prevent pin during ground work", phase: ["stabilization"] },
    ],
    coneDrillLinkages: [
      { drillName: "Pro Agility", activationLevel: "stabilizer", phase: "cut", coachingCue: "Keep chin tucked, neck neutral — avoid whipping head during direction changes" },
      { drillName: "T-Drill", activationLevel: "stabilizer", phase: "acceleration", coachingCue: "Eyes up, neck stable — scan cones with eyes not head rotation" },
    ],
    injuryRisks: ["Cervical strain", "Whiplash from sudden direction changes", "Nerve impingement from poor posture"],
    preventionTips: ["Neck strengthening 3x/week", "Avoid forward head posture", "Include cervical stability exercises"],
    myofascialNotes: "The deep cervical flexors are part of the anterior myofascial chain. Weakness here directly increases concussion risk in contact sports.",
  },

  // ─── MID DELT ─────────────────────────────────────────────────────────────
  {
    id: "mid_delt",
    name: "Medial Deltoid",
    shortName: "MID DELT",
    region: "upper",
    side: "both",
    riskLevel: "medium",
    color: "#9b59b6",
    glowColor: "#bb8fce",
    position3D: { x: -0.55, y: 1.5, z: 0 },
    labelOffset: { x: -1.4, y: 0.2 },
    exercises: [
      { name: "Barbell Overhead Press", equipment: "Barbell", sets: "4", reps: "8-10" },
      { name: "Dumbbell Overhead Press", equipment: "Dumbbells", sets: "3", reps: "10-12" },
      { name: "Lateral Dumbbell Raise", equipment: "Dumbbells", sets: "4", reps: "12-15" },
      { name: "Shoulder Press Machine", equipment: "Machine", sets: "3", reps: "12-15" },
    ],
    sportMovements: [
      { sport: "Basketball", movement: "Jump shot arm extension", description: "Mid delt abducts arm during shooting motion", phase: ["push-off", "acceleration"] },
      { sport: "Football", movement: "Stiff-arm technique", description: "Lateral delt drives arm outward to shed tacklers", phase: ["push-off", "acceleration"] },
      { sport: "Tennis", movement: "Serve and groundstroke", description: "Deltoid powers shoulder abduction in overhead serves", phase: ["acceleration", "push-off"] },
      { sport: "Volleyball", movement: "Spike approach", description: "Deltoid elevates arm for maximum spike height", phase: ["push-off"] },
    ],
    coneDrillLinkages: [
      { drillName: "Box Drill", activationLevel: "secondary", phase: "cut", coachingCue: "Drive arms laterally through cuts — mid delt powers arm swing for momentum" },
      { drillName: "5-10-5 Shuttle", activationLevel: "secondary", phase: "acceleration", coachingCue: "Pump arms aggressively — shoulder abduction drives lateral speed" },
    ],
    injuryRisks: ["Rotator cuff impingement", "AC joint sprain", "Deltoid strain from overhead loading"],
    preventionTips: ["Balance pressing with pulling (2:1 ratio)", "Include rotator cuff strengthening", "Avoid training through shoulder pain"],
    myofascialNotes: "The deltoid is part of the superficial front arm line. Mid delt weakness forces compensation through the upper traps, creating neck tension patterns.",
  },

  // ─── MIN PEC (Pectoralis Minor) ───────────────────────────────────────────
  {
    id: "min_pec",
    name: "Pectoralis Minor",
    shortName: "MIN. PEC",
    region: "upper",
    side: "front",
    riskLevel: "medium",
    color: "#e67e22",
    glowColor: "#f39c12",
    position3D: { x: 0.35, y: 1.45, z: 0.2 },
    labelOffset: { x: 1.3, y: 0.3 },
    exercises: [
      { name: "Chest Dips", equipment: "Parallel Bars", sets: "3", reps: "10-15" },
      { name: "Decline Bench Press", equipment: "Barbell / Dumbbells", sets: "3", reps: "8-12" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Blocking hand placement", description: "Pec minor stabilizes scapula during push-block technique", phase: ["push-off", "stabilization"] },
      { sport: "Basketball", movement: "Post-up positioning", description: "Pec minor assists in shoulder protraction for post moves", phase: ["stabilization"] },
      { sport: "Swimming", movement: "Pull phase", description: "Pec minor depresses scapula during freestyle pull", phase: ["acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "T-Drill", activationLevel: "stabilizer", phase: "cut", coachingCue: "Pec minor stabilizes shoulder blade — keep chest open through lateral shuffles" },
    ],
    injuryRisks: ["Pec minor tightness causing rounded shoulders", "Thoracic outlet syndrome", "Scapular dyskinesis"],
    preventionTips: ["Stretch pec minor in doorway", "Strengthen lower traps to balance", "Avoid prolonged forward-head posture"],
    myofascialNotes: "Tight pec minor is one of the most common postural dysfunctions in athletes, pulling the scapula into anterior tilt and compressing the brachial plexus.",
  },

  // ─── FRONT DELT ───────────────────────────────────────────────────────────
  {
    id: "front_delt",
    name: "Anterior Deltoid",
    shortName: "FRONT DELT",
    region: "upper",
    side: "front",
    riskLevel: "low",
    color: "#3498db",
    glowColor: "#5dade2",
    position3D: { x: 0.5, y: 1.52, z: 0.15 },
    labelOffset: { x: 1.4, y: 0.1 },
    exercises: [
      { name: "Front Dumbbell Raise", equipment: "Dumbbells", sets: "3", reps: "12-15" },
      { name: "Arnold Press", equipment: "Dumbbells", sets: "3", reps: "10-12" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Pass rush arm extension", description: "Front delt flexes shoulder during swim move and rip technique", phase: ["acceleration", "push-off"] },
      { sport: "Baseball", movement: "Pitching arm acceleration", description: "Anterior delt contributes to shoulder flexion in pitching motion", phase: ["acceleration"] },
      { sport: "Tennis", movement: "Forehand drive", description: "Front delt assists shoulder flexion in forehand follow-through", phase: ["acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "Pro Agility", activationLevel: "secondary", phase: "acceleration", coachingCue: "Drive lead arm forward aggressively — front delt powers arm swing out of breaks" },
    ],
    injuryRisks: ["Anterior shoulder impingement", "Biceps tendon irritation", "Overuse from excessive pressing"],
    preventionTips: ["Avoid overtraining front delts (already hit in pressing)", "Include posterior delt work for balance", "Maintain shoulder external rotation strength"],
    myofascialNotes: "The anterior deltoid is part of the superficial front arm line, connecting through the pectorals to the opposite hip flexors during rotational movements.",
  },

  // ─── BICEPS ───────────────────────────────────────────────────────────────
  {
    id: "biceps",
    name: "Biceps Brachii",
    shortName: "BICEPS",
    region: "upper",
    side: "front",
    riskLevel: "low",
    color: "#27ae60",
    glowColor: "#58d68d",
    position3D: { x: -0.6, y: 1.3, z: 0.1 },
    labelOffset: { x: -1.4, y: 0 },
    exercises: [
      { name: "Hammer Curl", equipment: "Dumbbells", sets: "3", reps: "12-15" },
      { name: "Preacher Curl", equipment: "EZ Bar / Dumbbells", sets: "3", reps: "10-12" },
      { name: "Incline Dumbbell Curl", equipment: "Dumbbells", sets: "3", reps: "10-12" },
      { name: "Barbell Curl", equipment: "Barbell", sets: "4", reps: "8-10" },
      { name: "Cable Curl", equipment: "Cable Machine", sets: "3", reps: "12-15" },
      { name: "Reverse Curl", equipment: "Barbell / EZ Bar", sets: "3", reps: "12-15" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Ball security / tucking", description: "Biceps flex elbow to secure ball during contact", phase: ["stabilization", "deceleration"] },
      { sport: "Basketball", movement: "Dribbling control", description: "Biceps control elbow flexion during crossover dribbles", phase: ["acceleration", "cut"] },
      { sport: "Baseball", movement: "Batting follow-through", description: "Biceps decelerate the arm after bat contact", phase: ["deceleration"] },
      { sport: "Hockey", movement: "Stick handling", description: "Biceps control stick position during puck handling", phase: ["stabilization"] },
    ],
    coneDrillLinkages: [
      { drillName: "5-10-5 Shuttle", activationLevel: "secondary", phase: "acceleration", coachingCue: "Pump arms with bent elbows — biceps maintain arm drive angle for maximum speed" },
      { drillName: "T-Drill", activationLevel: "secondary", phase: "cut", coachingCue: "Keep arms at 90° — biceps stabilize elbow angle through lateral shuffles" },
    ],
    injuryRisks: ["Biceps tendon rupture (distal)", "Bicipital tendinitis", "SLAP tear from repetitive overhead"],
    preventionTips: ["Warm up thoroughly before heavy curls", "Avoid sudden eccentric loading", "Balance with triceps training"],
    myofascialNotes: "The biceps brachii is part of the deep front arm line. The long head crosses the shoulder joint, making it vulnerable to shoulder instability.",
  },

  // ─── MAJOR PEC ────────────────────────────────────────────────────────────
  {
    id: "major_pec",
    name: "Pectoralis Major",
    shortName: "MAJOR PEC",
    region: "upper",
    side: "front",
    riskLevel: "medium",
    color: "#e74c3c",
    glowColor: "#ec7063",
    position3D: { x: 0.2, y: 1.4, z: 0.25 },
    labelOffset: { x: 1.4, y: -0.1 },
    exercises: [
      { name: "Bench Press", equipment: "Barbell", sets: "4", reps: "6-10" },
      { name: "Inclined Bench Press", equipment: "Barbell / Dumbbells", sets: "3", reps: "8-12" },
      { name: "Cable Crossover", equipment: "Cable Machine", sets: "3", reps: "12-15" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Blocking power drive", description: "Pec major generates horizontal push force during run blocking", phase: ["push-off", "acceleration"] },
      { sport: "Basketball", movement: "Post move and finish", description: "Pec major drives arm across body for hook shots and layups", phase: ["push-off"] },
      { sport: "Hockey", movement: "Checking and board battles", description: "Pec major generates force during physical contact along boards", phase: ["push-off", "stabilization"] },
      { sport: "Swimming", movement: "Freestyle pull", description: "Pec major is the primary mover in the freestyle underwater pull phase", phase: ["acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "Box Drill", activationLevel: "secondary", phase: "cut", coachingCue: "Cross-body arm drive through cuts — pec major powers arm crossing midline for rotational momentum" },
    ],
    injuryRisks: ["Pec major tear (especially at tendon insertion)", "Sternocostal strain", "Shoulder impingement from tight pecs"],
    preventionTips: ["Always warm up before heavy pressing", "Avoid overloading with poor form", "Include chest stretching and posterior shoulder work"],
    myofascialNotes: "The pectoralis major is the primary mover of the superficial front arm line. Tightness creates internal rotation of the humerus, a common cause of shoulder impingement.",
  },

  // ─── ABS ──────────────────────────────────────────────────────────────────
  {
    id: "abs",
    name: "Rectus Abdominis",
    shortName: "ABS",
    region: "core",
    side: "front",
    riskLevel: "low",
    color: "#f39c12",
    glowColor: "#f8c471",
    position3D: { x: 0, y: 1.1, z: 0.25 },
    labelOffset: { x: 1.2, y: 0 },
    exercises: [
      { name: "Crunches", equipment: "Bodyweight", sets: "3", reps: "20-25" },
      { name: "Flutter Kicks", equipment: "Bodyweight", sets: "3", reps: "30 seconds" },
      { name: "Hollow Hold", equipment: "Bodyweight", sets: "3", reps: "20-30 seconds" },
      { name: "Plank", equipment: "Bodyweight", sets: "3", reps: "45-60 seconds" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Tackle and ball-carrier contact", description: "Abs brace the spine during collision absorption", phase: ["stabilization", "deceleration"] },
      { sport: "Basketball", movement: "Jump stop and pivot", description: "Rectus abdominis stabilizes trunk during jump stops", phase: ["deceleration", "stabilization"] },
      { sport: "Soccer", movement: "Shooting power transfer", description: "Abs transfer rotational force from hips to upper body during shots", phase: ["acceleration", "push-off"] },
      { sport: "Tennis", movement: "Serve and groundstroke rotation", description: "Abs control trunk flexion and rotation in all strokes", phase: ["acceleration", "cut"] },
      { sport: "Track", movement: "Sprint mechanics", description: "Abs maintain neutral pelvis and prevent excessive anterior tilt during sprinting", phase: ["acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "T-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Brace abs before every cut — core stiffness transfers ground force through the kinetic chain" },
      { drillName: "5-10-5 Shuttle", activationLevel: "primary", phase: "deceleration", coachingCue: "Abs must fire before foot plant — pre-activation prevents lumbar stress during hard stops" },
      { drillName: "L-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Maintain neutral spine through all cone turns — abs prevent lumbar extension under fatigue" },
      { drillName: "Pro Agility", activationLevel: "primary", phase: "acceleration", coachingCue: "Drive knee up with abs engaged — hip flexor power requires core stability as base" },
    ],
    injuryRisks: ["Abdominal strain", "Sports hernia (athletic pubalgia)", "Lumbar overload from weak abs"],
    preventionTips: ["Train abs in all planes (flexion, rotation, anti-rotation)", "Include anti-extension exercises (plank variations)", "Develop deep core (transverse abdominis) first"],
    myofascialNotes: "The rectus abdominis is part of the superficial front line. In cone drills, abs must pre-activate 50-100ms before foot contact to protect the lumbar spine.",
  },

  // ─── OBLIQUE ──────────────────────────────────────────────────────────────
  {
    id: "oblique",
    name: "Obliques (Internal & External)",
    shortName: "OBLIQUE",
    region: "core",
    side: "both",
    riskLevel: "medium",
    color: "#16a085",
    glowColor: "#1abc9c",
    position3D: { x: -0.3, y: 1.05, z: 0.2 },
    labelOffset: { x: -1.4, y: 0 },
    exercises: [
      { name: "Side Plank", equipment: "Bodyweight", sets: "3", reps: "30-45 seconds each side" },
      { name: "Russian Twist", equipment: "Bodyweight / Medicine Ball", sets: "3", reps: "20 each side" },
      { name: "Bicycle Crunch", equipment: "Bodyweight", sets: "3", reps: "20 each side" },
      { name: "Side Bends", equipment: "Dumbbell / Cable", sets: "3", reps: "15 each side" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Open-field cut and juke", description: "Obliques generate and resist trunk rotation during lateral cuts", phase: ["cut", "acceleration"] },
      { sport: "Basketball", movement: "Crossover dribble and drive", description: "Obliques rotate trunk during crossover moves and drives to the basket", phase: ["cut", "acceleration"] },
      { sport: "Baseball", movement: "Batting rotation", description: "Obliques are the primary rotators in the batting swing", phase: ["acceleration", "push-off"] },
      { sport: "Soccer", movement: "Volleys and crosses", description: "Obliques control trunk rotation during kicking across the body", phase: ["acceleration"] },
      { sport: "Hockey", movement: "Slap shot rotation", description: "Obliques generate rotational power in the slap shot", phase: ["acceleration", "push-off"] },
    ],
    coneDrillLinkages: [
      { drillName: "T-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Rotate trunk into the cut — obliques drive the direction change, not just the legs" },
      { drillName: "5-10-5 Shuttle", activationLevel: "primary", phase: "cut", coachingCue: "Anti-rotate on plant foot — obliques resist unwanted trunk rotation during hard stops" },
      { drillName: "Box Drill", activationLevel: "primary", phase: "cut", coachingCue: "Lead with the hip, follow with the shoulder — obliques sequence the rotation correctly" },
      { drillName: "L-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Tight trunk rotation around the cone — obliques keep the turn compact and efficient" },
    ],
    injuryRisks: ["Oblique strain (common in rotational sports)", "Sports hernia", "Rib stress fracture from repetitive rotation"],
    preventionTips: ["Train anti-rotation (Pallof press)", "Include lateral flexion and rotation in warm-up", "Avoid sudden maximal rotational efforts without warm-up"],
    myofascialNotes: "The obliques form the spiral line of the myofascial system, connecting the opposite shoulder to the hip. This cross-body chain is the primary power generator in all cutting and rotational sports movements.",
  },

  // ─── BRACHIORADIALIS ──────────────────────────────────────────────────────
  {
    id: "brachioradialis",
    name: "Brachioradialis",
    shortName: "BRACHIORADIALIS",
    region: "upper",
    side: "both",
    riskLevel: "low",
    color: "#8e44ad",
    glowColor: "#a569bd",
    position3D: { x: 0.7, y: 1.1, z: 0.1 },
    labelOffset: { x: 1.5, y: -0.2 },
    exercises: [
      { name: "Zottman Curl", equipment: "Dumbbells", sets: "3", reps: "10-12" },
      { name: "Hammer Curl", equipment: "Dumbbells", sets: "3", reps: "12-15" },
    ],
    sportMovements: [
      { sport: "Baseball", movement: "Bat control", description: "Brachioradialis controls forearm supination/pronation during batting", phase: ["acceleration", "deceleration"] },
      { sport: "Tennis", movement: "Wrist snap on serve", description: "Brachioradialis stabilizes elbow during wrist snap at ball contact", phase: ["acceleration"] },
      { sport: "Hockey", movement: "Wrist shot", description: "Brachioradialis controls forearm rotation in wrist shot mechanics", phase: ["acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "5-10-5 Shuttle", activationLevel: "stabilizer", phase: "acceleration", coachingCue: "Relaxed forearms during arm drive — brachioradialis should not be tense; tension slows arm swing" },
    ],
    injuryRisks: ["Tennis elbow (lateral epicondylitis)", "Forearm strain", "Elbow stress from repetitive forearm rotation"],
    preventionTips: ["Eccentric wrist exercises for prevention", "Avoid death-gripping equipment", "Include forearm flexibility work"],
    myofascialNotes: "The brachioradialis bridges the elbow joint and is part of the deep front arm line. It is the strongest elbow flexor in the neutral (hammer) grip position.",
  },

  // ─── WRIST FLEXOR ─────────────────────────────────────────────────────────
  {
    id: "wrist_flexor",
    name: "Wrist Flexors",
    shortName: "WRIST FLEXOR",
    region: "upper",
    side: "both",
    riskLevel: "low",
    color: "#2980b9",
    glowColor: "#5dade2",
    position3D: { x: -0.75, y: 0.85, z: 0.05 },
    labelOffset: { x: -1.5, y: -0.2 },
    exercises: [
      { name: "Wrist Curls", equipment: "Weights / Band / Free", sets: "3", reps: "15-20", notes: "Both pronated and supinated grip" },
    ],
    sportMovements: [
      { sport: "Baseball", movement: "Pitching wrist snap", description: "Wrist flexors generate final velocity in pitching release", phase: ["acceleration"] },
      { sport: "Basketball", movement: "Shooting wrist flick", description: "Wrist flexors create backspin on jump shots", phase: ["push-off"] },
      { sport: "Tennis", movement: "Topspin groundstroke", description: "Wrist flexors generate topspin through rapid wrist flexion at contact", phase: ["acceleration"] },
      { sport: "Hockey", movement: "Wrist shot release", description: "Wrist flexors snap the stick through the puck for wrist shots", phase: ["acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "T-Drill", activationLevel: "stabilizer", phase: "acceleration", coachingCue: "Relaxed wrists during cone drills — wrist flexors should not be gripping tightly; stay loose for speed" },
    ],
    injuryRisks: ["Golfer's elbow (medial epicondylitis)", "Wrist flexor strain", "Carpal tunnel syndrome"],
    preventionTips: ["Stretch wrist flexors after every session", "Eccentric wrist exercises", "Avoid repetitive gripping without recovery"],
    myofascialNotes: "Wrist flexors are part of the deep front arm line. Chronic tightness creates a pulling force on the medial epicondyle, the origin of golfer's elbow.",
  },

  // ─── QUAD & ADDUCTOR ──────────────────────────────────────────────────────
  {
    id: "quad_adductor",
    name: "Quadriceps & Adductors",
    shortName: "QUAD & ADDUCTOR",
    region: "lower",
    side: "front",
    riskLevel: "critical",
    color: "#e74c3c",
    glowColor: "#ff6b6b",
    position3D: { x: -0.15, y: 0.5, z: 0.2 },
    labelOffset: { x: -1.5, y: 0 },
    exercises: [
      { name: "Squats", equipment: "Barbell / Bodyweight", sets: "4", reps: "6-10" },
      { name: "Leg Press", equipment: "Machine", sets: "4", reps: "10-15" },
      { name: "Goblet Squats", equipment: "Dumbbell / Kettlebell", sets: "3", reps: "12-15" },
      { name: "Leg Extension", equipment: "Machine", sets: "3", reps: "12-15" },
      { name: "Bulgarian Split Squat", equipment: "Dumbbells / Barbell", sets: "3", reps: "10-12 each" },
      { name: "Cable Hip Adductions", equipment: "Cable Machine", sets: "3", reps: "15 each" },
      { name: "Smith Machine Wide Squats", equipment: "Smith Machine", sets: "3", reps: "12-15" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Drive blocking and running back cuts", description: "Quads generate knee extension force in drive blocking; adductors stabilize during lateral cuts", phase: ["push-off", "cut", "acceleration"] },
      { sport: "Basketball", movement: "Jump and landing mechanics", description: "Quads absorb landing forces; adductors stabilize hip during lateral defensive slides", phase: ["push-off", "deceleration", "stabilization"] },
      { sport: "Soccer", movement: "Kicking power and lateral movement", description: "Quads extend knee in kicking; adductors control leg swing and lateral steps", phase: ["acceleration", "cut", "push-off"] },
      { sport: "Hockey", movement: "Skating stride", description: "Quads extend knee in push-off; adductors recover the leg back to center in skating stride", phase: ["push-off", "acceleration"] },
      { sport: "Track", movement: "Sprint mechanics", description: "Quads are primary knee extensors in the push-off phase of sprinting", phase: ["acceleration", "push-off"] },
    ],
    coneDrillLinkages: [
      { drillName: "5-10-5 Shuttle", activationLevel: "primary", phase: "push-off", coachingCue: "Drive through the quad on every push-off — knee extension power determines acceleration out of breaks" },
      { drillName: "T-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Load the quad on plant foot — eccentric quad strength prevents ACL injury during cutting" },
      { drillName: "L-Drill", activationLevel: "primary", phase: "acceleration", coachingCue: "Adductors stabilize the hip during cone turns — weakness here causes knee cave (valgus)" },
      { drillName: "Pro Agility", activationLevel: "primary", phase: "deceleration", coachingCue: "Quad must eccentrically control knee flexion during deceleration — the most ACL-vulnerable moment" },
    ],
    injuryRisks: ["ACL tear (adductor weakness = valgus collapse)", "Quad strain", "Patellar tendinitis", "Groin pull (adductor strain)"],
    preventionTips: ["Nordic hamstring curls for quad-hamstring balance", "Single-leg squat training for adductor stability", "Avoid knee valgus in all landing and cutting patterns"],
    myofascialNotes: "The quadriceps and adductors form part of the deep front line and spiral line respectively. Adductor weakness is the #1 biomechanical predictor of ACL injury in female athletes.",
  },

  // ─── ABDUCTORS ────────────────────────────────────────────────────────────
  {
    id: "abductors",
    name: "Hip Abductors (Glute Med / TFL)",
    shortName: "ABDUCTORS",
    region: "lower",
    side: "both",
    riskLevel: "high",
    color: "#e67e22",
    glowColor: "#f0a500",
    position3D: { x: 0.35, y: 0.6, z: 0.1 },
    labelOffset: { x: 1.5, y: 0 },
    exercises: [
      { name: "Standing Lateral Leg Raise", equipment: "Dumbbell / Cable", sets: "3", reps: "15 each" },
      { name: "Side Lying Dumbbell Hip Abduction", equipment: "Dumbbell", sets: "3", reps: "15-20 each" },
      { name: "Crossack Squats", equipment: "Bodyweight / Dumbbell", sets: "3", reps: "10 each side" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Lateral defensive slide", description: "Hip abductors drive lateral movement in defensive backpedal and slide", phase: ["cut", "acceleration"] },
      { sport: "Basketball", movement: "Defensive stance and slide", description: "Glute med maintains hip width and prevents knee collapse in defensive stance", phase: ["stabilization", "cut"] },
      { sport: "Soccer", movement: "Lateral sprint and cross", description: "Hip abductors stabilize the stance leg during crossing kicks", phase: ["stabilization", "push-off"] },
      { sport: "Tennis", movement: "Wide ball retrieval", description: "Hip abductors power lateral split steps and wide ball recovery", phase: ["cut", "acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "T-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Push off the outside foot — glute med drives lateral acceleration; weakness causes hip drop and knee valgus" },
      { drillName: "5-10-5 Shuttle", activationLevel: "primary", phase: "cut", coachingCue: "Hip abductors stabilize the plant leg — they prevent the knee from collapsing inward on every direction change" },
      { drillName: "Box Drill", activationLevel: "primary", phase: "acceleration", coachingCue: "Drive laterally with hip abductors — they are the primary movers in all lateral cone drill patterns" },
    ],
    injuryRisks: ["IT band syndrome", "Hip bursitis", "Knee valgus and ACL risk from glute med weakness", "TFL overuse"],
    preventionTips: ["Clamshells and lateral band walks daily", "Single-leg balance training", "Avoid hip drop in all single-leg exercises"],
    myofascialNotes: "The hip abductors (especially glute medius) are the most important muscles for ACL injury prevention. They are part of the lateral line and control frontal plane stability in all cutting movements.",
  },

  // ─── CALF ─────────────────────────────────────────────────────────────────
  {
    id: "calf",
    name: "Gastrocnemius & Soleus",
    shortName: "CALF",
    region: "lower",
    side: "back",
    riskLevel: "high",
    color: "#27ae60",
    glowColor: "#2ecc71",
    position3D: { x: 0.12, y: -0.3, z: -0.2 },
    labelOffset: { x: 1.4, y: -0.2 },
    exercises: [
      { name: "Calf Raise", equipment: "Machine / Bodyweight / Dumbbell", sets: "4", reps: "15-20" },
      { name: "Seated Calf Raise", equipment: "Machine", sets: "3", reps: "15-20", notes: "Targets soleus specifically" },
      { name: "Jump Squat", equipment: "Bodyweight / Barbell", sets: "3", reps: "8-10" },
      { name: "Jump Rope", equipment: "Jump Rope", sets: "3", reps: "60 seconds" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Explosive push-off and sprint", description: "Gastrocnemius generates plantarflexion power in every sprint stride", phase: ["push-off", "acceleration"] },
      { sport: "Basketball", movement: "Jump and vertical leap", description: "Calves contribute 20-25% of vertical jump height through plantarflexion", phase: ["push-off"] },
      { sport: "Soccer", movement: "Shooting and passing power", description: "Calves plantarflex the ankle for ball striking power", phase: ["push-off", "acceleration"] },
      { sport: "Track", movement: "Sprint toe-off", description: "Calves are the final power source in the sprint push-off sequence", phase: ["push-off", "acceleration"] },
      { sport: "Tennis", movement: "Split step and explosive first step", description: "Calves absorb and redirect force in the split step landing", phase: ["deceleration", "push-off"] },
    ],
    coneDrillLinkages: [
      { drillName: "5-10-5 Shuttle", activationLevel: "primary", phase: "push-off", coachingCue: "Stay on the balls of your feet — calves are the final propulsive force in every acceleration step" },
      { drillName: "Pro Agility", activationLevel: "primary", phase: "acceleration", coachingCue: "Drive through the toe — calf plantarflexion is the last ground contact before each sprint" },
      { drillName: "T-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Plant on the ball of foot — calves absorb the cut force and redirect it into the next acceleration" },
      { drillName: "L-Drill", activationLevel: "primary", phase: "push-off", coachingCue: "Explosive toe-off around cones — calf strength directly determines cone turn speed" },
    ],
    injuryRisks: ["Achilles tendon rupture", "Calf muscle strain (gastrocnemius)", "Achilles tendinitis", "Plantar fasciitis"],
    preventionTips: ["Eccentric calf raises (heel drops) for Achilles prevention", "Gradual volume increase in jumping/sprinting", "Calf flexibility and foam rolling daily"],
    myofascialNotes: "The gastrocnemius is part of the superficial back line, connecting through the hamstrings and erector spinae to the skull. Calf tightness creates a chain reaction of tension up the entire posterior chain.",
  },

  // ─── TIBIALIS ANTERIOR ────────────────────────────────────────────────────
  {
    id: "tibialis_anterior",
    name: "Tibialis Anterior / Ankle Extensors",
    shortName: "TIBIALIS ANTERIOR",
    region: "lower",
    side: "front",
    riskLevel: "medium",
    color: "#1abc9c",
    glowColor: "#48c9b0",
    position3D: { x: 0.12, y: -0.45, z: 0.2 },
    labelOffset: { x: -1.5, y: -0.3 },
    exercises: [
      { name: "Heel Walks", equipment: "Bodyweight", sets: "3", reps: "20 meters", notes: "Walk on heels to activate tibialis anterior" },
      { name: "Band Dorsiflexion", equipment: "Resistance Band", sets: "3", reps: "15-20 each", notes: "Seated or standing" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Deceleration and stopping", description: "Tibialis anterior dorsiflexes the ankle during deceleration, absorbing braking forces", phase: ["deceleration", "stabilization"] },
      { sport: "Basketball", movement: "Defensive slide footwork", description: "Tibialis anterior keeps the foot dorsiflexed during defensive shuffles", phase: ["stabilization", "cut"] },
      { sport: "Track", movement: "Sprint mechanics — foot strike", description: "Tibialis anterior pulls the foot up (dorsiflexion) during the swing phase of sprinting", phase: ["acceleration"] },
      { sport: "Soccer", movement: "Ankle stability during kicking", description: "Tibialis anterior stabilizes the ankle joint during ball contact", phase: ["stabilization", "push-off"] },
    ],
    coneDrillLinkages: [
      { drillName: "5-10-5 Shuttle", activationLevel: "primary", phase: "deceleration", coachingCue: "Dorsiflex the ankle on deceleration — tibialis anterior controls the foot for safe braking" },
      { drillName: "T-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Ankle dorsiflexion on plant foot — tibialis anterior prevents ankle inversion sprain during cuts" },
      { drillName: "Pro Agility", activationLevel: "primary", phase: "deceleration", coachingCue: "Pull the toes up on every stop — tibialis anterior is the ankle's primary protector during direction changes" },
    ],
    injuryRisks: ["Shin splints (medial tibial stress syndrome)", "Anterior compartment syndrome", "Ankle inversion sprain from weakness"],
    preventionTips: ["Heel walks and band dorsiflexion daily", "Gradual running volume increase", "Proper footwear with adequate ankle support"],
    myofascialNotes: "The tibialis anterior is part of the deep front line and is the primary antagonist to the calf. Weakness here is the #1 cause of shin splints in athletes increasing their training volume.",
  },
  {
    id: "hamstrings",
    name: "Hamstrings",
    shortName: "HAMSTRINGS",
    region: "lower",
    side: "back",
    color: "#e74c3c",
    glowColor: "#ff6b6b",
    riskLevel: "critical",
    position3D: { x: 0, y: 0.38, z: -0.12 },
    labelOffset: { x: 1.3, y: -0.2 },
    exercises: [
      { name: "Romanian Deadlift", equipment: "Barbell / Dumbbells", sets: "4", reps: "8-10", notes: "Hinge at hips, maintain neutral spine" },
      { name: "Nordic Hamstring Curl", equipment: "Partner / GHD", sets: "3", reps: "6-8", notes: "Gold standard for hamstring injury prevention" },
      { name: "Glute-Ham Raise", equipment: "GHD Machine", sets: "3", reps: "8-10" },
      { name: "Leg Curl (Lying)", equipment: "Machine", sets: "3", reps: "10-12" },
      { name: "Single-Leg RDL", equipment: "Dumbbell / Kettlebell", sets: "3", reps: "8 each side", notes: "Challenges balance and unilateral strength" },
      { name: "Good Morning", equipment: "Barbell", sets: "3", reps: "10-12" },
    ],
    sportMovements: [
      { sport: "Football", movement: "Explosive sprint acceleration", description: "Hamstrings fire eccentrically during late swing phase to decelerate the leg before foot strike", phase: ["acceleration", "deceleration"] },
      { sport: "Soccer", movement: "Kicking follow-through", description: "Eccentric hamstring contraction controls the kicking leg during follow-through", phase: ["push-off", "deceleration"] },
      { sport: "Basketball", movement: "Defensive shuffle", description: "Hamstrings stabilize the hip during lateral defensive movement", phase: ["stabilization", "cut"] },
      { sport: "Track", movement: "Sprint mechanics", description: "Hamstrings are the primary decelerators of the swing leg — the most common sprint injury site", phase: ["acceleration", "deceleration"] },
      { sport: "Hockey", movement: "Skating stride", description: "Hamstrings extend the hip during the power phase of the skating stride", phase: ["push-off", "acceleration"] },
    ],
    coneDrillLinkages: [
      { drillName: "5-10-5 Pro Agility", activationLevel: "primary", phase: "deceleration", coachingCue: "Sit back into the cut — hamstrings must eccentrically load to decelerate before the direction change" },
      { drillName: "L-Drill", activationLevel: "primary", phase: "cut", coachingCue: "Drive the knee up on the cut — hamstring-glute co-contraction powers the push-off" },
      { drillName: "T-Drill", activationLevel: "primary", phase: "acceleration", coachingCue: "Powerful hip extension from the hamstrings drives the first 3 steps out of the cut" },
      { drillName: "Pro Agility", activationLevel: "primary", phase: "deceleration", coachingCue: "Absorb the stop with bent knees — hamstrings protect the ACL by co-contracting with the quads" },
    ],
    injuryRisks: ["Hamstring strain (Grade I-III)", "Proximal hamstring tendinopathy", "Hamstring avulsion at ischial tuberosity", "Re-injury within 12 months if not fully rehabilitated"],
    preventionTips: ["Nordic hamstring curls 2x/week", "Eccentric loading through full range of motion", "Gradual sprint volume progression", "Thorough warm-up before maximal sprinting", "Address hip flexor tightness which increases hamstring load"],
    myofascialNotes: "The hamstrings are part of the posterior myofascial chain connecting the ischial tuberosity to the sacrotuberous ligament and thoracolumbar fascia. This chain transmits force from the foot to the spine during sprinting. Hamstring strains are the most common soft tissue injury in field sports.",
  },
];

// ─── Utility functions ────────────────────────────────────────────────────────

export const SPORTS = [
  "All Sports",
  "Football",
  "Basketball",
  "Soccer",
  "Hockey",
  "Tennis",
  "Baseball",
  "Track",
  "Volleyball",
  "Lacrosse",
  "Rugby",
  "Wrestling",
  "Swimming",
];

export const CONE_DRILLS = [
  "5-10-5 Shuttle",
  "T-Drill",
  "L-Drill",
  "Pro Agility",
  "Box Drill",
];

export function getMuscleById(id: string): MuscleGroup | undefined {
  return MUSCLE_GROUPS.find((m) => m.id === id);
}

export function getMusclesByRegion(region: BodyRegion): MuscleGroup[] {
  return MUSCLE_GROUPS.filter((m) => m.region === region);
}

export function getMusclesBySide(side: BodySide): MuscleGroup[] {
  return MUSCLE_GROUPS.filter((m) => m.side === side || m.side === "both");
}

export function getMusclesForDrill(drillName: string): MuscleGroup[] {
  return MUSCLE_GROUPS.filter((m) =>
    m.coneDrillLinkages.some((l) => l.drillName === drillName)
  );
}

export function getMusclesForSport(sport: string): MuscleGroup[] {
  if (sport === "All Sports") return MUSCLE_GROUPS;
  return MUSCLE_GROUPS.filter((m) =>
    m.sportMovements.some((s) => s.sport === sport)
  );
}

export function getRiskColor(risk: RiskLevel): string {
  switch (risk) {
    case "low": return "#27ae60";
    case "medium": return "#f39c12";
    case "high": return "#e67e22";
    case "critical": return "#e74c3c";
  }
}

export function getPhaseLabel(phase: MovementPhase): string {
  switch (phase) {
    case "acceleration": return "Acceleration";
    case "cut": return "Cut / Direction Change";
    case "deceleration": return "Deceleration";
    case "plant": return "Plant Foot";
    case "push-off": return "Push-Off";
    case "stabilization": return "Stabilization";
  }
}
