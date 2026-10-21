// ============================================================
// equipmentData.ts -- Training Equipment & Progression System
// Equipment: Hurdles, Agility Ladder, Resistance Bands, Sled, Prowler
// Progression: Beginner -> Intermediate -> Advanced -> Elite
// ============================================================

export type EquipmentType = "hurdles" | "ladder" | "bands" | "sled" | "prowler";
export type ProgressionLevel = "Beginner" | "Intermediate" | "Advanced" | "Elite";

export interface Equipment {
  id: EquipmentType;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  description: string;
  benefits: string[];
  coachingCues: string[];
  loadOptions: string[];
}

export interface EquipmentOverlayItem {
  type: "hurdle" | "ladder-rung" | "band-anchor" | "sled-start" | "prowler-start";
  x: number;
  y: number;
  rotation?: number;
}

export interface EquipmentOverlay {
  drillId: string;
  equipment: EquipmentType;
  positions: EquipmentOverlayItem[];
}

export interface DrillEquipmentCombo {
  level: ProgressionLevel;
  equipment: EquipmentType[];
  description: string;
  benefit: string;
}

export interface DrillEquipmentCombos {
  drillId: string;
  combos: DrillEquipmentCombo[];
}

export interface DaySchedule {
  day: string;
  focus: string;
  drillIds: string[];
  equipment: EquipmentType[];
  notes: string;
}

export interface ProgressionPlan {
  level: ProgressionLevel;
  description: string;
  weeklyVolume: string;
  restBetweenReps: string;
  restBetweenDrills: string;
  setsPerDrill: number;
  repsPerSet: number;
  equipmentRecommendations: EquipmentType[];
  drillIds: string[];
  weeklySchedule: DaySchedule[];
}

// -- EQUIPMENT CATALOG --------------------------------------

