// ============================================================
// CONE DRILL BUILDER -- Drill Data Library
// All cone change of direction drills with cone positions,
// athlete paths, sport tags, and coaching points
// ============================================================

export type Sport =
  | "All Sports"
  | "Football"
  | "Soccer"
  | "Basketball"
  | "Baseball"
  | "Tennis"
  | "Hockey"
  | "Lacrosse"
  | "Rugby"
  | "Track & Field";

export type MovementType =
  | "Sprint"
  | "Backpedal"
  | "Shuffle"
  | "Crossover"
  | "Carioca"
  | "Drop Step";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface ConePosition {
  id: string;
  x: number; // 0-100 percent of canvas width
  y: number; // 0-100 percent of canvas height
  label: string;
}

export interface PathSegment {
  from: string; // cone id or "start"
  to: string;   // cone id
  movement: MovementType;
  direction?: "forward" | "backward" | "lateral-left" | "lateral-right";
}

export interface Drill {
  id: string;
  name: string;
  shortName: string;
  category: string;
  sports: Sport[];
  difficulty: Difficulty;
  cones: ConePosition[];
  path: PathSegment[];
  startCone: string;
  description: string;
  coachingPoints: string[];
  metrics: {
    totalDistance: string;
    coneCount: number;
    directionChanges: number;
    estimatedTime: string;
  };
  fieldDimensions: string;
  color: string; // accent color for this drill
}

// ============================================================
// DRILL LIBRARY -- 20 drills across all sports
// Canvas coordinate system: 0,0 = top-left, 100,100 = bottom-right
// ============================================================

