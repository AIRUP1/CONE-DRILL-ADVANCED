// ============================================================
// Sport-Specific Anatomy Data
// 5 sports × multiple positions × 16 muscle groups
// Each muscle has: activationLevel, exercises, coneDrillLinks, movementPhases
// ============================================================

export type ActivationLevel = "primary" | "secondary" | "stabilizer" | "inactive";
export type MovementPhase = "acceleration" | "cut" | "deceleration" | "landing" | "throwing" | "rotation";

export interface SportExercise {
  name: string;
  sets: string;
  reps: string;
  cue: string;
}

export interface MuscleActivation {
  muscleId: string;
  muscleName: string;
  activationLevel: ActivationLevel;
  activationPercent: number; // 0-100
  exercises: SportExercise[];
  coneDrillLinks: string[];
  movementPhases: MovementPhase[];
  sportNote: string;
}

export interface SportPosition {
  id: string;
  name: string;
  description: string;
  muscleActivations: MuscleActivation[];
}

export interface SportFigure {
  id: string;
  name: string;
  icon: string;
  color: string;
  accentColor: string;
  description: string;
  keyMovements: string[];
  positions: SportPosition[];
}

// ─── FOOTBALL ─────────────────────────────────────────────────────────────────
const footballPositions: SportPosition[] = [
  {
    id: "football_db",
    name: "Defensive Back / CB",
    description: "Requires elite lateral quickness, hip rotation, and explosive backpedal-to-sprint transitions.",
    muscleActivations: [
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 95,
        exercises: [
          { name: "Bulgarian Split Squat", sets: "4", reps: "8 each", cue: "Drive knee out over pinky toe on descent" },
          { name: "Lateral Band Walk", sets: "3", reps: "20 steps each", cue: "Keep hips level, resist band pull" },
          { name: "Goblet Squat", sets: "3", reps: "12", cue: "Elbows inside knees, chest tall" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "L-Drill", "W-Drill"],
        movementPhases: ["cut", "acceleration", "deceleration"],
        sportNote: "Quads fire maximally during plant-and-drive cuts; adductors stabilize hip during backpedal." },
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Nordic Hamstring Curl", sets: "3", reps: "6", cue: "Control the eccentric — don't collapse" },
          { name: "Romanian Deadlift", sets: "4", reps: "8", cue: "Hinge at hips, soft knee, bar close to shins" },
          { name: "Glute-Ham Raise", sets: "3", reps: "8", cue: "Full hip extension at top" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "T-Drill"],
        movementPhases: ["acceleration", "deceleration"],
        sportNote: "Hamstrings decelerate the leg during backpedal and are the #1 injury site for DBs." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "primary", activationPercent: 88,
        exercises: [
          { name: "Crossack Squat", sets: "3", reps: "10 each", cue: "Shift weight laterally, keep heel down" },
          { name: "Side Lying Hip Abduction", sets: "3", reps: "15", cue: "Rotate hip slightly inward for max glute med activation" },
          { name: "Hip Thrust", sets: "4", reps: "10", cue: "Drive through heels, squeeze glutes at top" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "Shuffle Drill", "Box Drill"],
        movementPhases: ["cut", "acceleration"],
        sportNote: "Glute med is the primary hip stabilizer during lateral cuts — weakness leads to knee valgus." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "secondary", activationPercent: 72,
        exercises: [
          { name: "Single-Leg Calf Raise", sets: "3", reps: "20", cue: "Full range — heel below platform" },
          { name: "Jump Rope", sets: "3", reps: "60 sec", cue: "Stay on balls of feet, minimal ground contact" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "Sprint Starts"],
        movementPhases: ["acceleration", "cut"],
        sportNote: "Calf complex stores and releases elastic energy during rapid direction changes." },
      { muscleId: "tibialis_anterior", muscleName: "Tibialis Anterior", activationLevel: "secondary", activationPercent: 65,
        exercises: [
          { name: "Heel Walks", sets: "3", reps: "20 yards", cue: "Toes up, walk on heels only" },
          { name: "Band Dorsiflexion", sets: "3", reps: "15", cue: "Slow and controlled — 3 sec up, 3 sec down" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility"],
        movementPhases: ["deceleration", "landing"],
        sportNote: "Dorsiflexion strength is critical for absorbing landing forces and preventing ankle sprains." },
      { muscleId: "abs", muscleName: "Abs / Core", activationLevel: "secondary", activationPercent: 70,
        exercises: [
          { name: "Pallof Press", sets: "3", reps: "12 each", cue: "Resist rotation — don't let band pull you" },
          { name: "Dead Bug", sets: "3", reps: "10 each", cue: "Lower back pressed to floor throughout" },
        ],
        coneDrillLinks: ["L-Drill", "T-Drill"],
        movementPhases: ["cut", "acceleration"],
        sportNote: "Anti-rotation core strength transfers force from lower to upper body during cuts." },
      { muscleId: "traps", muscleName: "Traps", activationLevel: "stabilizer", activationPercent: 35,
        exercises: [{ name: "Dumbbell Shrug", sets: "3", reps: "15", cue: "Straight up — no rolling" }],
        coneDrillLinks: [],
        movementPhases: ["acceleration"],
        sportNote: "Traps stabilize the shoulder girdle during arm-drive sprinting." },
    ]
  },
  {
    id: "football_rb",
    name: "Running Back",
    description: "Demands explosive acceleration, powerful leg drive, and the ability to absorb contact while maintaining balance.",
    muscleActivations: [
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 98,
        exercises: [
          { name: "Leg Press", sets: "4", reps: "10", cue: "Drive through full foot — not just toes" },
          { name: "Smith Machine Wide Squat", sets: "3", reps: "10", cue: "Wide stance targets adductors more" },
          { name: "Cable Hip Adductions", sets: "3", reps: "15 each", cue: "Controlled return — don't let cable snap back" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "L-Drill", "Star Drill"],
        movementPhases: ["acceleration", "cut"],
        sportNote: "RBs generate the highest quad activation of any position during the initial drive phase." },
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "primary", activationPercent: 92,
        exercises: [
          { name: "Romanian Deadlift", sets: "4", reps: "8", cue: "Hinge at hips, bar close to shins" },
          { name: "Nordic Hamstring Curl", sets: "3", reps: "6", cue: "Eccentric focus — control the fall" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "Sprint Starts"],
        movementPhases: ["acceleration", "deceleration"],
        sportNote: "Hamstring power is the primary driver of top-end sprint speed for RBs." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Hip Thrust", sets: "4", reps: "10", cue: "Full hip extension, pause at top" },
          { name: "Crossack Squat", sets: "3", reps: "10 each", cue: "Shift weight laterally, keep heel down" },
        ],
        coneDrillLinks: ["Star Drill", "Box Drill"],
        movementPhases: ["cut", "acceleration"],
        sportNote: "Glute power is the primary source of explosive acceleration for RBs." },
      { muscleId: "oblique", muscleName: "Obliques", activationLevel: "secondary", activationPercent: 75,
        exercises: [
          { name: "Russian Twist", sets: "3", reps: "20", cue: "Rotate from thoracic spine — not just arms" },
          { name: "Side Plank", sets: "3", reps: "45 sec each", cue: "Hips stacked, body in straight line" },
        ],
        coneDrillLinks: ["L-Drill", "T-Drill"],
        movementPhases: ["cut", "rotation"],
        sportNote: "Obliques power the torso rotation during spin moves and stiff-arm mechanics." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "secondary", activationPercent: 78,
        exercises: [
          { name: "Jump Squat", sets: "4", reps: "8", cue: "Land softly — absorb through ankle, knee, hip" },
          { name: "Seated Calf Raise", sets: "3", reps: "20", cue: "Full range of motion" },
        ],
        coneDrillLinks: ["Sprint Starts", "5-10-5 Pro Agility"],
        movementPhases: ["acceleration", "cut"],
        sportNote: "Calf strength and stiffness directly correlates with sprint acceleration in RBs." },
    ]
  },
  {
    id: "football_wr",
    name: "Wide Receiver",
    description: "Requires elite route-running precision, explosive off-the-line acceleration, and sharp cuts at full speed.",
    muscleActivations: [
      { muscleId: "tibialis_anterior", muscleName: "Tibialis Anterior", activationLevel: "primary", activationPercent: 85,
        exercises: [
          { name: "Heel Walks", sets: "3", reps: "30 yards", cue: "Toes pulled up as high as possible" },
          { name: "Band Dorsiflexion", sets: "3", reps: "20", cue: "Slow eccentric — 4 seconds down" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "Route Running Drill"],
        movementPhases: ["cut", "deceleration"],
        sportNote: "Dorsiflexion stiffness is the key to sharp route breaks — WRs need maximum ankle mobility." },
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 93,
        exercises: [
          { name: "Bulgarian Split Squat", sets: "4", reps: "8 each", cue: "Explosive concentric, controlled eccentric" },
          { name: "Leg Extension", sets: "3", reps: "15", cue: "Pause at top for quad isolation" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "L-Drill"],
        movementPhases: ["acceleration", "cut"],
        sportNote: "Quad power drives the explosive push-off at the top of routes." },
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "primary", activationPercent: 88,
        exercises: [
          { name: "Nordic Hamstring Curl", sets: "3", reps: "6", cue: "Control the descent — this is the injury prevention exercise" },
          { name: "Romanian Deadlift", sets: "4", reps: "8", cue: "Feel the stretch in the hamstring at the bottom" },
        ],
        coneDrillLinks: ["Sprint Starts", "5-10-5 Pro Agility"],
        movementPhases: ["acceleration", "deceleration"],
        sportNote: "Hamstring injuries are the #1 concern for WRs — eccentric strength is the primary prevention." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "secondary", activationPercent: 80,
        exercises: [
          { name: "Single-Leg Calf Raise", sets: "3", reps: "25", cue: "Slow and full range" },
          { name: "Jump Rope", sets: "3", reps: "90 sec", cue: "Fast feet — minimize ground contact time" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration"],
        sportNote: "Calf stiffness is the primary determinant of stride frequency and acceleration." },
    ]
  }
];

// ─── BASKETBALL ───────────────────────────────────────────────────────────────
const basketballPositions: SportPosition[] = [
  {
    id: "basketball_pg",
    name: "Point Guard",
    description: "Requires elite lateral quickness, first-step explosion, and the ability to change direction at full speed.",
    muscleActivations: [
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 96,
        exercises: [
          { name: "Goblet Squat", sets: "4", reps: "10", cue: "Elbows inside knees, drive up explosively" },
          { name: "Lateral Lunge", sets: "3", reps: "10 each", cue: "Sit into the lunge — don't just step" },
          { name: "Leg Press", sets: "3", reps: "12", cue: "Full range — don't lock out at top" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "Box Drill", "Shuffle Drill"],
        movementPhases: ["cut", "acceleration", "deceleration"],
        sportNote: "PGs perform 50+ direction changes per game — quad endurance is as important as peak strength." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Side Lying Dumbbell Hip Abduction", sets: "3", reps: "15", cue: "Rotate hip slightly forward for max glute med" },
          { name: "Crossack Squat", sets: "3", reps: "10 each", cue: "Shift weight laterally, keep heel down" },
          { name: "Hip Thrust", sets: "4", reps: "10", cue: "Full extension, squeeze glutes at top" },
        ],
        coneDrillLinks: ["Shuffle Drill", "Box Drill"],
        movementPhases: ["cut", "acceleration"],
        sportNote: "Lateral defensive stance requires sustained glute med activation — weakness causes knee cave." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "primary", activationPercent: 88,
        exercises: [
          { name: "Jump Squat", sets: "4", reps: "8", cue: "Maximum height — land softly" },
          { name: "Seated Calf Raise", sets: "3", reps: "20", cue: "Full range — soleus focus" },
          { name: "Jump Rope", sets: "3", reps: "90 sec", cue: "Fast feet, stay on balls of feet" },
        ],
        coneDrillLinks: ["Sprint Starts", "5-10-5 Pro Agility"],
        movementPhases: ["acceleration", "landing"],
        sportNote: "Calf complex absorbs and generates force on every jump landing and sprint start." },
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "secondary", activationPercent: 78,
        exercises: [
          { name: "Romanian Deadlift", sets: "3", reps: "10", cue: "Hinge at hips, feel the stretch" },
          { name: "Nordic Hamstring Curl", sets: "3", reps: "6", cue: "Eccentric control is the goal" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility"],
        movementPhases: ["acceleration", "deceleration"],
        sportNote: "Hamstring deceleration capacity prevents ACL injury during hard stops." },
      { muscleId: "tibialis_anterior", muscleName: "Tibialis Anterior", activationLevel: "secondary", activationPercent: 68,
        exercises: [
          { name: "Heel Walks", sets: "3", reps: "20 yards", cue: "Toes up, walk on heels only" },
          { name: "Band Dorsiflexion", sets: "3", reps: "15", cue: "Slow and controlled" },
        ],
        coneDrillLinks: ["Box Drill"],
        movementPhases: ["deceleration", "landing"],
        sportNote: "Ankle dorsiflexion mobility directly affects squat depth and landing mechanics." },
      { muscleId: "abs", muscleName: "Abs / Core", activationLevel: "secondary", activationPercent: 72,
        exercises: [
          { name: "Hollow Hold", sets: "3", reps: "30 sec", cue: "Lower back pressed to floor, arms overhead" },
          { name: "Plank", sets: "3", reps: "45 sec", cue: "Squeeze glutes and abs simultaneously" },
        ],
        coneDrillLinks: ["T-Drill"],
        movementPhases: ["cut", "acceleration"],
        sportNote: "Core stiffness transfers force from lower body to upper body during crossover dribble moves." },
    ]
  },
  {
    id: "basketball_sf",
    name: "Small Forward / Wing",
    description: "Versatile athlete requiring both perimeter quickness and post physicality — needs full-body power.",
    muscleActivations: [
      { muscleId: "major_pec", muscleName: "Major Pec", activationLevel: "primary", activationPercent: 82,
        exercises: [
          { name: "Bench Press", sets: "4", reps: "8", cue: "Control the descent — 3 sec down" },
          { name: "Cable Crossover", sets: "3", reps: "12", cue: "Squeeze at the midline, don't let arms fly back" },
        ],
        coneDrillLinks: [],
        movementPhases: ["rotation"],
        sportNote: "Chest strength powers the push-off in post moves and drives through contact." },
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 92,
        exercises: [
          { name: "Bulgarian Split Squat", sets: "4", reps: "8 each", cue: "Explosive push — drive through front heel" },
          { name: "Goblet Squat", sets: "3", reps: "12", cue: "Elbows inside knees, tall chest" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "L-Drill"],
        movementPhases: ["acceleration", "cut"],
        sportNote: "Wing players need both vertical jump power and lateral cut ability from the quads." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "primary", activationPercent: 88,
        exercises: [
          { name: "Hip Thrust", sets: "4", reps: "10", cue: "Full extension at top, pause 1 second" },
          { name: "Standing Lateral Leg Raise", sets: "3", reps: "15 each", cue: "Slow and controlled — no swinging" },
        ],
        coneDrillLinks: ["Box Drill", "Shuffle Drill"],
        movementPhases: ["cut", "acceleration"],
        sportNote: "Glute strength is the primary driver of vertical jump height for wings." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "secondary", activationPercent: 75,
        exercises: [
          { name: "Jump Rope", sets: "3", reps: "2 min", cue: "Maintain rhythm — don't let heels touch" },
          { name: "Calf Raise", sets: "3", reps: "20", cue: "Full range of motion" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "landing"],
        sportNote: "Calf elasticity powers the push-off for wing players' explosive first step." },
      { muscleId: "oblique", muscleName: "Obliques", activationLevel: "stabilizer", activationPercent: 45,
        exercises: [
          { name: "Pallof Press", sets: "3", reps: "12 each", cue: "Resist rotation — keep hips square" },
        ],
        coneDrillLinks: [],
        movementPhases: ["rotation"],
        sportNote: "Core stability prevents energy leaks during wing player's post moves and drives." },
    ]
  }
];

// ─── SOCCER ───────────────────────────────────────────────────────────────────
const soccerPositions: SportPosition[] = [
  {
    id: "soccer_midfielder",
    name: "Central Midfielder",
    description: "Covers the most ground per game — requires elite aerobic base, repeated sprint capacity, and 360° movement.",
    muscleActivations: [
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 94,
        exercises: [
          { name: "Goblet Squat", sets: "4", reps: "12", cue: "Deep squat — below parallel" },
          { name: "Cable Hip Adductions", sets: "3", reps: "15 each", cue: "Slow return — don't let cable snap" },
          { name: "Leg Press", sets: "3", reps: "15", cue: "Endurance focus — lighter weight, more reps" },
        ],
        coneDrillLinks: ["T-Drill", "5-10-5 Pro Agility", "Box Drill"],
        movementPhases: ["acceleration", "cut", "deceleration"],
        sportNote: "Midfielders perform 1000+ directional changes per match — quad endurance is critical." },
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "primary", activationPercent: 88,
        exercises: [
          { name: "Nordic Hamstring Curl", sets: "3", reps: "8", cue: "Eccentric control is the primary goal" },
          { name: "Romanian Deadlift", sets: "3", reps: "10", cue: "Feel the hamstring stretch at the bottom" },
        ],
        coneDrillLinks: ["Sprint Starts", "5-10-5 Pro Agility"],
        movementPhases: ["acceleration", "deceleration"],
        sportNote: "Hamstring strains are the #1 injury in soccer — Nordic curls are the gold standard prevention." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "primary", activationPercent: 85,
        exercises: [
          { name: "Calf Raise", sets: "4", reps: "20", cue: "Full range — heel all the way down" },
          { name: "Jump Rope", sets: "4", reps: "2 min", cue: "Aerobic pace — build calf endurance" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "cut"],
        sportNote: "Calf endurance (not just strength) is key for midfielders who sprint repeatedly over 90 minutes." },
      { muscleId: "oblique", muscleName: "Obliques", activationLevel: "secondary", activationPercent: 72,
        exercises: [
          { name: "Russian Twist", sets: "3", reps: "20", cue: "Rotate from thoracic spine" },
          { name: "Side Bends", sets: "3", reps: "15 each", cue: "Full lateral flexion range" },
        ],
        coneDrillLinks: ["T-Drill"],
        movementPhases: ["rotation", "cut"],
        sportNote: "Obliques power the torso rotation during passing, shooting, and turning with the ball." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "secondary", activationPercent: 80,
        exercises: [
          { name: "Crossack Squat", sets: "3", reps: "10 each", cue: "Shift weight laterally" },
          { name: "Side Lying Dumbbell Hip Abduction", sets: "3", reps: "15", cue: "Controlled movement" },
        ],
        coneDrillLinks: ["Shuffle Drill", "Box Drill"],
        movementPhases: ["cut", "acceleration"],
        sportNote: "Hip abductor strength prevents groin strains — the #2 injury in soccer." },
    ]
  },
  {
    id: "soccer_striker",
    name: "Striker / Forward",
    description: "Explosive off-the-ball runs, powerful shooting mechanics, and the ability to beat defenders 1v1.",
    muscleActivations: [
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 96,
        exercises: [
          { name: "Bulgarian Split Squat", sets: "4", reps: "8 each", cue: "Explosive push — maximum power" },
          { name: "Leg Extension", sets: "3", reps: "15", cue: "Pause at top for quad isolation" },
        ],
        coneDrillLinks: ["5-10-5 Pro Agility", "Sprint Starts"],
        movementPhases: ["acceleration", "cut"],
        sportNote: "Strikers need maximum quad power for explosive first-step acceleration past defenders." },
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Nordic Hamstring Curl", sets: "3", reps: "6", cue: "Eccentric focus — injury prevention priority" },
          { name: "Romanian Deadlift", sets: "4", reps: "8", cue: "Hinge at hips, feel the stretch" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration"],
        sportNote: "Hamstring power drives top-end sprint speed for strikers making runs in behind." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "secondary", activationPercent: 82,
        exercises: [
          { name: "Jump Squat", sets: "4", reps: "8", cue: "Maximum height — land softly" },
          { name: "Calf Raise", sets: "3", reps: "20", cue: "Full range of motion" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "landing"],
        sportNote: "Calf power contributes to heading ability and explosive first-step acceleration." },
    ]
  }
];

// ─── BASEBALL ─────────────────────────────────────────────────────────────────
const baseballPositions: SportPosition[] = [
  {
    id: "baseball_pitcher",
    name: "Pitcher",
    description: "Demands elite rotational power, shoulder stability, and the ability to generate force from the ground up through the kinetic chain.",
    muscleActivations: [
      { muscleId: "oblique", muscleName: "Obliques", activationLevel: "primary", activationPercent: 98,
        exercises: [
          { name: "Russian Twist", sets: "4", reps: "20", cue: "Rotate from thoracic spine — not just arms" },
          { name: "Bicycle Crunch", sets: "3", reps: "20 each", cue: "Elbow to opposite knee, full rotation" },
          { name: "Side Plank", sets: "3", reps: "60 sec each", cue: "Hips stacked, body in straight line" },
        ],
        coneDrillLinks: ["T-Drill"],
        movementPhases: ["rotation", "throwing"],
        sportNote: "Obliques are the primary power source for rotational velocity in pitching — directly correlates with MPH." },
      { muscleId: "mid_delt", muscleName: "Mid Deltoid", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Lateral Dumbbell Raise", sets: "3", reps: "15", cue: "Slight forward tilt — hits mid delt better" },
          { name: "Barbell Overhead Press", sets: "4", reps: "8", cue: "Core tight, don't arch lower back" },
        ],
        coneDrillLinks: [],
        movementPhases: ["throwing"],
        sportNote: "Deltoid strength and endurance is critical for maintaining arm slot through a full game." },
      { muscleId: "front_delt", muscleName: "Front Deltoid", activationLevel: "primary", activationPercent: 88,
        exercises: [
          { name: "Front Dumbbell Raise", sets: "3", reps: "12", cue: "Controlled — don't swing" },
          { name: "Arnold Press", sets: "3", reps: "10", cue: "Rotate through full range" },
        ],
        coneDrillLinks: [],
        movementPhases: ["throwing"],
        sportNote: "Front delt fires during arm acceleration phase — the fastest part of the pitch." },
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "secondary", activationPercent: 78,
        exercises: [
          { name: "Goblet Squat", sets: "3", reps: "10", cue: "Drive up explosively" },
          { name: "Bulgarian Split Squat", sets: "3", reps: "8 each", cue: "Explosive push from front leg" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "rotation"],
        sportNote: "Leg drive from the stride leg generates 50%+ of pitching velocity through the kinetic chain." },
      { muscleId: "abs", muscleName: "Abs / Core", activationLevel: "primary", activationPercent: 92,
        exercises: [
          { name: "Hollow Hold", sets: "3", reps: "30 sec", cue: "Lower back pressed to floor" },
          { name: "Flutter Kicks", sets: "3", reps: "30 sec", cue: "Lower back stays on floor throughout" },
        ],
        coneDrillLinks: [],
        movementPhases: ["rotation", "throwing"],
        sportNote: "Core stiffness transfers rotational force from hips to shoulder — the foundation of pitching mechanics." },
      { muscleId: "wrist_flexor", muscleName: "Wrist Flexor", activationLevel: "primary", activationPercent: 85,
        exercises: [
          { name: "Wrist Curls", sets: "3", reps: "20", cue: "Full range — let the wrist extend fully at bottom" },
          { name: "Band Wrist Flexion", sets: "3", reps: "15", cue: "Slow and controlled" },
        ],
        coneDrillLinks: [],
        movementPhases: ["throwing"],
        sportNote: "Wrist flexor strength and flexibility is critical for spin rate and pitch movement." },
    ]
  },
  {
    id: "baseball_hitter",
    name: "Hitter / Batter",
    description: "Requires explosive hip rotation, powerful leg drive, and the ability to generate bat speed through the kinetic chain.",
    muscleActivations: [
      { muscleId: "oblique", muscleName: "Obliques", activationLevel: "primary", activationPercent: 96,
        exercises: [
          { name: "Russian Twist", sets: "4", reps: "20", cue: "Rotate from thoracic spine" },
          { name: "Side Bends", sets: "3", reps: "15 each", cue: "Full lateral flexion" },
          { name: "Bicycle Crunch", sets: "3", reps: "20 each", cue: "Full rotation — elbow to knee" },
        ],
        coneDrillLinks: ["T-Drill"],
        movementPhases: ["rotation"],
        sportNote: "Oblique power is the primary driver of bat speed — directly correlates with exit velocity." },
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Goblet Squat", sets: "4", reps: "10", cue: "Explosive concentric" },
          { name: "Bulgarian Split Squat", sets: "3", reps: "8 each", cue: "Drive through front heel" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["rotation", "acceleration"],
        sportNote: "Hip-to-shoulder separation starts with the lower body — quad drive initiates the swing." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "secondary", activationPercent: 82,
        exercises: [
          { name: "Hip Thrust", sets: "4", reps: "10", cue: "Full extension, squeeze at top" },
          { name: "Crossack Squat", sets: "3", reps: "10 each", cue: "Shift weight laterally" },
        ],
        coneDrillLinks: [],
        movementPhases: ["rotation"],
        sportNote: "Glute power drives the hip rotation that generates bat speed." },
    ]
  }
];

// ─── TRACK & FIELD ─────────────────────────────────────────────────────────────
const trackPositions: SportPosition[] = [
  {
    id: "track_sprinter",
    name: "Sprinter (100m / 200m)",
    description: "Pure speed athlete — demands maximum power output, stride frequency, and elastic energy storage in the lower body.",
    muscleActivations: [
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "primary", activationPercent: 98,
        exercises: [
          { name: "Nordic Hamstring Curl", sets: "4", reps: "6", cue: "Eccentric focus — this is the most important exercise for sprinters" },
          { name: "Romanian Deadlift", sets: "4", reps: "6", cue: "Heavy — hinge at hips, bar close to shins" },
          { name: "Glute-Ham Raise", sets: "3", reps: "8", cue: "Full hip extension at top" },
        ],
        coneDrillLinks: ["Sprint Starts", "5-10-5 Pro Agility"],
        movementPhases: ["acceleration"],
        sportNote: "Hamstrings are the #1 power source for top-end sprint speed — and the #1 injury site for sprinters." },
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 95,
        exercises: [
          { name: "Bulgarian Split Squat", sets: "4", reps: "6 each", cue: "Explosive — maximum power output" },
          { name: "Leg Press", sets: "4", reps: "8", cue: "Heavy — drive through full foot" },
          { name: "Goblet Squat", sets: "3", reps: "8", cue: "Explosive concentric" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration"],
        sportNote: "Quad power drives the initial acceleration phase — the first 30m of a sprint." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "primary", activationPercent: 92,
        exercises: [
          { name: "Single-Leg Calf Raise", sets: "4", reps: "20", cue: "Full range — heel below platform" },
          { name: "Jump Rope", sets: "4", reps: "2 min", cue: "Fast feet — maximize stiffness" },
          { name: "Jump Squat", sets: "4", reps: "8", cue: "Maximum height — land on balls of feet" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration"],
        sportNote: "Calf stiffness is the primary determinant of stride frequency — stiffer = faster ground contact." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Hip Thrust", sets: "4", reps: "8", cue: "Heavy — maximum glute activation" },
          { name: "Crossack Squat", sets: "3", reps: "8 each", cue: "Explosive lateral push" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration"],
        sportNote: "Glute power is the primary driver of stride length — the other key variable in sprint speed." },
      { muscleId: "tibialis_anterior", muscleName: "Tibialis Anterior", activationLevel: "secondary", activationPercent: 70,
        exercises: [
          { name: "Heel Walks", sets: "3", reps: "30 yards", cue: "Toes up as high as possible" },
          { name: "Band Dorsiflexion", sets: "3", reps: "20", cue: "Slow eccentric" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration"],
        sportNote: "Dorsiflexion stiffness (ankle lock) is critical for efficient force transfer during ground contact." },
      { muscleId: "abs", muscleName: "Abs / Core", activationLevel: "secondary", activationPercent: 75,
        exercises: [
          { name: "Hollow Hold", sets: "3", reps: "30 sec", cue: "Arms overhead, lower back pressed to floor" },
          { name: "Plank", sets: "3", reps: "45 sec", cue: "Squeeze glutes and abs simultaneously" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration"],
        sportNote: "Core stiffness transfers force from lower to upper body — arm drive is 20% of sprint speed." },
    ]
  },
  {
    id: "track_jumper",
    name: "Long / Triple Jumper",
    description: "Combines sprint speed with explosive vertical and horizontal power — the most athletically demanding track event.",
    muscleActivations: [
      { muscleId: "quad_adductor", muscleName: "Quad & Adductor", activationLevel: "primary", activationPercent: 98,
        exercises: [
          { name: "Bulgarian Split Squat", sets: "4", reps: "6 each", cue: "Explosive — maximum power output" },
          { name: "Leg Extension", sets: "3", reps: "12", cue: "Pause at top for quad isolation" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "landing"],
        sportNote: "Quad power drives the take-off phase — the most critical moment in the jump." },
      { muscleId: "calf", muscleName: "Calf", activationLevel: "primary", activationPercent: 95,
        exercises: [
          { name: "Jump Squat", sets: "4", reps: "8", cue: "Maximum height — land softly" },
          { name: "Single-Leg Calf Raise", sets: "4", reps: "20", cue: "Full range — heel below platform" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "landing"],
        sportNote: "Calf stores and releases elastic energy during the penultimate step — the key to jump distance." },
      { muscleId: "abductors", muscleName: "Abductors / Glutes", activationLevel: "primary", activationPercent: 92,
        exercises: [
          { name: "Hip Thrust", sets: "4", reps: "8", cue: "Heavy — maximum glute activation" },
          { name: "Standing Lateral Leg Raise", sets: "3", reps: "15", cue: "Controlled — no swinging" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "landing"],
        sportNote: "Glute power is the primary driver of horizontal distance in the long jump." },
      { muscleId: "hamstrings", muscleName: "Hamstrings", activationLevel: "primary", activationPercent: 90,
        exercises: [
          { name: "Nordic Hamstring Curl", sets: "3", reps: "6", cue: "Eccentric focus" },
          { name: "Romanian Deadlift", sets: "4", reps: "8", cue: "Heavy — hinge at hips" },
        ],
        coneDrillLinks: ["Sprint Starts"],
        movementPhases: ["acceleration", "landing"],
        sportNote: "Hamstring strength is critical for landing mechanics — preventing knee hyperextension on impact." },
      { muscleId: "oblique", muscleName: "Obliques", activationLevel: "secondary", activationPercent: 68,
        exercises: [
          { name: "Russian Twist", sets: "3", reps: "20", cue: "Rotate fully — touch the floor each side" },
          { name: "Side Plank", sets: "3", reps: "45 sec each", cue: "Hips high — straight line from head to feet" },
        ],
        coneDrillLinks: [],
        movementPhases: ["rotation", "landing"],
        sportNote: "Core rotation stabilizes the jumper's body during flight phase and landing mechanics." },
      { muscleId: "tibialis_anterior", muscleName: "Tibialis Anterior", activationLevel: "stabilizer", activationPercent: 50,
        exercises: [
          { name: "Heel Walks", sets: "3", reps: "30 steps", cue: "Dorsiflexion — toes up throughout" },
          { name: "Band Dorsiflexion", sets: "3", reps: "20", cue: "Full range — slow return" },
        ],
        coneDrillLinks: [],
        movementPhases: ["landing"],
        sportNote: "Tibialis anterior controls ankle dorsiflexion on landing — critical for absorbing jump impact safely." },
    ]
  }
];

// ─── MASTER SPORT FIGURES ARRAY ────────────────────────────────────────────────
export const SPORT_FIGURES: SportFigure[] = [
  {
    id: "football",
    name: "Football",
    icon: "🏈",
    color: "#8B4513",
    accentColor: "#D4A017",
    description: "American football demands explosive multi-directional speed, contact absorption, and position-specific athletic profiles.",
    keyMovements: ["Backpedal-to-sprint", "Plant-and-cut", "Explosive first step", "Contact absorption", "Route running"],
    positions: footballPositions
  },
  {
    id: "basketball",
    name: "Basketball",
    icon: "🏀",
    color: "#FF6B35",
    accentColor: "#FFA500",
    description: "Basketball requires elite lateral quickness, repeated vertical jumping, and the ability to change direction at full speed.",
    keyMovements: ["Lateral shuffle", "First-step explosion", "Vertical jump", "Crossover cut", "Post pivot"],
    positions: basketballPositions
  },
  {
    id: "soccer",
    name: "Soccer",
    icon: "⚽",
    color: "#2E8B57",
    accentColor: "#32CD32",
    description: "Soccer demands the highest aerobic capacity of any team sport combined with repeated sprint ability and 360° movement.",
    keyMovements: ["Repeated sprints", "360° turns", "Shooting mechanics", "Header jump", "Defensive tracking"],
    positions: soccerPositions
  },
  {
    id: "baseball",
    name: "Baseball",
    icon: "⚾",
    color: "#1C3A6E",
    accentColor: "#C0392B",
    description: "Baseball is a rotational power sport — pitching and hitting both demand elite kinetic chain efficiency from ground to fingertips.",
    keyMovements: ["Hip-to-shoulder separation", "Arm acceleration", "Stride mechanics", "Base running", "Fielding dive"],
    positions: baseballPositions
  },
  {
    id: "track",
    name: "Track & Field",
    icon: "🏃",
    color: "#6A0DAD",
    accentColor: "#FFD700",
    description: "Track & field sprinting and jumping represent the purest expression of human speed and power — every muscle must fire optimally.",
    keyMovements: ["Block start", "Acceleration phase", "Maximum velocity", "Penultimate step", "Landing mechanics"],
    positions: trackPositions
  }
];

// ─── HELPERS ───────────────────────────────────────────────────────────────────
export function getSportById(id: string): SportFigure | undefined {
  return SPORT_FIGURES.find(s => s.id === id);
}

export function getPositionById(sportId: string, positionId: string): SportPosition | undefined {
  const sport = getSportById(sportId);
  return sport?.positions.find(p => p.id === positionId);
}

export function getMuscleActivation(sportId: string, positionId: string, muscleId: string): MuscleActivation | undefined {
  const position = getPositionById(sportId, positionId);
  return position?.muscleActivations.find(m => m.muscleId === muscleId);
}

export function getPrimaryMuscles(sportId: string, positionId: string): MuscleActivation[] {
  const position = getPositionById(sportId, positionId);
  return position?.muscleActivations.filter(m => m.activationLevel === "primary") ?? [];
}

export function getMusclesByPhase(sportId: string, positionId: string, phase: MovementPhase): MuscleActivation[] {
  const position = getPositionById(sportId, positionId);
  return position?.muscleActivations.filter(m => m.movementPhases.includes(phase)) ?? [];
}