export const EQUIPMENT_CATALOG: Equipment[] = [
  {
    id: "hurdles",
    name: "Speed Hurdles",
    shortName: "Hurdles",
    icon: "🏃",
    color: "#F59E0B",
    description:
      "Mini speed hurdles (6-12 inch) placed between cones to enforce high knee drive and quick ground contact. Develops stride pattern and hip flexor power.",
    benefits: [
      "Improves hip flexor strength and range of motion",
      "Enforces high knee drive mechanics",
      "Develops rapid ground contact and foot strike",
      "Increases stride frequency and power",
    ],
    coachingCues: [
      "Drive knees above hurdle height -- don't shuffle under",
      "Land on the ball of the foot, not the heel",
      "Keep arms pumping in opposition to legs",
      "Eyes forward -- don't look down at hurdles",
      "Minimize ground contact time between hurdles",
    ],
    loadOptions: ["6-inch", "9-inch", "12-inch", "15-inch", "18-inch"],
  },
  {
    id: "ladder",
    name: "Agility Ladder",
    shortName: "Ladder",
    icon: "🪜",
    color: "#3B82F6",
    description:
      "Flat agility ladder placed along the drill path to develop foot speed, coordination, and proprioception. Multiple footwork patterns available.",
    benefits: [
      "Develops rapid foot speed and coordination",
      "Improves neuromuscular efficiency",
      "Builds proprioception and body awareness",
      "Teaches precise foot placement under fatigue",
    ],
    coachingCues: [
      "Stay on the balls of your feet throughout",
      "Keep hips low and knees slightly bent",
      "Arms should match leg rhythm -- don't let them freeze",
      "Eyes up -- trust your feet, not your eyes",
      "Accelerate out of the last rung at full speed",
    ],
    loadOptions: [
      "1-in, 1-out",
      "2-in, 2-out",
      "Ickey Shuffle",
      "Ali Shuffle",
      "Lateral Hop",
    ],
  },
  {
    id: "bands",
    name: "Resistance Bands",
    shortName: "Bands",
    icon: "🔴",
    color: "#EF4444",
    description:
      "Elastic resistance bands anchored to a post or partner, worn around the waist or ankles. Adds horizontal or lateral resistance to develop acceleration mechanics.",
    benefits: [
      "Overloads acceleration and deceleration phases",
      "Develops hip extension power",
      "Improves change of direction strength",
      "Trains resisted sprint mechanics",
    ],
    coachingCues: [
      "Lean into the band -- don't fight it upright",
      "Drive elbows back aggressively to overcome resistance",
      "Short, powerful ground contacts -- don't overstride",
      "Maintain forward shin angle on first steps",
      "On release, immediately accelerate to top speed",
    ],
    loadOptions: [
      "Light (10-15 lbs)",
      "Medium (20-30 lbs)",
      "Heavy (35-50 lbs)",
      "Variable (partner-held)",
    ],
  },
  {
    id: "sled",
    name: "Sprint Sled",
    shortName: "Sled",
    icon: "🛷",
    color: "#8B5CF6",
    description:
      "Weighted sled pushed or pulled during linear and multi-directional drills. Develops explosive power, acceleration mechanics, and posterior chain strength.",
    benefits: [
      "Builds explosive acceleration power",
      "Develops posterior chain strength (glutes, hamstrings)",
      "Reinforces forward lean and drive mechanics",
      "Increases ground force production",
    ],
    coachingCues: [
      "Maintain 45deg forward lean -- body as one unit",
      "Drive through the ground, not into it",
      "Full hip extension on every push step",
      "Short, powerful strides -- not long shuffling steps",
      "Keep head neutral -- don't look up or down",
    ],
    loadOptions: [
      "10% BW (Speed)",
      "20% BW (Power-Speed)",
      "30% BW (Strength-Speed)",
      "40% BW (Max Strength)",
      "50%+ BW (Overload)",
    ],
  },
  {
    id: "prowler",
    name: "Prowler Push",
    shortName: "Prowler",
    icon: "💪",
    color: "#10B981",
    description:
      "Low-profile sled pushed with high or low handles. Develops full-body power, conditioning, and drive mechanics for explosive first-step acceleration.",
    benefits: [
      "Total body power development",
      "Metabolic conditioning and lactate threshold",
      "Hip drive and triple extension mechanics",
      "Develops mental toughness under fatigue",
    ],
    coachingCues: [
      "Low handles: max forward lean, drive through hips",
      "High handles: more upright, focus on leg drive",
      "Push through the ground -- imagine pushing the earth away",
      "Breathe rhythmically -- exhale on each push",
      "Maintain consistent stride length throughout",
    ],
    loadOptions: [
      "Empty (Speed)",
      "25 lbs (Light)",
      "45 lbs (Moderate)",
      "90 lbs (Heavy)",
      "135+ lbs (Max)",
    ],
  },
];

// -- EQUIPMENT OVERLAYS (per drill) ------------------------