export const DRILLS: Drill[] = [
  // ---------------------------------------------------------
  // 1. PRO AGILITY (5-10-5 Shuttle)
  // ---------------------------------------------------------
  {
    id: "pro-agility-5-10-5",
    name: "Pro Agility Shuttle (5-10-5)",
    shortName: "5-10-5",
    category: "Linear Shuttle",
    sports: ["Football", "Basketball", "Soccer", "Baseball", "Hockey", "Lacrosse", "Rugby"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 20, y: 50, label: "A" },
      { id: "B", x: 50, y: 50, label: "B (Start)" },
      { id: "C", x: 80, y: 50, label: "C" },
    ],
    path: [
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
      { from: "A", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "B",
    description:
      "The gold standard combine drill. Start straddling the middle cone, sprint 5 yards to one side, touch the line, sprint 10 yards to the opposite side, touch, then sprint 5 yards back through the middle.",
    coachingPoints: [
      "Stay low in athletic stance at the start",
      "Touch the line with your hand -- don't just reach with your foot",
      "Plant your outside foot and drive off it to change direction",
      "Keep your hips low through every direction change",
      "Lean into the first step of each sprint",
    ],
    metrics: {
      totalDistance: "20 yards",
      coneCount: 3,
      directionChanges: 2,
      estimatedTime: "4.2-5.0 sec",
    },
    fieldDimensions: "10 yards wide",
    color: "#AAFF00",
  },

  // ---------------------------------------------------------
  // 2. L-DRILL (3-Cone Drill)
  // ---------------------------------------------------------
  {
    id: "l-drill-3-cone",
    name: "L-Drill (3-Cone)",
    shortName: "L-Drill",
    category: "L-Shape",
    sports: ["Football", "Basketball", "Soccer", "Lacrosse", "Rugby"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 30, y: 70, label: "A (Start)" },
      { id: "B", x: 30, y: 35, label: "B" },
      { id: "C", x: 60, y: 35, label: "C" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "A", movement: "Sprint", direction: "backward" },
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Sprint", direction: "backward" },
    ],
    startCone: "A",
    description:
      "The NFL Combine L-Drill tests the ability to change direction in a tight space. Sprint 5 yards, come back, then navigate the L-shape around all three cones.",
    coachingPoints: [
      "Touch cone A with your hand on the first return",
      "Stay tight around each cone -- don't round the corners",
      "Use a crossover step when turning around cone B",
      "Accelerate out of each cut immediately",
      "Keep your eyes up and body low",
    ],
    metrics: {
      totalDistance: "30 yards",
      coneCount: 3,
      directionChanges: 5,
      estimatedTime: "6.5-8.0 sec",
    },
    fieldDimensions: "5 x 5 yards",
    color: "#FF6B35",
  },

  // ---------------------------------------------------------
  // 3. T-DRILL
  // ---------------------------------------------------------
  {
    id: "t-drill",
    name: "T-Drill",
    shortName: "T-Drill",
    category: "T-Shape",
    sports: ["Football", "Basketball", "Soccer", "Tennis", "Hockey", "Baseball", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 50, y: 75, label: "A (Start)" },
      { id: "B", x: 50, y: 35, label: "B" },
      { id: "C", x: 20, y: 35, label: "C" },
      { id: "D", x: 80, y: 35, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Shuffle", direction: "lateral-left" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-right" },
      { from: "D", to: "B", movement: "Shuffle", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "A classic multi-directional agility test. Sprint forward to the top of the T, shuffle left and right across the bar, then backpedal to the start.",
    coachingPoints: [
      "Never cross your feet during the lateral shuffle",
      "Touch each cone with your hand",
      "Keep your hips square and face forward during shuffles",
      "Backpedal -- do not turn and run back",
      "Stay in a low athletic position throughout",
    ],
    metrics: {
      totalDistance: "40 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "8.0-10.0 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#4ECDC4",
  },

  // ---------------------------------------------------------
  // 4. ILLINOIS AGILITY TEST
  // ---------------------------------------------------------
  {
    id: "illinois-agility",
    name: "Illinois Agility Test",
    shortName: "Illinois",
    category: "Slalom",
    sports: ["Soccer", "Rugby", "Hockey", "Football", "Basketball", "Lacrosse"],
    difficulty: "Advanced",
    cones: [
      { id: "S", x: 15, y: 85, label: "Start" },
      { id: "F", x: 15, y: 15, label: "Finish" },
      { id: "T", x: 85, y: 85, label: "Turn" },
      { id: "T2", x: 85, y: 15, label: "Turn" },
      { id: "M1", x: 50, y: 72, label: "1" },
      { id: "M2", x: 50, y: 57, label: "2" },
      { id: "M3", x: 50, y: 43, label: "3" },
      { id: "M4", x: 50, y: 28, label: "4" },
    ],
    path: [
      { from: "S", to: "T", movement: "Sprint", direction: "lateral-right" },
      { from: "T", to: "T2", movement: "Sprint", direction: "forward" },
      { from: "T2", to: "M1", movement: "Sprint", direction: "lateral-left" },
      { from: "M1", to: "M2", movement: "Sprint", direction: "forward" },
      { from: "M2", to: "M3", movement: "Sprint", direction: "backward" },
      { from: "M3", to: "M4", movement: "Sprint", direction: "forward" },
      { from: "M4", to: "F", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "S",
    description:
      "A comprehensive agility test used worldwide. Combines straight sprinting with slalom weaving through central cones. Measures overall agility and change of direction speed.",
    coachingPoints: [
      "Start lying face down at cone S",
      "Sprint the outer rectangle before weaving the middle cones",
      "Weave tightly around each middle cone",
      "Maintain maximum speed through the slalom section",
      "Drive hard off each foot plant",
    ],
    metrics: {
      totalDistance: "~60 meters",
      coneCount: 8,
      directionChanges: 7,
      estimatedTime: "15-18 sec",
    },
    fieldDimensions: "10 x 5 meters",
    color: "#A855F7",
  },

  // ---------------------------------------------------------
  // 5. X-DRILL
  // ---------------------------------------------------------
  {
    id: "x-drill",
    name: "X-Drill",
    shortName: "X-Drill",
    category: "Diagonal",
    sports: ["Football", "Basketball", "Soccer", "Tennis", "Baseball"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 20, y: 75, label: "A (Start)" },
      { id: "B", x: 80, y: 75, label: "B" },
      { id: "C", x: 80, y: 25, label: "C" },
      { id: "D", x: 20, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "B", movement: "Shuffle", direction: "lateral-left" },
      { from: "B", to: "D", movement: "Backpedal", direction: "backward" },
      { from: "D", to: "A", movement: "Shuffle", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "The X-Drill combines diagonal sprinting, lateral shuffling, and backpedaling in a square pattern. Excellent for multi-directional athletes.",
    coachingPoints: [
      "Sprint diagonally across the square on the first cut",
      "Transition smoothly between movement types",
      "Keep hips low and square during shuffles",
      "Drive your arms when changing direction",
      "React to coach's signal for direction variation",
    ],
    metrics: {
      totalDistance: "~50 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "10-14 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#F59E0B",
  },

  // ---------------------------------------------------------
  // 6. CLOVERLEAF DRILL
  // ---------------------------------------------------------
  {
    id: "cloverleaf",
    name: "Cloverleaf Drill",
    shortName: "Cloverleaf",
    category: "Star Pattern",
    sports: ["Soccer", "Football", "Basketball", "Rugby", "Hockey"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 50, label: "Center" },
      { id: "N", x: 50, y: 18, label: "1" },
      { id: "E", x: 82, y: 50, label: "2" },
      { id: "S", x: 50, y: 82, label: "3" },
      { id: "W", x: 18, y: 50, label: "4" },
    ],
    path: [
      { from: "C", to: "N", movement: "Sprint", direction: "forward" },
      { from: "N", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "E", movement: "Sprint", direction: "lateral-right" },
      { from: "E", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "S", movement: "Backpedal", direction: "backward" },
      { from: "S", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "W", movement: "Sprint", direction: "lateral-left" },
      { from: "W", to: "C", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "C",
    description:
      "Five cones in a plus/cross pattern. Sprint from center to each outer cone and back, covering all four cardinal directions. Builds explosive multi-directional speed.",
    coachingPoints: [
      "Explode from center cone each time",
      "Touch each outer cone with your hand",
      "Keep the center cone tight -- don't drift",
      "Vary the order to add reaction element",
      "Maintain consistent acceleration on every rep",
    ],
    metrics: {
      totalDistance: "~40 yards",
      coneCount: 5,
      directionChanges: 8,
      estimatedTime: "12-16 sec",
    },
    fieldDimensions: "5 yards radius",
    color: "#EC4899",
  },

  // ---------------------------------------------------------
  // 7. W-DRILL
  // ---------------------------------------------------------
  {
    id: "w-drill",
    name: "W-Drill",
    shortName: "W-Drill",
    category: "Zigzag",
    sports: ["Football", "Soccer", "Basketball", "Hockey", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 15, y: 80, label: "A (Start)" },
      { id: "B", x: 35, y: 35, label: "B" },
      { id: "C", x: 50, y: 80, label: "C" },
      { id: "D", x: 65, y: 35, label: "D" },
      { id: "E", x: 85, y: 80, label: "E" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
      { from: "D", to: "E", movement: "Sprint", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Cones set in a W-pattern. Sprint forward to each high cone, then back down to each low cone, creating a W-shaped path. Develops forward-backward change of direction speed.",
    coachingPoints: [
      "Lean forward and sprint hard to each top cone",
      "Plant your outside foot to redirect back down",
      "Maintain forward lean -- don't sit back",
      "Drive your knees up on each sprint",
      "Keep your eyes on the next cone",
    ],
    metrics: {
      totalDistance: "~35 yards",
      coneCount: 5,
      directionChanges: 3,
      estimatedTime: "6-9 sec",
    },
    fieldDimensions: "15 x 10 yards",
    color: "#06B6D4",
  },

  // ---------------------------------------------------------
  // 8. Z-DRILL
  // ---------------------------------------------------------
  {
    id: "z-drill",
    name: "Z-Drill (Lateral Shuffle)",
    shortName: "Z-Drill",
    category: "Lateral Shuffle",
    sports: ["Basketball", "Tennis", "Baseball", "Football", "Soccer"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 15, y: 75, label: "A (Start)" },
      { id: "B", x: 50, y: 75, label: "B" },
      { id: "C", x: 50, y: 25, label: "C" },
      { id: "D", x: 85, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Shuffle", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Cones set 5 yards apart in a Z-pattern. Shuffle laterally to the first cone, sprint forward to the second, then shuffle again. Trains lateral-to-linear transitions.",
    coachingPoints: [
      "Stay in defensive stance during shuffles",
      "Don't cross your feet during lateral movement",
      "Use a drop step to transition from shuffle to sprint",
      "Maintain low hips throughout",
      "Explode into the sprint from the shuffle position",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "5-7 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#84CC16",
  },

  // ---------------------------------------------------------
  // 9. 5-CONE STAR DRILL
  // ---------------------------------------------------------
  {
    id: "5-cone-star",
    name: "5-Cone Star Drill",
    shortName: "Star Drill",
    category: "Star Pattern",
    sports: ["Soccer", "Basketball", "Football", "Rugby", "Hockey", "Lacrosse"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 50, label: "Center" },
      { id: "N", x: 50, y: 15, label: "N" },
      { id: "NE", x: 80, y: 30, label: "NE" },
      { id: "SE", x: 70, y: 80, label: "SE" },
      { id: "SW", x: 30, y: 80, label: "SW" },
      { id: "NW", x: 20, y: 30, label: "NW" },
    ],
    path: [
      { from: "C", to: "N", movement: "Sprint", direction: "forward" },
      { from: "N", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "NE", movement: "Sprint", direction: "forward" },
      { from: "NE", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "SE", movement: "Sprint", direction: "forward" },
      { from: "SE", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "SW", movement: "Sprint", direction: "forward" },
      { from: "SW", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "NW", movement: "Sprint", direction: "forward" },
      { from: "NW", to: "C", movement: "Sprint", direction: "backward" },
    ],
    startCone: "C",
    description:
      "Five outer cones arranged in a star around a center cone. Sprint from center to each point and back, covering all diagonal and cardinal directions.",
    coachingPoints: [
      "Explode from center on every rep",
      "Decelerate under control at each outer cone",
      "Touch each outer cone",
      "Can be done in order or randomly for reaction training",
      "Focus on acceleration -- not just speed",
    ],
    metrics: {
      totalDistance: "~50 yards",
      coneCount: 6,
      directionChanges: 10,
      estimatedTime: "15-20 sec",
    },
    fieldDimensions: "5 yards radius",
    color: "#F97316",
  },

  // ---------------------------------------------------------
  // 10. NEBRASKA AGILITY DRILL
  // ---------------------------------------------------------
  {
    id: "nebraska-agility",
    name: "Nebraska Agility Drill",
    shortName: "Nebraska",
    category: "Loop Pattern",
    sports: ["Football", "Rugby", "Soccer", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 30, y: 80, label: "A (Start)" },
      { id: "B", x: 50, y: 80, label: "B" },
      { id: "C", x: 70, y: 80, label: "C" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Two cones set 5 yards apart with one yard between them. Sprint around each cone in a figure-eight pattern, then backpedal to start. Tests tight-space agility.",
    coachingPoints: [
      "Make a right-hand turn at cone B",
      "Make a left-hand turn at cone C",
      "Sprint 5 yards past cone C, touch the line",
      "Backpedal across the starting line",
      "Stay tight around each cone",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 3,
      directionChanges: 3,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "10 yards wide",
    color: "#EF4444",
  },

  // ---------------------------------------------------------
  // 11. 4-CONE BOX DRILL
  // ---------------------------------------------------------
  {
    id: "4-cone-box",
    name: "4-Cone Box Drill",
    shortName: "Box Drill",
    category: "Box Pattern",
    sports: ["Basketball", "Tennis", "Football", "Soccer", "Baseball"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 25, y: 75, label: "A (Start)" },
      { id: "B", x: 75, y: 75, label: "B" },
      { id: "C", x: 75, y: 25, label: "C" },
      { id: "D", x: 25, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-left" },
      { from: "D", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Four cones in a square. Sprint, backpedal, and shuffle around the box using all movement types. A foundational multi-directional drill for all sports.",
    coachingPoints: [
      "Sprint the first side at full speed",
      "Shuffle laterally -- keep feet shoulder-width apart",
      "Backpedal with a slight forward lean",
      "Touch each cone as you pass",
      "Reverse direction on the next rep",
    ],
    metrics: {
      totalDistance: "~40 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "8-12 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#8B5CF6",
  },

  // ---------------------------------------------------------
  // 12. CHANGE OF PACE DRILL
  // ---------------------------------------------------------
  {
    id: "change-of-pace",
    name: "Change of Pace Drill",
    shortName: "Pace Change",
    category: "Multi-Movement",
    sports: ["Soccer", "Basketball", "Football", "Hockey", "Rugby"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Start)" },
      { id: "B", x: 50, y: 55, label: "B" },
      { id: "C", x: 20, y: 40, label: "C" },
      { id: "D", x: 80, y: 40, label: "D" },
      { id: "E", x: 20, y: 15, label: "E" },
      { id: "F", x: 80, y: 15, label: "F" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Shuffle", direction: "lateral-left" },
      { from: "C", to: "D", movement: "Carioca", direction: "lateral-right" },
      { from: "D", to: "E", movement: "Sprint", direction: "forward" },
      { from: "E", to: "F", movement: "Shuffle", direction: "lateral-right" },
      { from: "F", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Six cones in a complex pattern combining sprints, shuffles, carioca, and backpedaling. Emphasizes quick transitions between movement types and maintaining low body position.",
    coachingPoints: [
      "Emphasize quick change of direction at each cone",
      "Maintain low body position throughout",
      "Use crossover run between cones D and E",
      "Sprint hard between cones E and F",
      "Backpedal to finish -- don't turn and run",
    ],
    metrics: {
      totalDistance: "~50 yards",
      coneCount: 6,
      directionChanges: 5,
      estimatedTime: "12-16 sec",
    },
    fieldDimensions: "15 x 15 yards",
    color: "#14B8A6",
  },

  // ---------------------------------------------------------
  // 13. CIRCLE DRILL
  // ---------------------------------------------------------
  {
    id: "circle-drill",
    name: "Circle Drill",
    shortName: "Circle",
    category: "Loop Pattern",
    sports: ["Soccer", "Basketball", "Hockey", "Tennis"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 15, y: 50, label: "A (Start)" },
      { id: "B", x: 40, y: 50, label: "B" },
      { id: "C", x: 65, y: 50, label: "C" },
      { id: "D", x: 85, y: 50, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
      { from: "D", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "Cones set 5 yards apart in a line. Sprint to each cone and circle around it using quick, choppy steps. Builds tight-radius turning ability.",
    coachingPoints: [
      "Circle each cone tightly using quick choppy steps",
      "Lean into the turn",
      "Keep your weight on the balls of your feet",
      "Use your arms to help maintain balance",
      "Increase speed as technique improves",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 3,
      estimatedTime: "6-8 sec",
    },
    fieldDimensions: "15 yards wide",
    color: "#F43F5E",
  },

  // ---------------------------------------------------------
  // 14. SPRINT-SHUFFLE-SPRINT (Run-Shuffle-Run)
  // ---------------------------------------------------------
  {
    id: "run-shuffle-run",
    name: "Sprint-Shuffle-Sprint",
    shortName: "Run-Shuffle",
    category: "Transition",
    sports: ["Basketball", "Football", "Baseball", "Tennis", "Soccer"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 15, y: 50, label: "A (Start)" },
      { id: "B", x: 40, y: 50, label: "B" },
      { id: "C", x: 60, y: 50, label: "C" },
      { id: "D", x: 85, y: 50, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Shuffle", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Sprint to the first cone, transition into a lateral shuffle, then explode back into a sprint. Trains the ability to get in and out of a defensive shuffle position quickly.",
    coachingPoints: [
      "Decelerate smoothly into the shuffle position",
      "Don't cross your feet during the shuffle",
      "Explode out of the shuffle into the sprint",
      "Keep your hips low during the transition",
      "Use this drill with a partner for reaction training",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "20 yards wide",
    color: "#22D3EE",
  },

  // ---------------------------------------------------------
  // 15. FOUR-CORNER DRILL
  // ---------------------------------------------------------
  {
    id: "four-corner",
    name: "Four-Corner Drill",
    shortName: "4-Corner",
    category: "Box Pattern",
    sports: ["Basketball", "Tennis", "Football", "Soccer", "Hockey"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 25, y: 75, label: "A (Start)" },
      { id: "B", x: 75, y: 75, label: "B" },
      { id: "C", x: 75, y: 25, label: "C" },
      { id: "D", x: 25, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Carioca", direction: "forward" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-left" },
      { from: "D", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Sprint, carioca, shuffle, and backpedal around a 5x5 yard square. Each side uses a different movement type, making it one of the most comprehensive footwork drills.",
    coachingPoints: [
      "Sprint first side at maximum effort",
      "Carioca: cross your feet in front and behind alternately",
      "Shuffle: stay low, feet shoulder-width apart",
      "Backpedal: lean slightly forward, push off balls of feet",
      "Reverse direction on alternating reps",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "6-9 sec",
    },
    fieldDimensions: "5 x 5 yards",
    color: "#A3E635",
  },

  // ---------------------------------------------------------
  // 16. STAGGERED SHUTTLE
  // ---------------------------------------------------------
  {
    id: "staggered-shuttle",
    name: "Staggered Shuttle",
    shortName: "Staggered",
    category: "Linear Shuttle",
    sports: ["Football", "Basketball", "Soccer", "Rugby"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 30, y: 50, label: "A" },
      { id: "B", x: 50, y: 50, label: "B (Start)" },
      { id: "C", x: 70, y: 50, label: "C" },
    ],
    path: [
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "B",
    description:
      "An abbreviated version of the Pro Agility Shuttle. Quick change of direction over a shorter distance, forcing athletes to get their footwork set into a powerful position faster.",
    coachingPoints: [
      "Straddle the middle cone at the start",
      "Plant and drive hard off the outside foot",
      "Keep your center of gravity low",
      "Touch each outside cone",
      "Focus on explosive acceleration out of each cut",
    ],
    metrics: {
      totalDistance: "~15 yards",
      coneCount: 3,
      directionChanges: 3,
      estimatedTime: "3-4 sec",
    },
    fieldDimensions: "5 yards each side",
    color: "#FB923C",
  },

  // ---------------------------------------------------------
  // 17. LATERAL CONE HOPS
  // ---------------------------------------------------------
  {
    id: "lateral-cone-hops",
    name: "Lateral Cone Hops",
    shortName: "Cone Hops",
    category: "Plyometric",
    sports: ["Track & Field", "Basketball", "Soccer", "Football", "Tennis"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 20, y: 50, label: "A" },
      { id: "B", x: 40, y: 50, label: "B" },
      { id: "C", x: 60, y: 50, label: "C" },
      { id: "D", x: 80, y: 50, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
      { from: "D", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "Hop laterally over each cone using single-leg or double-leg jumps. Builds lateral explosive power and ankle stability. Excellent for injury prevention.",
    coachingPoints: [
      "Land softly with knees bent",
      "Minimize ground contact time",
      "Keep your core tight throughout",
      "Progress from double-leg to single-leg",
      "Focus on height and distance equally",
    ],
    metrics: {
      totalDistance: "~15 yards",
      coneCount: 4,
      directionChanges: 3,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "5 yards between cones",
    color: "#34D399",
  },

  // ---------------------------------------------------------
  // 18. BASKETBALL DEFENSIVE SLIDE
  // ---------------------------------------------------------
  {
    id: "basketball-defensive-slide",
    name: "Defensive Slide Drill",
    shortName: "Def. Slide",
    category: "Defensive",
    sports: ["Basketball", "Tennis", "Hockey"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 15, y: 50, label: "A (Start)" },
      { id: "B", x: 50, y: 50, label: "B" },
      { id: "C", x: 85, y: 50, label: "C" },
    ],
    path: [
      { from: "A", to: "B", movement: "Shuffle", direction: "lateral-right" },
      { from: "B", to: "A", movement: "Shuffle", direction: "lateral-left" },
      { from: "A", to: "C", movement: "Shuffle", direction: "lateral-right" },
      { from: "C", to: "A", movement: "Shuffle", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "A fundamental defensive footwork drill. Shuffle laterally between cones while maintaining a low defensive stance. The foundation of on-ball defense in basketball.",
    coachingPoints: [
      "Stay in a low defensive stance -- hips below knees",
      "Never cross your feet",
      "Keep your arms out in defensive position",
      "Push off the back foot to initiate each shuffle",
      "Stay on the balls of your feet",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 3,
      directionChanges: 4,
      estimatedTime: "8-12 sec",
    },
    fieldDimensions: "15 yards wide",
    color: "#F59E0B",
  },

  // ---------------------------------------------------------
  // 19. SOCCER DRIBBLE SLALOM
  // ---------------------------------------------------------
  {
    id: "soccer-slalom",
    name: "Soccer Slalom Drill",
    shortName: "Slalom",
    category: "Slalom",
    sports: ["Soccer", "Hockey", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Start)" },
      { id: "B", x: 35, y: 68, label: "B" },
      { id: "C", x: 65, y: 52, label: "C" },
      { id: "D", x: 35, y: 36, label: "D" },
      { id: "E", x: 65, y: 20, label: "E" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-left" },
      { from: "D", to: "E", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Five cones in a slalom/zigzag pattern. Weave through each cone at maximum speed. Used in soccer to develop close-control dribbling and tight change of direction.",
    coachingPoints: [
      "Approach each cone at an angle -- not straight on",
      "Use the outside of your foot to cut around each cone",
      "Keep the ball close to your feet",
      "Lean your body into each turn",
      "Accelerate out of each cone",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 5,
      directionChanges: 4,
      estimatedTime: "5-8 sec",
    },
    fieldDimensions: "5 yards between cones",
    color: "#10B981",
  },

  // ---------------------------------------------------------
  // 20. TENNIS SPIDER DRILL
  // ---------------------------------------------------------
  {
    id: "tennis-spider",
    name: "Tennis Spider Drill",
    shortName: "Spider",
    category: "Star Pattern",
    sports: ["Tennis", "Basketball", "Soccer"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 85, label: "Base" },
      { id: "A", x: 15, y: 85, label: "1" },
      { id: "B", x: 15, y: 50, label: "2" },
      { id: "D", x: 50, y: 15, label: "3" },
      { id: "E", x: 85, y: 50, label: "4" },
      { id: "F", x: 85, y: 85, label: "5" },
    ],
    path: [
      { from: "C", to: "A", movement: "Sprint", direction: "lateral-left" },
      { from: "A", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Backpedal", direction: "backward" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
      { from: "D", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "E", movement: "Sprint", direction: "forward" },
      { from: "E", to: "C", movement: "Backpedal", direction: "backward" },
      { from: "C", to: "F", movement: "Sprint", direction: "lateral-right" },
      { from: "F", to: "C", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "C",
    description:
      "A classic tennis conditioning drill adapted for all court sports. Sprint from the baseline center to each cone and back, simulating the demands of court coverage.",
    coachingPoints: [
      "Sprint from the base to each cone and back",
      "Touch each cone with your hand",
      "Use split-step before changing direction",
      "Recover quickly to the base position",
      "Vary the order for reaction training",
    ],
    metrics: {
      totalDistance: "~80 yards",
      coneCount: 6,
      directionChanges: 10,
      estimatedTime: "20-28 sec",
    },
    fieldDimensions: "Court-width",
    color: "#FBBF24",
  },

  // ---------------------------------------------------------
  // 21. QB 6-CONE POCKET ESCAPE DRILL
  // Source: DeFranco's Gym / NFL QB training — pocket rectangle + escape lane
  // ---------------------------------------------------------
  {
    id: "qb-pocket-escape",
    name: "QB Pocket Escape Drill",
    shortName: "QB Pocket",
    category: "QB Position",
    sports: ["Football"],
    difficulty: "Intermediate",
    cones: [
      { id: "BL", x: 30, y: 75, label: "BL" },
      { id: "BR", x: 70, y: 75, label: "BR" },
      { id: "ML", x: 30, y: 52, label: "ML" },
      { id: "MR", x: 70, y: 52, label: "MR" },
      { id: "FL", x: 30, y: 30, label: "FL" },
      { id: "FR", x: 70, y: 30, label: "FR" },
    ],
    path: [
      { from: "BL", to: "BR", movement: "Shuffle", direction: "lateral-right" },
      { from: "BR", to: "MR", movement: "Sprint", direction: "forward" },
      { from: "MR", to: "ML", movement: "Shuffle", direction: "lateral-left" },
      { from: "ML", to: "FL", movement: "Sprint", direction: "forward" },
      { from: "FL", to: "FR", movement: "Shuffle", direction: "lateral-right" },
      { from: "FR", to: "MR", movement: "Sprint", direction: "backward" },
    ],
    startCone: "BL",
    description:
      "DeFranco-style QB pocket drill. Six cones form a 3-yard wide x 5-yard deep pocket rectangle. The QB shuffles laterally inside the pocket, steps up through the pocket, and escapes under pressure — simulating real in-game pocket movement before delivering a throw.",
    coachingPoints: [
      "Maintain a wide base — never click heels together inside the pocket",
      "Initiate lateral movement with the back foot, not the lead foot",
      "Keep eyes downfield at all times — read the defense while moving",
      "Step up violently and decisively when the escape lane opens",
      "Dip the ball slightly when stepping up to protect from a swat",
      "Throw on the run — do NOT fall away from the target",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 6,
      directionChanges: 5,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "3 yds wide x 5 yds deep",
    color: "#F59E0B",
  },

  // ---------------------------------------------------------
  // 22. QB 5-STEP DROP & SCRAMBLE DRILL
  // Source: Football-Tutorials.com 6-cone QB drill / Jake Heaps 5-cone method
  // ---------------------------------------------------------
  {
    id: "qb-5step-scramble",
    name: "QB 5-Step Drop & Scramble",
    shortName: "QB Scramble",
    category: "QB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Set)" },
      { id: "B", x: 50, y: 62, label: "B" },
      { id: "C", x: 25, y: 45, label: "C (L)" },
      { id: "D", x: 75, y: 45, label: "D (R)" },
      { id: "E", x: 50, y: 28, label: "E (Throw)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Backpedal", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "E", movement: "Sprint", direction: "forward" },
      { from: "E", to: "D", movement: "Sprint", direction: "lateral-right" },
      { from: "D", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Five cones simulate a 5-step drop, a left or right scramble lane, and a throw point. The QB drops back to cone B, reads the rush, breaks left to C or right to D, extends to the throw cone E, and resets. Trains the scramble decision and throw mechanics under simulated pressure.",
    coachingPoints: [
      "Take a true 5-step drop — don't cheat the depth",
      "Keep your eyes on the downfield read during the drop",
      "The break to C or D should be explosive — attack the edge",
      "Reset your base before throwing at cone E",
      "Throw with your hips — don't arm-throw while scrambling",
      "Alternate left and right scramble on each rep",
    ],
    metrics: {
      totalDistance: "~35 yards",
      coneCount: 5,
      directionChanges: 4,
      estimatedTime: "5-7 sec",
    },
    fieldDimensions: "15 yds wide x 10 yds deep",
    color: "#EAB308",
  },

  // ---------------------------------------------------------
  // 23. RB ONE-CUT DRILL (Saquon Barkley Method)
  // Source: Saquon Barkley Nike training video — One Cut Cone Drill
  // ---------------------------------------------------------
  {
    id: "rb-one-cut",
    name: "RB One-Cut Drill",
    shortName: "One-Cut",
    category: "RB Position",
    sports: ["Football"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Start)" },
      { id: "B", x: 50, y: 55, label: "B (Read)" },
      { id: "C", x: 20, y: 30, label: "C (Cut L)" },
      { id: "D", x: 80, y: 30, label: "D (Cut R)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Inspired by Saquon Barkley's cone training. Sprint 5 yards to the read cone, make one decisive cut left or right off your outside foot, then accelerate through the finish cone. Trains the plant-and-cut mechanics that separate elite backs from average ones — one cut, full acceleration, no dancing.",
    coachingPoints: [
      "Sprint at full speed to the read cone — don't slow down early",
      "Make ONE cut — commit and explode, no hesitation",
      "Plant off your outside foot and drive your opposite knee up",
      "Lower your pad level on the cut to stay balanced",
      "Accelerate through the finish cone — don't coast after the cut",
      "Alternate left and right cuts on each rep",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "3-4 sec",
    },
    fieldDimensions: "10 yds wide x 10 yds deep",
    color: "#22C55E",
  },

  // ---------------------------------------------------------
  // 24. RB JUMP-CUT BOX DRILL
  // Source: Championship Productions / Glazier Clinics RB jump cut method
  // ---------------------------------------------------------
  {
    id: "rb-jump-cut-box",
    name: "RB Jump-Cut Box Drill",
    shortName: "Jump-Cut Box",
    category: "RB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 25, y: 75, label: "A (Start)" },
      { id: "B", x: 75, y: 75, label: "B" },
      { id: "C", x: 75, y: 25, label: "C" },
      { id: "D", x: 25, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-left" },
      { from: "D", to: "A", movement: "Sprint", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Four cones set in a 4-yard square. The RB sprints to each corner making a sharp 90° jump-cut at every cone. Develops the explosive lateral quickness and body control that allows backs to make defenders miss in the open field. Used by elite RB trainers at the Glazier Clinics.",
    coachingPoints: [
      "Jump-cut at each corner — both feet leave the ground briefly",
      "Land on the outside foot and immediately drive in the new direction",
      "Keep your pad level low — don't stand up at the cut",
      "Pump your arms aggressively to generate power through each cut",
      "Maintain square shoulders — don't telegraph the cut early",
      "Progress to smaller box (3 yds) as technique improves",
    ],
    metrics: {
      totalDistance: "~16 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "4 x 4 yards",
    color: "#16A34A",
  },

  // ---------------------------------------------------------
  // 25. WR 4-CONE ROUTE RUNNING DRILL
  // Source: Dick's Sporting Goods / DSSR WR four-cone route method
  // ---------------------------------------------------------
  {
    id: "wr-4cone-route",
    name: "WR 4-Cone Route Drill",
    shortName: "WR Route",
    category: "WR Position",
    sports: ["Football"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 25, y: 80, label: "A (LOS)" },
      { id: "B", x: 75, y: 80, label: "B" },
      { id: "C", x: 25, y: 35, label: "C (Break)" },
      { id: "D", x: 75, y: 35, label: "D (Catch)" },
    ],
    path: [
      { from: "A", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
      { from: "D", to: "B", movement: "Sprint", direction: "backward" },
      { from: "B", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Four cones in a 5-yard square. The WR releases off the line, runs a vertical stem to the break cone, executes a 90° cut across the field, and finishes at the catch point. Trains the precise footwork and body lean needed to create separation at the top of a route — the foundation of every out, in, and dig route.",
    coachingPoints: [
      "Sell the vertical release — don't tip the route early",
      "Chop your feet at the break cone to reset your base",
      "Drive your inside foot into the ground on the 90° cut",
      "Snap your head around immediately after the cut to find the ball",
      "Catch at the highest point — don't wait for the ball to come to you",
      "Run the same route from both sides of the formation",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 4,
      directionChanges: 3,
      estimatedTime: "4-5 sec",
    },
    fieldDimensions: "5 x 5 yards",
    color: "#3B82F6",
  },

  // ---------------------------------------------------------
  // 26. WR 5-CONE IN-OUT RELEASE DRILL
  // Source: Grip Boost / NFL WR training — inside/outside release footwork
  // ---------------------------------------------------------
  {
    id: "wr-inout-release",
    name: "WR In-Out Release Drill",
    shortName: "WR Release",
    category: "WR Position",
    sports: ["Football"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 50, y: 88, label: "A (LOS)" },
      { id: "B", x: 25, y: 68, label: "B (In)" },
      { id: "C", x: 75, y: 50, label: "C (Out)" },
      { id: "D", x: 30, y: 30, label: "D (Stem)" },
      { id: "E", x: 70, y: 12, label: "E (Break)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
      { from: "D", to: "E", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Five cones simulate a WR's release sequence against press coverage. The receiver jabs inside (cone B), rips outside (cone C), runs a vertical stem (cone D), then breaks to the catch point (cone E). Trains the two-move release that beats both inside and outside press technique — used by NFL receivers in combine prep.",
    coachingPoints: [
      "The inside jab must be a full step — sell it with your eyes and shoulders",
      "Rip your outside arm violently to create separation at cone C",
      "Transition from the release into a full vertical sprint immediately",
      "Don't slow down at cone D — maintain top speed through the stem",
      "Snap your head to the quarterback at cone E",
      "Practice both inside-out and outside-in release sequences",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 5,
      directionChanges: 3,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "10 yds wide x 15 yds deep",
    color: "#60A5FA",
  },

  // ---------------------------------------------------------
  // 27. DB W-DRILL (NFL Combine DB-Specific)
  // Source: Loren Landow CSCS / Human Kinetics — Coaches Insider DB Combine Drills
  // ---------------------------------------------------------
  {
    id: "db-w-drill",
    name: "DB W-Drill",
    shortName: "DB W-Drill",
    category: "DB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "L", x: 15, y: 50, label: "L (Start)" },
      { id: "M", x: 50, y: 50, label: "M (Mid)" },
      { id: "R", x: 85, y: 50, label: "R" },
      { id: "LB", x: 15, y: 78, label: "LB" },
      { id: "RB", x: 85, y: 78, label: "RB" },
    ],
    path: [
      { from: "L", to: "LB", movement: "Backpedal", direction: "backward" },
      { from: "LB", to: "M", movement: "Sprint", direction: "forward" },
      { from: "M", to: "RB", movement: "Backpedal", direction: "backward" },
      { from: "RB", to: "R", movement: "Sprint", direction: "forward" },
    ],
    startCone: "L",
    description:
      "The NFL Combine W-Drill for defensive backs. Three cones along the line of scrimmage with two drop cones 5 yards behind the outer cones. The DB starts at the outside cone, backpedals 5 yards, then breaks diagonally forward to the middle cone, backpedals again, and breaks to the far cone — tracing a W pattern. Assesses short-area quickness and backpedal-to-drive transitions.",
    coachingPoints: [
      "Start in your true defensive back stance — not a track stance",
      "Backpedal with your weight forward, not sitting back",
      "The diagonal break must be explosive — attack the cone",
      "Keep your eyes on the imaginary receiver throughout",
      "Ideal for slot corner evaluation — tight space quickness",
      "Time both directions and compare for lateral symmetry",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 5,
      directionChanges: 3,
      estimatedTime: "5-7 sec",
    },
    fieldDimensions: "15 yds wide x 5 yds deep",
    color: "#EF4444",
  },

  // ---------------------------------------------------------
  // 28. DB BACKPEDAL & REACT DRILL
  // Source: Loren Landow CSCS / Human Kinetics — Close & Speed Turn Drill
  // ---------------------------------------------------------
  {
    id: "db-backpedal-react",
    name: "DB Backpedal & React Drill",
    shortName: "DB React",
    category: "DB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (LOS)" },
      { id: "B", x: 50, y: 60, label: "B" },
      { id: "C", x: 50, y: 35, label: "C" },
      { id: "D", x: 20, y: 15, label: "D (INT L)" },
    ],
    path: [
      { from: "A", to: "C", movement: "Backpedal", direction: "backward" },
      { from: "C", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "D", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "Based on Loren Landow's Close & Speed Turn Drill from NFL Combine prep. The DB backpedals 10 yards, plants and drives back toward the line of scrimmage, then makes a speed turn to attack the ball at the interception cone. Trains acceleration, deceleration, and change of direction in multiple planes — the exact movement pattern of a cornerback in man coverage.",
    coachingPoints: [
      "Backpedal at game speed — evaluators want to see flat-out speed",
      "Plant decisively at cone C — don't round the turn",
      "Drive your lead knee up on the plant to generate power",
      "Make a speed turn (flip hips) toward the interception cone",
      "Locate the ball immediately after the speed turn",
      "Finish with two hands on the imaginary interception",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-5 sec",
    },
    fieldDimensions: "10 yds deep x 10 yds wide",
    color: "#DC2626",
  },

  // ---------------------------------------------------------
  // 29. LB SQUARE DRILL (Jon Svec / LB Chalk Talk Method)
  // Source: Jon Svec — LBChalktalk.substack.com — Linebacker Square Drill
  // ---------------------------------------------------------
  {
    id: "lb-square-drill",
    name: "LB Square Drill",
    shortName: "LB Square",
    category: "LB Position",
    sports: ["Football"],
    difficulty: "Intermediate",
    cones: [
      { id: "TL", x: 25, y: 25, label: "TL" },
      { id: "TR", x: 75, y: 25, label: "TR" },
      { id: "BL", x: 25, y: 75, label: "BL (Start)" },
      { id: "BR", x: 75, y: 75, label: "BR" },
      { id: "CTR", x: 50, y: 50, label: "CTR" },
    ],
    path: [
      { from: "BL", to: "TL", movement: "Sprint", direction: "forward" },
      { from: "TL", to: "TR", movement: "Shuffle", direction: "lateral-right" },
      { from: "TR", to: "BR", movement: "Backpedal", direction: "backward" },
      { from: "BR", to: "CTR", movement: "Sprint", direction: "lateral-left" },
      { from: "CTR", to: "BL", movement: "Sprint", direction: "backward" },
    ],
    startCone: "BL",
    description:
      "Jon Svec's Linebacker Square Drill from LB Chalk Talk. Four cones in a 5x5 yard square with a fifth cone in the center. The LB starts in their true stance, sprints the front edge, shuffles across, backpedals down, then bursts to the center cone and finishes. Trains all four LB movement fundamentals — sprint, shuffle, backpedal, and burst — in a single continuous rep.",
    coachingPoints: [
      "Start in your true LB stance — pause, then initiate with a forward step",
      "Make sharp 90° cuts at each corner — don't round them",
      "Keep shoulders square and pad level low during the shuffle",
      "The burst to the center cone is the most important part — explode",
      "Technique before speed — master the movement before adding tempo",
      "Progress to the 'Flip Hips' variation: flip to center cone to simulate zone drop",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 5,
      directionChanges: 4,
      estimatedTime: "5-8 sec",
    },
    fieldDimensions: "5 x 5 yards",
    color: "#8B5CF6",
  },

  // ---------------------------------------------------------
  // 30. LB ZIG-ZAG DROP ZONE DRILL
  // Source: Football-Tutorials.com / JCFB Forums — LB pass coverage cone drill
  // ---------------------------------------------------------
  {
    id: "lb-zigzag-drop",
    name: "LB Zig-Zag Drop Zone Drill",
    shortName: "LB Drop Zone",
    category: "LB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (LOS)" },
      { id: "B", x: 20, y: 62, label: "B (Hook L)" },
      { id: "C", x: 80, y: 40, label: "C (Curl R)" },
      { id: "D", x: 20, y: 18, label: "D (Deep L)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Drop Step", direction: "lateral-left" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Drop Step", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "Four cones in a zig-zag pattern simulating LB pass coverage drops. The linebacker takes a read step at the line, drops at 45° to the hook zone (cone B), redirects to the curl zone (cone C), then drops again to the deep zone (cone D). Trains the hip flip, zone drop footwork, and zone-to-zone redirect that define elite linebacker coverage.",
    coachingPoints: [
      "Open your hips at 45° on each drop — don't backpedal straight back",
      "Keep your eyes on the imaginary quarterback throughout",
      "Fire your feet when redirecting between zones — don't coast",
      "Maintain a low pad level on all drops",
      "The redirect from B to C should be a crossover run, not a shuffle",
      "Add a coach throwing to a cone to make this a reactive drill",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "5-7 sec",
    },
    fieldDimensions: "15 yds wide x 15 yds deep",
    color: "#7C3AED",
  },

  // ─── QB POSITION DRILLS ──────────────────────────────────────────────────────
  {
    id: "qb-hitch-step-release",
    name: "QB Hitch & Release Drill",
    shortName: "QB Hitch Release",
    category: "QB Position",
    sports: ["Football"],
    difficulty: "Intermediate",
    cones: [
      { id: "C", x: 50, y: 80, label: "C (Center)" },
      { id: "P", x: 50, y: 55, label: "P (Pocket)" },
      { id: "L", x: 25, y: 35, label: "L (Hitch L)" },
      { id: "R", x: 75, y: 35, label: "R (Hitch R)" },
    ],
    path: [
      { from: "C", to: "P", movement: "Backpedal", direction: "backward" },
      { from: "P", to: "L", movement: "Sprint", direction: "lateral-left" },
      { from: "L", to: "P", movement: "Sprint", direction: "lateral-right" },
      { from: "P", to: "R", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "C",
    description:
      "QB takes a 3-step drop to the pocket, hitches left to simulate moving off the first read, resets in the pocket, then hitches right. Develops pocket movement, weight transfer, and the ability to maintain a throwing platform while moving laterally.",
    coachingPoints: [
      "Keep your eyes downfield on every hitch — never look at your feet",
      "Maintain your throwing platform (shoulders square, ball at chest) during the hitch",
      "The hitch should be a single decisive step, not a drift",
      "Reset your feet quickly after the hitch before the simulated throw",
      "Drive off the back foot on the hitch to create separation from pressure",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 4,
      directionChanges: 3,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "10 yds wide x 10 yds deep",
    color: "#F97316",
  },
  {
    id: "qb-boot-leg-rollout",
    name: "QB Bootleg Rollout Drill",
    shortName: "QB Bootleg",
    category: "QB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 85, label: "C (Center)" },
      { id: "A", x: 50, y: 65, label: "A (Drop)" },
      { id: "B", x: 20, y: 45, label: "B (Boot L)" },
      { id: "E", x: 20, y: 20, label: "E (Release L)" },
    ],
    path: [
      { from: "C", to: "A", movement: "Backpedal", direction: "backward" },
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "E", movement: "Sprint", direction: "forward" },
    ],
    startCone: "C",
    description:
      "Simulates the bootleg action: QB takes a 5-step drop, fakes inside, then rolls out to the left and sprints to the release cone. Trains the full bootleg footwork sequence used by mobile quarterbacks at every level.",
    coachingPoints: [
      "Sell the fake with your eyes and ball fake before the boot",
      "Stay low on the rollout — don't stand upright before the release point",
      "Keep your hips open to the line of scrimmage on the rollout",
      "Accelerate through the release cone — don't decelerate before throwing",
      "Practice both left and right bootlegs equally",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "15 yds wide x 20 yds deep",
    color: "#F97316",
  },
  {
    id: "qb-7-step-climb",
    name: "QB 7-Step Climb & Escape Drill",
    shortName: "QB 7-Step Climb",
    category: "QB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 90, label: "C (Center)" },
      { id: "D", x: 50, y: 60, label: "D (7-Step)" },
      { id: "U", x: 50, y: 45, label: "U (Climb Up)" },
      { id: "L", x: 30, y: 45, label: "L (Escape L)" },
    ],
    path: [
      { from: "C", to: "D", movement: "Backpedal", direction: "backward" },
      { from: "D", to: "U", movement: "Sprint", direction: "forward" },
      { from: "U", to: "L", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "C",
    description:
      "QB executes a 7-step drop, then climbs the pocket (steps up to avoid edge pressure), and escapes left. Trains the step-up-in-pocket mechanic used on deep passing concepts when edge rushers threaten containment.",
    coachingPoints: [
      "The 7-step drop should be rhythmic — same tempo every rep",
      "On the climb, step up with your front foot first, then reset your base",
      "Keep your eyes on the downfield target while climbing — don't look at rushers",
      "The escape should be decisive — one direction, full acceleration",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "10 yds wide x 20 yds deep",
    color: "#F97316",
  },
  {
    id: "qb-quick-game-reset",
    name: "QB Quick Game Reset Drill",
    shortName: "QB Quick Reset",
    category: "QB Position",
    sports: ["Football"],
    difficulty: "Intermediate",
    cones: [
      { id: "C", x: 50, y: 85, label: "C (Center)" },
      { id: "A", x: 50, y: 70, label: "A (3-Step)" },
      { id: "B", x: 30, y: 55, label: "B (Reset L)" },
      { id: "D", x: 70, y: 55, label: "D (Reset R)" },
      { id: "E", x: 50, y: 40, label: "E (Hitch Fwd)" },
    ],
    path: [
      { from: "C", to: "A", movement: "Backpedal", direction: "backward" },
      { from: "A", to: "B", movement: "Shuffle", direction: "lateral-left" },
      { from: "B", to: "D", movement: "Shuffle", direction: "lateral-right" },
      { from: "D", to: "E", movement: "Sprint", direction: "forward" },
    ],
    startCone: "C",
    description:
      "Trains the quick-game footwork sequence: 3-step drop, reset left, reset right, then hitch forward. Develops the rapid weight transfer and foot quickness needed to work through a quick-game progression under pressure.",
    coachingPoints: [
      "The 3-step drop should be sharp — plant hard on the third step",
      "The shuffle resets should be quick and controlled — stay balanced",
      "Maintain your throwing platform through all resets",
      "The forward hitch simulates stepping into a throw — drive off the back foot",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 5,
      directionChanges: 3,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "10 yds wide x 15 yds deep",
    color: "#F97316",
  },
  {
    id: "qb-pocket-slide",
    name: "QB Pocket Slide Drill",
    shortName: "QB Pocket Slide",
    category: "QB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 80, label: "A (Center)" },
      { id: "B", x: 50, y: 55, label: "B (Drop)" },
      { id: "C", x: 30, y: 55, label: "C (Slide L)" },
      { id: "D", x: 30, y: 35, label: "D (Release)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Backpedal", direction: "backward" },
      { from: "B", to: "C", movement: "Shuffle", direction: "lateral-left" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
    ],
    startCone: "A",
    description:
      "QB drops, slides the pocket laterally to avoid interior pressure, then releases from the new pocket position. Trains the pocket slide mechanic used by elite QBs to buy time while maintaining a downfield throwing lane.",
    coachingPoints: [
      "The slide should be a controlled shuffle — not a sprint",
      "Keep your eyes downfield during the slide — don't look at the pressure",
      "Maintain your throwing platform throughout the slide",
      "The release step should be forward — step into the throw, not sideways",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-5 sec",
    },
    fieldDimensions: "10 yds wide x 15 yds deep",
    color: "#F97316",
  },

  // ─── REACTIVE AGILITY DRILLS ─────────────────────────────────────────────────
  {
    id: "reactive-mirror-drill",
    name: "Reactive Mirror Drill",
    shortName: "Mirror Drill",
    category: "Reactive Agility",
    sports: ["Football", "Basketball", "Soccer", "Tennis"],
    difficulty: "Advanced",
    cones: [
      { id: "L", x: 25, y: 50, label: "L (Left Bound)" },
      { id: "C", x: 50, y: 50, label: "C (Center)" },
      { id: "R", x: 75, y: 50, label: "R (Right Bound)" },
    ],
    path: [
      { from: "C", to: "L", movement: "Shuffle", direction: "lateral-left" },
      { from: "L", to: "R", movement: "Shuffle", direction: "lateral-right" },
      { from: "R", to: "C", movement: "Shuffle", direction: "lateral-left" },
    ],
    startCone: "C",
    description:
      "Two athletes face each other at the center cone. One leads, one mirrors. The leader shuffles left or right; the mirror must react and match every movement. Develops reactive lateral quickness, anticipation, and defensive footwork.",
    coachingPoints: [
      "Stay in a low defensive stance — never stand upright",
      "React to the leader's hip movement, not their feet",
      "Keep your weight on the balls of your feet at all times",
      "Never cross your feet — maintain a wide base throughout",
      "Challenge yourself: increase the leader's speed each rep",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 3,
      directionChanges: 4,
      estimatedTime: "8-12 sec",
    },
    fieldDimensions: "10 yds wide x 5 yds deep",
    color: "#22C55E",
  },
  {
    id: "first-step-explosion",
    name: "First-Step Explosion Drill",
    shortName: "First Step",
    category: "Reactive Agility",
    sports: ["Football", "Basketball", "Soccer", "Baseball", "Tennis"],
    difficulty: "Intermediate",
    cones: [
      { id: "S", x: 50, y: 70, label: "S (Start)" },
      { id: "F", x: 50, y: 40, label: "F (Forward)" },
      { id: "L", x: 25, y: 55, label: "L (Left)" },
      { id: "R", x: 75, y: 55, label: "R (Right)" },
      { id: "B", x: 50, y: 85, label: "B (Back)" },
    ],
    path: [
      { from: "S", to: "F", movement: "Sprint", direction: "forward" },
      { from: "S", to: "L", movement: "Sprint", direction: "lateral-left" },
      { from: "S", to: "R", movement: "Sprint", direction: "lateral-right" },
      { from: "S", to: "B", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "S",
    description:
      "Coach calls a direction (F/L/R/B); athlete explodes to that cone in 3 steps and returns to start. Trains the first-step quickness and reactive acceleration used in all sports. The randomized direction component develops cognitive-motor speed.",
    coachingPoints: [
      "React to the call, not the anticipation — stay neutral until the signal",
      "Drive off the back foot on the first step — don't false-step",
      "The first 3 steps should be your most explosive",
      "Return to the start cone under control — decelerate properly",
      "Vary the call timing to prevent anticipation",
    ],
    metrics: {
      totalDistance: "~10 yards per rep",
      coneCount: 5,
      directionChanges: 1,
      estimatedTime: "2-3 sec per rep",
    },
    fieldDimensions: "10 yds wide x 10 yds deep",
    color: "#22C55E",
  },
  {
    id: "deceleration-reacceleration",
    name: "Deceleration-Reacceleration Drill",
    shortName: "Decel-Reaccel",
    category: "Reactive Agility",
    sports: ["Football", "Soccer", "Basketball", "Rugby", "Lacrosse"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 15, y: 50, label: "A (Start)" },
      { id: "B", x: 40, y: 50, label: "B (Decel)" },
      { id: "C", x: 60, y: 50, label: "C (Reaccel)" },
      { id: "D", x: 85, y: 50, label: "D (Finish)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Shuffle", direction: "forward" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
    ],
    startCone: "A",
    description:
      "Sprint at full speed to the deceleration cone, brake to a controlled stop in 2-3 steps, then immediately reaccelerate to full speed through the finish cone. Trains the eccentric strength and elastic energy storage needed for rapid deceleration-reacceleration cycles.",
    coachingPoints: [
      "The deceleration should be controlled — not a crash stop",
      "Sink your hips on the deceleration — don't lean back",
      "The reacceleration should be explosive — drive your knees forward",
      "Minimize the time between deceleration and reacceleration",
      "This drill has high injury risk — warm up thoroughly before performing",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 0,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "30 yds long x 5 yds wide",
    color: "#22C55E",
  },
  {
    id: "5-dot-agility",
    name: "5-Dot Agility Drill",
    shortName: "5-Dot",
    category: "Reactive Agility",
    sports: ["Football", "Basketball", "Soccer", "Baseball", "Tennis"],
    difficulty: "Intermediate",
    cones: [
      { id: "TL", x: 25, y: 25, label: "TL" },
      { id: "TR", x: 75, y: 25, label: "TR" },
      { id: "CT", x: 50, y: 50, label: "C (Center)" },
      { id: "BL", x: 25, y: 75, label: "BL" },
      { id: "BR", x: 75, y: 75, label: "BR (Start)" },
    ],
    path: [
      { from: "BR", to: "BL", movement: "Sprint", direction: "lateral-left" },
      { from: "BL", to: "CT", movement: "Sprint", direction: "forward" },
      { from: "CT", to: "TL", movement: "Sprint", direction: "forward" },
      { from: "TL", to: "TR", movement: "Sprint", direction: "lateral-right" },
      { from: "TR", to: "CT", movement: "Sprint", direction: "backward" },
    ],
    startCone: "BR",
    description:
      "Five cones in a plus/X pattern. Athlete sprints through a sequence of diagonal, lateral, and forward movements connecting all 5 dots. Develops multi-directional acceleration, body control, and footwork coordination.",
    coachingPoints: [
      "Stay on the balls of your feet throughout",
      "Drive your arms aggressively on every sprint segment",
      "Minimize ground contact time at each cone",
      "Vary the sequence to prevent pattern memorization",
    ],
    metrics: {
      totalDistance: "~40 yards",
      coneCount: 5,
      directionChanges: 4,
      estimatedTime: "6-9 sec",
    },
    fieldDimensions: "10 yds wide x 10 yds deep",
    color: "#22C55E",
  },
  {
    id: "lateral-bound-stick",
    name: "Lateral Bound & Stick Drill",
    shortName: "Lateral Bound",
    category: "Reactive Agility",
    sports: ["Football", "Basketball", "Soccer", "Tennis", "Track & Field"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 20, y: 50, label: "A (Start)" },
      { id: "B", x: 50, y: 50, label: "B (Stick)" },
      { id: "C", x: 80, y: 50, label: "C (Stick)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "Athlete performs a lateral bound from cone to cone, landing on one foot and sticking the landing for 1 second before bounding to the next cone. Develops single-leg landing mechanics, ankle stability, and lateral plyometric power.",
    coachingPoints: [
      "Land on a single foot — stick the landing before the next bound",
      "Absorb the landing through your ankle, knee, and hip",
      "Keep your knee tracking over your second toe on landing",
      "The stick should be a full 1-second hold — don't rush",
      "Drive your arms on each bound to maximize distance",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 3,
      directionChanges: 2,
      estimatedTime: "6-10 sec",
    },
    fieldDimensions: "15 yds wide x 5 yds deep",
    color: "#22C55E",
  },

  // ─── DB POSITION DRILLS ──────────────────────────────────────────────────────
  {
    id: "db-press-bail-drill",
    name: "DB Press & Bail Drill",
    shortName: "DB Press Bail",
    category: "DB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Press Align)" },
      { id: "B", x: 50, y: 65, label: "B (Jam Zone)" },
      { id: "C", x: 30, y: 40, label: "C (Bail L)" },
      { id: "E", x: 50, y: 20, label: "E (Deep)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Backpedal", direction: "lateral-left" },
      { from: "C", to: "E", movement: "Sprint", direction: "forward" },
    ],
    startCone: "A",
    description:
      "DB aligns in press coverage, jams the receiver at the line (cone B), then bails to a trail position (cone C) and sprints to the deep zone. Trains the press-bail technique used in Cover 1 and Cover 2 press coverage.",
    coachingPoints: [
      "The jam at cone B should be a two-handed punch — not a grab",
      "React to the bail signal before the receiver releases — don't wait",
      "On the bail, open your hips to the sideline and sprint — don't backpedal",
      "Get your eyes back to the quarterback as soon as you reach the deep zone",
      "Practice both left and right bail directions equally",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "10 yds wide x 20 yds deep",
    color: "#3B82F6",
  },
  {
    id: "db-zone-drop-break",
    name: "DB Zone Drop & Break Drill",
    shortName: "DB Zone Break",
    category: "DB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (LOS)" },
      { id: "B", x: 50, y: 55, label: "B (Zone Depth)" },
      { id: "C", x: 25, y: 35, label: "C (Break L)" },
      { id: "D", x: 75, y: 35, label: "D (Break R)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Backpedal", direction: "backward" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "DB drops to zone depth (10-12 yards) in a backpedal, reads the QB, then breaks on the ball to either cone C (left) or cone D (right) based on a coach signal. Trains the zone drop footwork and ball-reaction break that define elite zone coverage.",
    coachingPoints: [
      "The backpedal should be smooth and controlled — stay balanced",
      "Keep your eyes on the QB's throwing shoulder throughout the drop",
      "Break on the QB's shoulder turn — not the release",
      "Drive your hips through the break — don't just lean",
      "Accelerate through the break cone — don't decelerate before the ball",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 4,
      directionChanges: 1,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "15 yds wide x 15 yds deep",
    color: "#3B82F6",
  },
  {
    id: "db-trail-technique",
    name: "DB Trail Technique Drill",
    shortName: "DB Trail",
    category: "DB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 90, label: "A (Press)" },
      { id: "B", x: 40, y: 65, label: "B (Trail Pos)" },
      { id: "C", x: 30, y: 40, label: "C (Trail Deep)" },
      { id: "D", x: 20, y: 15, label: "D (Ball Hawk)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
    ],
    startCone: "A",
    description:
      "DB practices the trail technique: staying on the inside hip of the receiver through the stem, maintaining trail position at the break, and accelerating to the ball at the catch point. Trains the body positioning and acceleration mechanics of elite man-coverage DBs.",
    coachingPoints: [
      "Stay on the inside hip — never let the receiver get inside leverage",
      "Match the receiver's speed — don't sprint ahead or fall behind",
      "Keep your head on a swivel: receiver hip → ball → receiver hands",
      "Accelerate through the receiver at the catch point — play the ball, not the body",
      "Practice with a ball thrown to the final cone for realistic timing",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 0,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "5 yds wide x 30 yds deep",
    color: "#3B82F6",
  },
  {
    id: "db-hip-flip-transition",
    name: "DB Hip Flip & Transition Drill",
    shortName: "DB Hip Flip",
    category: "DB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Start)" },
      { id: "B", x: 50, y: 60, label: "B (Backpedal)" },
      { id: "C", x: 25, y: 35, label: "C (Hip Flip L)" },
      { id: "E", x: 50, y: 15, label: "E (Deep Sprint)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Backpedal", direction: "backward" },
      { from: "B", to: "C", movement: "Drop Step", direction: "lateral-left" },
      { from: "C", to: "E", movement: "Sprint", direction: "forward" },
    ],
    startCone: "A",
    description:
      "DB backpedals to depth, then executes a hip flip (open hips) to either side based on a coach signal, and sprints to the deep cone. Trains the backpedal-to-sprint transition that is the most critical footwork skill for cornerbacks and safeties.",
    coachingPoints: [
      "The hip flip should be explosive — drive your outside foot into the ground",
      "Open your hips fully — don't half-turn",
      "Accelerate immediately after the flip — no wasted steps",
      "Keep your eyes on the QB's release point through the entire transition",
      "Practice both left and right hip flips equally — most DBs have a weak side",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "15 yds wide x 20 yds deep",
    color: "#3B82F6",
  },
  {
    id: "db-pattern-read-break",
    name: "DB Pattern Read & Break Drill",
    shortName: "DB Pattern Read",
    category: "DB Position",
    sports: ["Football"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 90, label: "A (Align)" },
      { id: "B", x: 50, y: 65, label: "B (Cushion)" },
      { id: "C", x: 50, y: 40, label: "C (Read Point)" },
      { id: "D", x: 25, y: 20, label: "D (Out Break)" },
    ],
    path: [
      { from: "A", to: "B", movement: "Backpedal", direction: "backward" },
      { from: "B", to: "C", movement: "Backpedal", direction: "backward" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "DB maintains cushion while backpedaling, reads the receiver's route at the read point (cone C), and breaks to the out-break (cone D) or in-break based on the receiver's stem. Develops the pattern-reading skills that separate elite DBs from average ones.",
    coachingPoints: [
      "Maintain your cushion — don't let the receiver close to within 2 yards",
      "Read the receiver's hips at the read point — hips don't lie",
      "React to the break, not the fake — wait for the commitment",
      "Drive your hips through the break — don't reach with your arms",
      "This drill requires a partner or coach throwing to be most effective",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 1,
      estimatedTime: "5-7 sec",
    },
    fieldDimensions: "15 yds wide x 25 yds deep",
    color: "#3B82F6",
  },
  // ---------------------------------------------------------
  // 21. 40-YARD DASH (combine speed test) -- used by the Race Animator
  // Cones mark the start line and the 10 / 20 / 30 / 40 yard lines.
  // ---------------------------------------------------------
  {
    id: "dash-40",
    name: "40-Yard Dash",
    shortName: "40-YD DASH",
    category: "Speed Testing",
    sports: ["Football", "Track & Field", "Soccer", "Baseball", "Rugby", "Lacrosse", "Basketball", "Hockey"],
    difficulty: "Intermediate",
    cones: [
      { id: "d0", x: 8, y: 50, label: "START" },
      { id: "d10", x: 28, y: 50, label: "10" },
      { id: "d20", x: 48, y: 50, label: "20" },
      { id: "d30", x: 68, y: 50, label: "30" },
      { id: "d40", x: 88, y: 50, label: "FINISH" },
    ],
    path: [{ from: "d0", to: "d40", movement: "Sprint", direction: "forward" }],
    startCone: "d0",
    description:
      "The NFL Combine speed test: a straight 40-yard sprint from a 3-point or staggered start. Record the 10, 20 and 40 yard splits to separate first-step burst from top-end speed.",
    coachingPoints: [
      "Low, aggressive first two steps -- drive the ground away behind you",
      "Rise gradually; reach full upright posture around 20 yards",
      "Keep arms at 90 degrees, hands cheek to hip",
      "Run through the finish line, do not ease up before 40 yards",
    ],
    metrics: {
      totalDistance: "40 yards",
      coneCount: 5,
      directionChanges: 0,
      estimatedTime: "4.4 - 5.5 sec",
    },
    fieldDimensions: "40 yd straight line + 10 yd run-out",
    color: "#F472B6",
  },
];

// ---------------------------------------------------------
// SPORT COLORS
// ---------------------------------------------------------
export const SPORT_COLORS: Record<Sport, string> = {
  "All Sports": "#AAFF00",
  Football: "#F97316",
  Soccer: "#22C55E",
  Basketball: "#F59E0B",
  Baseball: "#EF4444",
  Tennis: "#84CC16",
  Hockey: "#38BDF8",
  Lacrosse: "#A78BFA",
  Rugby: "#FB923C",
  "Track & Field": "#F472B6",
};

export const ALL_SPORTS: Sport[] = [
  "All Sports",
  "Football",
  "Soccer",
  "Basketball",
  "Baseball",
  "Tennis",
  "Hockey",
  "Lacrosse",
  "Rugby",
  "Track & Field",
];

export const CATEGORIES = [
  "All",
  "Linear Shuttle",
  "L-Shape",
  "T-Shape",
  "Slalom",
  "Diagonal",
  "Star Pattern",
  "Zigzag",
  "Lateral Shuffle",
  "Loop Pattern",
  "Box Pattern",
  "Multi-Movement",
  "Transition",
  "Plyometric",
  "Defensive",
  "QB Position",
  "DB Position",
  "Reactive Agility",
  "LB Position",
  "Speed Testing",
];

export const MOVEMENT_COLORS: Record<MovementType, string> = {
  Sprint: "#AAFF00",
  Backpedal: "#F97316",
  Shuffle: "#38BDF8",
  Crossover: "#A78BFA",
  Carioca: "#F472B6",
  "Drop Step": "#FBBF24",
};