export const EQUIPMENT_OVERLAYS: EquipmentOverlay[] = [
  // 5-10-5 Shuttle -- Hurdles between cones
  {
    drillId: "5-10-5",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 30, y: 50, rotation: 90 },
      { type: "hurdle", x: 50, y: 50, rotation: 90 },
      { type: "hurdle", x: 70, y: 50, rotation: 90 },
    ],
  },
  // 5-10-5 Shuttle -- Ladder along path
  {
    drillId: "5-10-5",
    equipment: "ladder",
    positions: [
      { type: "ladder-rung", x: 25, y: 50 },
      { type: "ladder-rung", x: 33, y: 50 },
      { type: "ladder-rung", x: 41, y: 50 },
      { type: "ladder-rung", x: 49, y: 50 },
      { type: "ladder-rung", x: 57, y: 50 },
      { type: "ladder-rung", x: 65, y: 50 },
    ],
  },
  // 5-10-5 Shuttle -- Sled
  {
    drillId: "5-10-5",
    equipment: "sled",
    positions: [{ type: "sled-start", x: 50, y: 50 }],
  },
  // 5-10-5 Shuttle -- Bands
  {
    drillId: "5-10-5",
    equipment: "bands",
    positions: [{ type: "band-anchor", x: 50, y: 70 }],
  },
  // L-Drill -- Hurdles
  {
    drillId: "l-drill",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 20, y: 75, rotation: 0 },
      { type: "hurdle", x: 20, y: 55, rotation: 0 },
      { type: "hurdle", x: 40, y: 30, rotation: 90 },
    ],
  },
  // L-Drill -- Ladder
  {
    drillId: "l-drill",
    equipment: "ladder",
    positions: [
      { type: "ladder-rung", x: 20, y: 72 },
      { type: "ladder-rung", x: 20, y: 62 },
      { type: "ladder-rung", x: 20, y: 52 },
      { type: "ladder-rung", x: 20, y: 42 },
    ],
  },
  // L-Drill -- Prowler
  {
    drillId: "l-drill",
    equipment: "prowler",
    positions: [{ type: "prowler-start", x: 20, y: 80 }],
  },
  // T-Drill -- Hurdles
  {
    drillId: "t-drill",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 50, y: 70, rotation: 0 },
      { type: "hurdle", x: 30, y: 30, rotation: 90 },
      { type: "hurdle", x: 50, y: 30, rotation: 90 },
      { type: "hurdle", x: 70, y: 30, rotation: 90 },
    ],
  },
  // T-Drill -- Ladder
  {
    drillId: "t-drill",
    equipment: "ladder",
    positions: [
      { type: "ladder-rung", x: 50, y: 65 },
      { type: "ladder-rung", x: 50, y: 55 },
      { type: "ladder-rung", x: 50, y: 45 },
      { type: "ladder-rung", x: 50, y: 35 },
    ],
  },
  // T-Drill -- Bands
  {
    drillId: "t-drill",
    equipment: "bands",
    positions: [{ type: "band-anchor", x: 50, y: 85 }],
  },
  // Illinois Agility -- Hurdles
  {
    drillId: "illinois",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 50, y: 30, rotation: 0 },
      { type: "hurdle", x: 50, y: 50, rotation: 0 },
      { type: "hurdle", x: 50, y: 70, rotation: 0 },
    ],
  },
  // Illinois Agility -- Ladder
  {
    drillId: "illinois",
    equipment: "ladder",
    positions: [
      { type: "ladder-rung", x: 20, y: 20 },
      { type: "ladder-rung", x: 20, y: 30 },
      { type: "ladder-rung", x: 20, y: 40 },
    ],
  },
  // Illinois Agility -- Sled
  {
    drillId: "illinois",
    equipment: "sled",
    positions: [{ type: "sled-start", x: 20, y: 80 }],
  },
  // Box Drill -- Hurdles
  {
    drillId: "box-drill",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 30, y: 40, rotation: 45 },
      { type: "hurdle", x: 70, y: 40, rotation: 135 },
      { type: "hurdle", x: 30, y: 70, rotation: 315 },
      { type: "hurdle", x: 70, y: 70, rotation: 225 },
    ],
  },
  // Box Drill -- Ladder
  {
    drillId: "box-drill",
    equipment: "ladder",
    positions: [
      { type: "ladder-rung", x: 30, y: 45 },
      { type: "ladder-rung", x: 40, y: 45 },
      { type: "ladder-rung", x: 50, y: 45 },
      { type: "ladder-rung", x: 60, y: 45 },
    ],
  },
  // Box Drill -- Bands
  {
    drillId: "box-drill",
    equipment: "bands",
    positions: [{ type: "band-anchor", x: 50, y: 85 }],
  },
  // Star Drill -- Hurdles
  {
    drillId: "star-drill",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 35, y: 35, rotation: 45 },
      { type: "hurdle", x: 65, y: 35, rotation: 135 },
      { type: "hurdle", x: 35, y: 65, rotation: 315 },
      { type: "hurdle", x: 65, y: 65, rotation: 225 },
    ],
  },
  // Star Drill -- Bands
  {
    drillId: "star-drill",
    equipment: "bands",
    positions: [{ type: "band-anchor", x: 50, y: 50 }],
  },
  // W-Drill -- Hurdles
  {
    drillId: "w-drill",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 22, y: 55, rotation: 90 },
      { type: "hurdle", x: 38, y: 55, rotation: 90 },
      { type: "hurdle", x: 54, y: 55, rotation: 90 },
      { type: "hurdle", x: 70, y: 55, rotation: 90 },
    ],
  },
  // W-Drill -- Ladder
  {
    drillId: "w-drill",
    equipment: "ladder",
    positions: [
      { type: "ladder-rung", x: 20, y: 75 },
      { type: "ladder-rung", x: 28, y: 75 },
      { type: "ladder-rung", x: 36, y: 75 },
      { type: "ladder-rung", x: 44, y: 75 },
    ],
  },
  // 4-Corner -- Prowler
  {
    drillId: "4-corner",
    equipment: "prowler",
    positions: [{ type: "prowler-start", x: 30, y: 70 }],
  },
  // 4-Corner -- Sled
  {
    drillId: "4-corner",
    equipment: "sled",
    positions: [{ type: "sled-start", x: 30, y: 70 }],
  },
  // 4-Corner -- Bands
  {
    drillId: "4-corner",
    equipment: "bands",
    positions: [{ type: "band-anchor", x: 50, y: 85 }],
  },
  // Nebraska -- Hurdles
  {
    drillId: "nebraska",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 20, y: 50, rotation: 90 },
      { type: "hurdle", x: 40, y: 50, rotation: 90 },
      { type: "hurdle", x: 60, y: 50, rotation: 90 },
      { type: "hurdle", x: 80, y: 50, rotation: 90 },
    ],
  },
  // Nebraska -- Sled
  {
    drillId: "nebraska",
    equipment: "sled",
    positions: [{ type: "sled-start", x: 15, y: 50 }],
  },
  // Z-Drill -- Hurdles
  {
    drillId: "z-drill",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 30, y: 40, rotation: 45 },
      { type: "hurdle", x: 50, y: 55, rotation: 0 },
      { type: "hurdle", x: 70, y: 70, rotation: 315 },
    ],
  },
  // Soccer Slalom -- Hurdles
  {
    drillId: "soccer-slalom",
    equipment: "hurdles",
    positions: [
      { type: "hurdle", x: 20, y: 25, rotation: 0 },
      { type: "hurdle", x: 40, y: 25, rotation: 0 },
      { type: "hurdle", x: 60, y: 25, rotation: 0 },
      { type: "hurdle", x: 80, y: 25, rotation: 0 },
    ],
  },
  // Soccer Slalom -- Ladder
  {
    drillId: "soccer-slalom",
    equipment: "ladder",
    positions: [
      { type: "ladder-rung", x: 20, y: 75 },
      { type: "ladder-rung", x: 30, y: 75 },
      { type: "ladder-rung", x: 40, y: 75 },
      { type: "ladder-rung", x: 50, y: 75 },
      { type: "ladder-rung", x: 60, y: 75 },
    ],
  },
];

// -- DRILL-EQUIPMENT COMBOS ---------------------------------

export const DRILL_EQUIPMENT_COMBOS: DrillEquipmentCombos[] = [
  {
    drillId: "5-10-5",
    combos: [
      { level: "Beginner", equipment: [], description: "Bodyweight only -- master the pattern", benefit: "Technique" },
      { level: "Intermediate", equipment: ["ladder"], description: "Ladder approach -- foot speed focus", benefit: "Coordination" },
      { level: "Advanced", equipment: ["hurdles", "bands"], description: "Hurdles + bands -- power & drive", benefit: "Power" },
      { level: "Elite", equipment: ["sled", "bands"], description: "Sled push + bands -- max overload", benefit: "Strength-Speed" },
    ],
  },
  {
    drillId: "l-drill",
    combos: [
      { level: "Beginner", equipment: [], description: "Bodyweight -- learn the L pattern", benefit: "Technique" },
      { level: "Intermediate", equipment: ["ladder"], description: "Ladder entry -- foot speed", benefit: "Coordination" },
      { level: "Advanced", equipment: ["hurdles", "bands"], description: "Hurdles + resistance bands", benefit: "Power" },
      { level: "Elite", equipment: ["prowler", "bands"], description: "Prowler push + bands -- elite load", benefit: "Max Power" },
    ],
  },
  {
    drillId: "t-drill",
    combos: [
      { level: "Beginner", equipment: [], description: "Bodyweight -- T-pattern mastery", benefit: "Technique" },
      { level: "Intermediate", equipment: ["ladder"], description: "Ladder stem -- foot speed", benefit: "Coordination" },
      { level: "Advanced", equipment: ["bands"], description: "Resistance bands -- lateral power", benefit: "Power" },
      { level: "Elite", equipment: ["hurdles", "bands"], description: "Hurdles + bands -- full overload", benefit: "Elite COD" },
    ],
  },
  {
    drillId: "illinois",
    combos: [
      { level: "Beginner", equipment: [], description: "Bodyweight -- learn the weave", benefit: "Technique" },
      { level: "Intermediate", equipment: ["hurdles"], description: "Hurdles through weave cones", benefit: "Coordination" },
      { level: "Advanced", equipment: ["hurdles", "bands"], description: "Hurdles + bands -- full load", benefit: "Power" },
      { level: "Elite", equipment: ["sled", "hurdles"], description: "Sled + hurdles -- max complexity", benefit: "Elite Agility" },
    ],
  },
  {
    drillId: "box-drill",
    combos: [
      { level: "Beginner", equipment: [], description: "Bodyweight box pattern", benefit: "Technique" },
      { level: "Intermediate", equipment: ["ladder"], description: "Ladder along box sides", benefit: "Foot Speed" },
      { level: "Advanced", equipment: ["hurdles", "bands"], description: "Hurdles at corners + bands", benefit: "Power" },
      { level: "Elite", equipment: ["hurdles", "bands", "ladder"], description: "Full equipment overload", benefit: "Elite" },
    ],
  },
  {
    drillId: "star-drill",
    combos: [
      { level: "Beginner", equipment: [], description: "Bodyweight star pattern", benefit: "Technique" },
      { level: "Intermediate", equipment: ["hurdles"], description: "Hurdles between points", benefit: "Coordination" },
      { level: "Advanced", equipment: ["bands"], description: "Resistance bands from center", benefit: "Power" },
      { level: "Elite", equipment: ["hurdles", "bands"], description: "Hurdles + center band anchor", benefit: "Elite COD" },
    ],
  },
];

// -- PROGRESSION PLANS -------------------------------------

export const PROGRESSION_PLANS: ProgressionPlan[] = [
  {
    level: "Beginner",
    description:
      "Foundation phase focusing on movement pattern mastery, body awareness, and basic change of direction mechanics. No external load -- perfect technique before adding resistance.",
    weeklyVolume: "2-3 sessions/week",
    restBetweenReps: "60-90 sec",
    restBetweenDrills: "3-4 min",
    setsPerDrill: 2,
    repsPerSet: 3,
    equipmentRecommendations: [],
    drillIds: ["5-10-5", "t-drill", "box-drill", "l-drill", "4-corner"],
    weeklySchedule: [
      {
        day: "Monday",
        focus: "Linear COD",
        drillIds: ["5-10-5", "nebraska"],
        equipment: [],
        notes: "Focus on deceleration mechanics and planting foot technique. Walk through each drill before full speed.",
      },
      {
        day: "Wednesday",
        focus: "Multi-Directional",
        drillIds: ["t-drill", "box-drill"],
        equipment: [],
        notes: "Emphasize hip rotation and crossover steps. Mirror the pattern both directions.",
      },
      {
        day: "Friday",
        focus: "Agility Patterns",
        drillIds: ["l-drill", "4-corner"],
        equipment: [],
        notes: "Introduce the L-drill pattern. Focus on tight turns around cones.",
      },
    ],
  },
  {
    level: "Intermediate",
    description:
      "Development phase adding foot speed tools (agility ladder) and basic hurdle work. Athletes should demonstrate clean mechanics before progressing. Introduces sport-specific patterns.",
    weeklyVolume: "3 sessions/week",
    restBetweenReps: "45-60 sec",
    restBetweenDrills: "2-3 min",
    setsPerDrill: 3,
    repsPerSet: 4,
    equipmentRecommendations: ["ladder", "hurdles"],
    drillIds: ["5-10-5", "t-drill", "illinois", "l-drill", "w-drill", "z-drill", "box-drill"],
    weeklySchedule: [
      {
        day: "Monday",
        focus: "Speed + Foot Work",
        drillIds: ["5-10-5", "w-drill"],
        equipment: ["ladder"],
        notes: "Ladder warm-up (2 passes), then transition to full drill. Increase pace each set.",
      },
      {
        day: "Wednesday",
        focus: "Agility + Hurdles",
        drillIds: ["illinois", "t-drill"],
        equipment: ["hurdles"],
        notes: "Place 6-inch hurdles between weave cones. Focus on knee drive over hurdles.",
      },
      {
        day: "Friday",
        focus: "Complex Patterns",
        drillIds: ["l-drill", "z-drill", "box-drill"],
        equipment: ["ladder", "hurdles"],
        notes: "Combine ladder entry with hurdle exits. Time each rep and aim for consistency.",
      },
    ],
  },
  {
    level: "Advanced",
    description:
      "Performance phase integrating resistance bands and sled work. Athletes develop explosive power through overloaded COD patterns. High intensity with full recovery between sets.",
    weeklyVolume: "3-4 sessions/week",
    restBetweenReps: "30-45 sec",
    restBetweenDrills: "2 min",
    setsPerDrill: 4,
    repsPerSet: 4,
    equipmentRecommendations: ["bands", "sled", "hurdles"],
    drillIds: ["5-10-5", "illinois", "l-drill", "t-drill", "star-drill", "nebraska", "soccer-slalom", "tennis-spider"],
    weeklySchedule: [
      {
        day: "Monday",
        focus: "Resisted Speed",
        drillIds: ["5-10-5", "nebraska"],
        equipment: ["bands", "sled"],
        notes: "Resisted sets (bands) alternated with free sets. 10% BW sled for speed sets.",
      },
      {
        day: "Tuesday",
        focus: "Hurdle Agility",
        drillIds: ["illinois", "star-drill"],
        equipment: ["hurdles", "bands"],
        notes: "9-inch hurdles. Bands for lateral resistance on star drill. Full speed every rep.",
      },
      {
        day: "Thursday",
        focus: "Sport-Specific",
        drillIds: ["soccer-slalom", "tennis-spider", "l-drill"],
        equipment: ["hurdles"],
        notes: "Sport-specific patterns with hurdle integration. Compete against your best time.",
      },
      {
        day: "Saturday",
        focus: "Power Complex",
        drillIds: ["t-drill", "box-drill"],
        equipment: ["sled", "bands"],
        notes: "Sled push into immediate COD drill. Contrast method: heavy -> light -> free.",
      },
    ],
  },
  {
    level: "Elite",
    description:
      "Peak performance phase with maximum equipment complexity. Prowler pushes, heavy sled loads, and multi-equipment combinations develop elite-level power, speed, and conditioning.",
    weeklyVolume: "4-5 sessions/week",
    restBetweenReps: "20-30 sec",
    restBetweenDrills: "90 sec",
    setsPerDrill: 5,
    repsPerSet: 5,
    equipmentRecommendations: ["prowler", "sled", "bands", "hurdles", "ladder"],
    drillIds: ["5-10-5", "l-drill", "illinois", "t-drill", "star-drill", "w-drill", "z-drill", "nebraska", "soccer-slalom", "tennis-spider", "cloverleaf", "x-drill"],
    weeklySchedule: [
      {
        day: "Monday",
        focus: "Max Power",
        drillIds: ["5-10-5", "l-drill"],
        equipment: ["prowler", "bands"],
        notes: "Prowler push (45 lbs) into immediate 5-10-5. Bands for resisted L-drill. Max effort every rep.",
      },
      {
        day: "Tuesday",
        focus: "Speed-Strength",
        drillIds: ["illinois", "nebraska"],
        equipment: ["sled", "hurdles"],
        notes: "Heavy sled (30% BW) + hurdles. Contrast: sled set -> free set -> time trial.",
      },
      {
        day: "Wednesday",
        focus: "Active Recovery",
        drillIds: ["box-drill", "4-corner"],
        equipment: ["ladder"],
        notes: "60% intensity. Ladder footwork patterns. Focus on technique and body control.",
      },
      {
        day: "Thursday",
        focus: "Complex Agility",
        drillIds: ["star-drill", "cloverleaf", "x-drill"],
        equipment: ["hurdles", "bands", "ladder"],
        notes: "Full equipment complex. Ladder entry -> hurdles -> band resistance. Elite conditioning.",
      },
      {
        day: "Saturday",
        focus: "Competition Prep",
        drillIds: ["5-10-5", "t-drill", "illinois", "l-drill"],
        equipment: ["bands"],
        notes: "Game-speed reps. Light bands only. Time every rep. Compete against personal bests.",
      },
    ],
  },
];
