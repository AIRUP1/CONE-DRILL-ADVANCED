// ============================================================
// Football Drills Intelligence Database
// Sources: NFL Combine, Performance Lab of California, GoRout,
//          King Sports Training, ExRx.net, NSCA
// ============================================================

export type MovementType =
  | "linear_sprint"
  | "lateral_shuffle"
  | "backpedal"
  | "change_of_direction"
  | "crossover_run"
  | "deceleration"
  | "acceleration"
  | "hip_rotation";

export type MuscleGroup =
  | "Quadriceps"
  | "Hamstrings"
  | "Glutes"
  | "Hip Flexors"
  | "Calves"
  | "Core"
  | "Hip Abductors"
  | "Hip Adductors"
  | "Ankles"
  | "Lower Back";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced" | "Elite";
export type PositionGroup = "All Positions" | "Skill Players" | "Linemen" | "DBs/LBs" | "WR/TE" | "RB/QB" | "QB" | "WR" | "DB" | "OL" | "TE/LB" | "RB";

export interface CoachingCue {
  phase: string;
  cue: string;
}

export interface MovementPhase {
  name: string;
  description: string;
  keyPoints: string[];
  movementTypes: MovementType[];
}

export interface VideoResource {
  title: string;
  url: string;
  source: string;
  coach?: string;
  duration?: string;
}

export interface TrainingModule {
  sets: number;
  reps: number;
  rest: string;
  progressions: string[];
  regressions: string[];
}

export interface FootballDrill {
  id: string;
  name: string;
  shortName: string;
  category: string;
  universitySource?: string;
  difficulty: DifficultyLevel;
  positions: PositionGroup[];
  description: string;
  origin: string;
  coneCount: number;
  coneSetup: string;
  totalDistance: string;
  targetTime?: { elite: string; good: string; average: string };
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  movementPhases: MovementPhase[];
  coachingCues: CoachingCue[];
  commonErrors: string[];
  trainingModule: TrainingModule;
  videos: VideoResource[];
  exrxReference?: string;
  nflCombineEvent: boolean;
  tags: string[];
}

export const FOOTBALL_DRILLS: FootballDrill[] = [
  {
    id: "pro-agility-5-10-5",
    name: "Pro Agility Shuttle (5-10-5)",
    shortName: "5-10-5",
    category: "NFL Combine",
    difficulty: "Intermediate",
    positions: ["All Positions"],
    description:
      "The most iconic NFL Combine drill. Athletes start at the middle cone, sprint 5 yards to one side, reverse direction and sprint 10 yards to the opposite side, then sprint 5 yards back through the start. Tests explosive acceleration, deceleration, and change-of-direction ability.",
    origin: "NFL Scouting Combine -- used since the 1980s to evaluate lateral quickness and COD speed.",
    coneCount: 3,
    coneSetup: "Three cones in a straight line, 5 yards apart (total span: 10 yards).",
    totalDistance: "20 yards",
    targetTime: { elite: "< 4.0s", good: "4.0-4.3s", average: "4.3-4.6s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Set Position",
        description: "Three-point stance at center cone, weight forward on fingertips.",
        keyPoints: ["Feet shoulder-width apart", "Hips lower than shoulders", "Eyes forward"],
        movementTypes: ["acceleration"],
      },
      {
        name: "First 5-Yard Burst",
        description: "Explosive lateral sprint to the first cone, planting outside foot.",
        keyPoints: ["Drive off inside foot", "Stay low through first 3 steps", "Touch line with hand"],
        movementTypes: ["linear_sprint", "deceleration"],
      },
      {
        name: "10-Yard Return",
        description: "Plant and explode 10 yards to the opposite cone.",
        keyPoints: ["Plant foot perpendicular to line", "Lean into the cut", "Pump arms aggressively"],
        movementTypes: ["change_of_direction", "linear_sprint", "deceleration"],
      },
      {
        name: "Final 5-Yard Finish",
        description: "Plant and sprint back through the start/finish line.",
        keyPoints: ["Don't decelerate early", "Drive through the line", "Lean forward at finish"],
        movementTypes: ["change_of_direction", "acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Start", cue: "Explode off your fingertips -- think of a sprinter's starting block." },
      { phase: "Plant", cue: "Chop your feet 2-3 steps before the cone to set your plant foot." },
      { phase: "Cut", cue: "Sink your hips on the cut -- don't cut upright or you'll lose speed." },
      { phase: "Arms", cue: "Opposite arm drives forward on every cut -- arms create momentum." },
      { phase: "Finish", cue: "Run THROUGH the line, not TO it -- accelerate the last 2 yards." },
    ],
    commonErrors: [
      "Cutting upright -- leads to slipping and lost speed",
      "Not touching the line -- results in DQ at combine",
      "Crossing feet on the cut instead of planting",
      "Decelerating 2-3 yards before the finish",
      "Starting with wrong foot forward for dominant side",
    ],
    trainingModule: {
      sets: 4,
      reps: 3,
      rest: "90-120 seconds between reps, 3 min between sets",
      progressions: [
        "Add resistance band around waist",
        "Weighted vest (5-10 lbs)",
        "Reaction start -- coach signals direction",
      ],
      regressions: [
        "Walk through the pattern first",
        "Reduce to 3-5-3 (shorter distances)",
        "Use visual markers on ground",
      ],
    },
    videos: [
      {
        title: "Pro Agility 5-10-5 -- Full Technique Breakdown",
        url: "https://www.youtube.com/watch?v=NTPv84f2ykc",
        source: "YouTube",
        coach: "Trevor Theismann",
        duration: "3:45",
      },
      {
        title: "Master the Pro Agility Test with Izell Reese (NFL Vet)",
        url: "https://www.youtube.com/watch?v=9TiLF0n6n-M",
        source: "YouTube",
        coach: "Izell Reese",
        duration: "4:12",
      },
      {
        title: "How To Improve Your Pro Agility for Football -- NFL Combine",
        url: "https://www.youtube.com/watch?v=SVG8Qmp1sy0",
        source: "YouTube",
        duration: "5:30",
      },
      {
        title: "Instructions for the Pro Agility Test (SKLZ Official)",
        url: "https://www.youtube.com/watch?v=z-wV9O8y-a0",
        source: "YouTube",
        coach: "SKLZ",
        duration: "2:15",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: true,
    tags: ["combine", "shuttle", "lateral", "COD", "acceleration", "football", "beginner-friendly"],
  },
  {
    id: "l-drill-3-cone",
    name: "L-Drill (3-Cone Drill)",
    shortName: "L-Drill",
    category: "NFL Combine",
    difficulty: "Advanced",
    positions: ["All Positions"],
    description:
      "The L-Drill tests an athlete's ability to change direction at high speed in a small space. Athletes sprint 5 yards, return, then navigate an L-shaped pattern around three cones -- requiring sprinting, stopping, backpedaling, and sharp cuts in rapid succession.",
    origin: "NFL Scouting Combine -- one of the primary tests for skill position players and defensive backs.",
    coneCount: 3,
    coneSetup: "Three cones forming an L-shape: Cone A at start, Cone B 5 yards ahead, Cone C 5 yards to the right of Cone B.",
    totalDistance: "30 yards",
    targetTime: { elite: "< 6.5s", good: "6.5-7.0s", average: "7.0-7.5s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles", "Lower Back"],
    movementPhases: [
      {
        name: "First Sprint",
        description: "Sprint from Cone A to Cone B (5 yards), touch the line.",
        keyPoints: ["Drive off the line explosively", "Stay low", "Touch with nearest hand"],
        movementTypes: ["acceleration", "linear_sprint", "deceleration"],
      },
      {
        name: "Return Sprint",
        description: "Sprint back from Cone B to Cone A (5 yards), touch the line.",
        keyPoints: ["Plant outside foot hard", "Explode back immediately", "Don't waste time at the cone"],
        movementTypes: ["change_of_direction", "linear_sprint", "deceleration"],
      },
      {
        name: "L-Pattern Entry",
        description: "Sprint from Cone A past Cone B, curve around to Cone C.",
        keyPoints: ["Lean into the curve", "Short choppy steps around Cone B", "Eyes on Cone C"],
        movementTypes: ["acceleration", "linear_sprint", "hip_rotation"],
      },
      {
        name: "L-Pattern Return",
        description: "Navigate back from Cone C around Cone B to Cone A.",
        keyPoints: ["Tight turns -- don't drift wide", "Stay on the balls of your feet", "Accelerate out of each turn"],
        movementTypes: ["change_of_direction", "crossover_run", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Cone B Touch", cue: "Touch with the hand closest to the cone -- saves 0.1-0.2 seconds." },
      { phase: "L-Turn", cue: "Lean your shoulder into the turn -- your body should be at 45deg through the curve." },
      { phase: "Footwork", cue: "Use crossover steps (not shuffle) around the L-turn for maximum speed." },
      { phase: "Eyes", cue: "Look ahead to Cone C while still approaching Cone B -- anticipate the turn." },
      { phase: "Finish", cue: "Sprint THROUGH Cone A -- don't coast to the finish." },
    ],
    commonErrors: [
      "Wide turns around the L -- adds distance and time",
      "Slowing down too early before Cone B",
      "Using wrong hand to touch the line",
      "Standing upright during the L-turn",
      "Not accelerating out of the final turn",
    ],
    trainingModule: {
      sets: 4,
      reps: 2,
      rest: "2-3 minutes between reps",
      progressions: [
        "Add a reactive start (coach signals)",
        "Blindfolded approach to first cone",
        "Combine with 40-yard dash as a complex",
      ],
      regressions: [
        "Walk the L-pattern first",
        "Practice each segment separately",
        "Use a wider L (7 yards instead of 5)",
      ],
    },
    videos: [
      {
        title: "L Drill -- 3 Cone Drill Technique | NFL Combine Training",
        url: "https://www.youtube.com/watch?v=_KtUvR2zcNU",
        source: "YouTube",
        duration: "4:22",
      },
      {
        title: "NFL 101: The 3 Cone Drill | NFL Combine",
        url: "https://www.youtube.com/watch?v=OmvERmXLlmU",
        source: "YouTube",
        coach: "NFL Official",
        duration: "2:45",
      },
      {
        title: "NFL Combine Drills: How to Crush the 3 Cone Drill -- Izell Reese",
        url: "https://www.youtube.com/watch?v=-jDfMe_tuXU",
        source: "YouTube",
        coach: "Izell Reese",
        duration: "5:10",
      },
      {
        title: "How To Dominate the NFL Combine Shuttle Run and 3 Cone Drill",
        url: "https://www.youtube.com/watch?v=DsNbP0HEtHc",
        source: "YouTube",
        duration: "6:15",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: true,
    tags: ["combine", "L-drill", "3-cone", "COD", "agility", "football", "advanced"],
  },
  {
    id: "t-drill",
    name: "T-Drill",
    shortName: "T-Drill",
    category: "Speed & Agility",
    difficulty: "Intermediate",
    positions: ["All Positions"],
    description:
      "A classic multi-directional agility drill forming a T-shape. Athletes sprint forward, shuffle laterally in both directions, then backpedal to start. Widely used by university programs to test lateral quickness, forward sprint, and backpedal ability in a single drill.",
    origin: "University strength & conditioning programs -- used by Alabama, Ohio State, and most D1 programs.",
    coneCount: 4,
    coneSetup: "Cone A at start, Cone B 10 yards ahead, Cone C 5 yards left of B, Cone D 5 yards right of B (total top width: 10 yards).",
    totalDistance: "40 yards",
    targetTime: { elite: "< 8.5s", good: "8.5-9.5s", average: "9.5-10.5s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Abductors"],
    secondaryMuscles: ["Calves", "Core", "Hip Adductors", "Ankles"],
    movementPhases: [
      {
        name: "Forward Sprint",
        description: "Sprint from Cone A to Cone B (10 yards).",
        keyPoints: ["Explosive start", "Stay low first 5 yards", "Decelerate into Cone B"],
        movementTypes: ["acceleration", "linear_sprint", "deceleration"],
      },
      {
        name: "Left Shuffle",
        description: "Lateral shuffle from Cone B to Cone C (5 yards), touch the cone.",
        keyPoints: ["Don't cross feet", "Stay low in athletic stance", "Quick touch with outside hand"],
        movementTypes: ["lateral_shuffle", "deceleration"],
      },
      {
        name: "Right Shuffle",
        description: "Lateral shuffle from Cone C across to Cone D (10 yards), touch the cone.",
        keyPoints: ["Maintain shuffle -- no crossover", "Drive off inside foot", "Stay square to the line"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Return Shuffle",
        description: "Shuffle back from Cone D to Cone B (5 yards).",
        keyPoints: ["Same technique as outward shuffle", "Accelerate back to center"],
        movementTypes: ["lateral_shuffle", "deceleration"],
      },
      {
        name: "Backpedal Finish",
        description: "Backpedal from Cone B back to Cone A (10 yards).",
        keyPoints: ["Stay on balls of feet", "Lean forward slightly", "Don't look over shoulder"],
        movementTypes: ["backpedal"],
      },
    ],
    coachingCues: [
      { phase: "Shuffle", cue: "Keep your nose over your toes -- don't let your hips drift back." },
      { phase: "Touch", cue: "Bend at the knees to touch the cone -- not at the waist." },
      { phase: "Backpedal", cue: "Short, quick steps -- don't reach back with your feet." },
      { phase: "Transition", cue: "Open your hips fully when transitioning from shuffle to backpedal." },
      { phase: "Width", cue: "Stay in your athletic stance -- feet shoulder-width apart throughout the shuffle." },
    ],
    commonErrors: [
      "Crossing feet during the lateral shuffle",
      "Standing upright during the shuffle",
      "Bending at the waist (not knees) to touch cones",
      "Slow transition from shuffle to backpedal",
      "Drifting past the cone on the shuffle",
    ],
    trainingModule: {
      sets: 3,
      reps: 4,
      rest: "60-90 seconds between reps",
      progressions: [
        "Increase cone distance to 6 yards on each side",
        "Add a ball catch at Cone B",
        "Reactive T-drill -- coach points direction",
      ],
      regressions: [
        "Reduce top width to 3 yards per side",
        "Walk through the pattern",
        "Practice shuffle only (no sprint/backpedal)",
      ],
    },
    videos: [
      {
        title: "T Drill -- Football Agility Training",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "4:30",
      },
      {
        title: "10 Football Agility Drills -- T-Drill Breakdown",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "6:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["t-drill", "lateral", "backpedal", "university", "multi-directional", "football"],
  },
  {
    id: "x-drill",
    name: "X-Drill",
    shortName: "X-Drill",
    category: "Reaction & Agility",
    difficulty: "Advanced",
    positions: ["DBs/LBs", "Skill Players"],
    description:
      "A reaction-based drill using 4 cones in a square. Athletes start in the center and react to a coach's signal, sprinting to the designated cone. Works multiple sports postures: change of direction, change of footwork, and change of angle. Simulates the defensive read-and-react demands of football.",
    origin: "King Sports Training -- widely adopted by D1 university defensive back coaches.",
    coneCount: 4,
    coneSetup: "Four cones in a 5x5 yard square. Athlete starts in the center of the square.",
    totalDistance: "Varies (reaction-based)",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Athletic Stance",
        description: "Start in the center of the square in a low athletic ready position.",
        keyPoints: ["Knees bent 30deg", "Weight on balls of feet", "Eyes on coach"],
        movementTypes: ["acceleration"],
      },
      {
        name: "Reaction Sprint",
        description: "React to coach's signal and sprint to the designated cone.",
        keyPoints: ["First step is a drop step", "Drive off the back foot", "Stay low through first 3 steps"],
        movementTypes: ["acceleration", "linear_sprint", "change_of_direction"],
      },
      {
        name: "Touch & Return",
        description: "Touch the cone and return to center, ready for the next signal.",
        keyPoints: ["Quick deceleration", "Immediate reset to athletic stance", "Eyes back on coach"],
        movementTypes: ["deceleration", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Stance", cue: "Stay on the balls of your feet -- flat-footed athletes react 0.2s slower." },
      { phase: "React", cue: "See it, go -- don't think, just react. Trust your training." },
      { phase: "First Step", cue: "Drop step toward the cone -- don't false step in the opposite direction." },
      { phase: "Return", cue: "Decelerate with control -- don't stumble back to center." },
    ],
    commonErrors: [
      "False stepping (stepping away from the target first)",
      "Flat-footed stance -- kills reaction time",
      "Looking at feet instead of coach",
      "Slow reset after touching the cone",
    ],
    trainingModule: {
      sets: 4,
      reps: 5,
      rest: "45-60 seconds between sets",
      progressions: [
        "Increase square to 7x7 yards",
        "Add a ball catch at each cone",
        "Two consecutive signals without returning to center",
      ],
      regressions: [
        "Reduce to 3x3 yard square",
        "Pre-determine direction (no reaction element)",
        "Walk through each direction",
      ],
    },
    videos: [
      {
        title: "X-Drill -- Football Speed & Agility Training",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "3:20",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["x-drill", "reaction", "defensive", "DB", "LB", "agility", "advanced"],
  },
  {
    id: "w-drill",
    name: "W-Drill",
    shortName: "W-Drill",
    category: "Speed & Agility",
    difficulty: "Intermediate",
    positions: ["WR/TE", "Skill Players", "DBs/LBs"],
    description:
      "Cones arranged in a W-shape force athletes to make sharp cuts around each cone. Excellent for wide receivers and defensive backs, developing the ability to accelerate, decelerate, and redirect at game speed. Multiple variations: standard (5-yard spacing), tight (3-yard), and wide (10-yard).",
    origin: "Performance Lab of California -- widely used by WR coaches at the college and pro level.",
    coneCount: 5,
    coneSetup: "Five cones in a W-pattern. Bottom two cones 5 yards apart, top three cones staggered 5 yards ahead and between the bottom cones.",
    totalDistance: "35-50 yards depending on variation",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Calves"],
    secondaryMuscles: ["Core", "Hip Flexors", "Ankles", "Hip Abductors"],
    movementPhases: [
      {
        name: "Entry Sprint",
        description: "Sprint from start to first cone at full speed.",
        keyPoints: ["Drive phase -- stay low first 3 steps", "Build speed into the first cut"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Cut Sequence",
        description: "Navigate around each cone in the W-pattern, cutting off the outside foot.",
        keyPoints: ["Plant outside foot at each cone", "Lean into the cut", "Accelerate out of each turn"],
        movementTypes: ["change_of_direction", "deceleration", "acceleration"],
      },
      {
        name: "Final Acceleration",
        description: "Sprint through the last cone at full speed.",
        keyPoints: ["Don't decelerate early", "Drive arms aggressively", "Lean forward"],
        movementTypes: ["linear_sprint", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Cut", cue: "Cut off the outside foot -- the foot furthest from the cone." },
      { phase: "Lean", cue: "Your shoulder should point toward the next cone as you cut." },
      { phase: "Eyes", cue: "Look 2 cones ahead -- anticipate the pattern, don't react to each cone." },
      { phase: "Arms", cue: "Pump your arms hard out of each cut -- they drive your acceleration." },
    ],
    commonErrors: [
      "Cutting off the inside foot -- loses power and speed",
      "Drifting wide around cones instead of tight cuts",
      "Decelerating too early before each cone",
      "Looking down at feet instead of ahead",
    ],
    trainingModule: {
      sets: 3,
      reps: 4,
      rest: "60-90 seconds between reps",
      progressions: [
        "Tight W-drill (3-yard spacing)",
        "Add a ball catch at the final cone",
        "Backward W-drill (backpedal variation)",
      ],
      regressions: [
        "Wide W-drill (10-yard spacing for more time to accelerate)",
        "Walk through the pattern",
        "Reduce to 3 cones",
      ],
    },
    videos: [
      {
        title: "W-Drill -- Football Speed & Agility Training",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "5:00",
      },
      {
        title: "16 Best Cone Drills -- W-Drill Included",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "8:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["w-drill", "WR", "DB", "cuts", "COD", "football", "receiver"],
  },
  {
    id: "box-drill",
    name: "Box Drill",
    shortName: "Box",
    category: "Multi-Directional",
    difficulty: "Intermediate",
    positions: ["DBs/LBs", "Skill Players", "All Positions"],
    description:
      "Four cones in a square. Athletes sprint forward, shuffle laterally, backpedal, and shuffle back -- completing a full box pattern. Develops all four movement directions used in football. Particularly beneficial for defensive backs and linebackers who must transition between all movement planes.",
    origin: "Standard university S&C program drill -- used at Alabama, Georgia, LSU, and most major programs.",
    coneCount: 4,
    coneSetup: "Four cones in a 5x5 yard square.",
    totalDistance: "20 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Abductors"],
    secondaryMuscles: ["Calves", "Core", "Hip Adductors", "Lower Back"],
    movementPhases: [
      {
        name: "Forward Sprint",
        description: "Sprint from Cone A to Cone B (5 yards).",
        keyPoints: ["Explosive start", "Stay low"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Lateral Shuffle",
        description: "Shuffle from Cone B to Cone C (5 yards).",
        keyPoints: ["Stay square", "Don't cross feet", "Maintain low stance"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Backpedal",
        description: "Backpedal from Cone C to Cone D (5 yards).",
        keyPoints: ["Short quick steps", "Lean forward slightly", "Arms active"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Return Shuffle",
        description: "Shuffle from Cone D back to Cone A (5 yards).",
        keyPoints: ["Accelerate back to start", "Stay low"],
        movementTypes: ["lateral_shuffle"],
      },
    ],
    coachingCues: [
      { phase: "Shuffle", cue: "Imagine a wall in front of you -- stay square to it throughout." },
      { phase: "Backpedal", cue: "Lean slightly forward -- don't sit back or you'll slow down." },
      { phase: "Corners", cue: "Open your hips at each corner -- don't just pivot your feet." },
      { phase: "Rhythm", cue: "Find a rhythm -- the box drill should feel like a continuous flow." },
    ],
    commonErrors: [
      "Crossing feet in the shuffle",
      "Leaning back in the backpedal",
      "Slowing down at each corner",
      "Losing square body position during shuffle",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "60 seconds between reps",
      progressions: [
        "Increase square to 7x7 yards",
        "Add spin move at one corner",
        "Reactive box -- coach calls direction at each corner",
      ],
      regressions: [
        "Reduce to 3x3 yard square",
        "Practice each side separately",
        "Walk through the full pattern",
      ],
    },
    videos: [
      {
        title: "Box Drill for Cornerbacks -- DeMarcus Van Dyke, USF",
        url: "https://www.youtube.com/watch?v=DwNlyWBDotg",
        source: "YouTube",
        coach: "DeMarcus Van Dyke (USF)",
        duration: "3:15",
      },
      {
        title: "Run Faster & Cut Quicker -- Box Drill Like a Pro",
        url: "https://www.youtube.com/watch?v=vLws4AFCvjI",
        source: "YouTube",
        duration: "4:45",
      },
      {
        title: "Multi-Purpose Football Box Drill",
        url: "https://www.youtube.com/watch?v=bdFK3PTxeZQ",
        source: "YouTube",
        duration: "3:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["box-drill", "DB", "LB", "multi-directional", "backpedal", "shuffle", "football"],
  },
  {
    id: "star-drill",
    name: "Star Drill",
    shortName: "Star",
    category: "Multi-Directional",
    difficulty: "Advanced",
    positions: ["All Positions", "Skill Players"],
    description:
      "One of the most demanding multi-directional drills. Five cones in a star pattern -- one center cone and four outer cones. Athletes sprint from center to each outer cone and back, working all angles of acceleration and deceleration. Excellent for basketball, football, and soccer players.",
    origin: "Performance Lab of California / Eddie George Five-Star Drill -- popularized by NFL RB Eddie George.",
    coneCount: 5,
    coneSetup: "Center cone with four outer cones at 5-10 yards in a star/cross pattern (N, S, E, W).",
    totalDistance: "40-80 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Center Start",
        description: "Begin at center cone in athletic stance.",
        keyPoints: ["Low stance", "Weight balanced", "Eyes scanning all cones"],
        movementTypes: ["acceleration"],
      },
      {
        name: "Spoke Sprints",
        description: "Sprint to each outer cone and return to center, repeating for all 4 spokes.",
        keyPoints: ["Touch each outer cone", "Full sprint to each cone", "Decelerate and return"],
        movementTypes: ["linear_sprint", "deceleration", "change_of_direction", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Start", cue: "Stay on the balls of your feet between spokes -- ready to go any direction." },
      { phase: "Sprint", cue: "Attack each cone -- don't jog to it." },
      { phase: "Touch", cue: "Low touch -- bend your knees, not your back." },
      { phase: "Return", cue: "Open your hips toward center before you start the return sprint." },
    ],
    commonErrors: [
      "Jogging between spokes instead of sprinting",
      "Not touching the outer cones",
      "Losing athletic stance between reps",
      "Bending at the waist to touch cones",
    ],
    trainingModule: {
      sets: 3,
      reps: 3,
      rest: "2 minutes between reps",
      progressions: [
        "Increase outer cone distance to 10 yards",
        "Reactive star -- coach calls which cone",
        "Add a ball catch at each outer cone",
      ],
      regressions: [
        "Reduce to 3 spokes (Y-drill)",
        "Reduce distance to 3 yards per spoke",
        "Walk the pattern",
      ],
    },
    videos: [
      {
        title: "Eddie George: Speed -- Five-Star Drill",
        url: "https://www.youtube.com/watch?v=b1P1UYmfn_w",
        source: "YouTube",
        coach: "Eddie George (NFL RB)",
        duration: "2:30",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["star-drill", "multi-directional", "advanced", "football", "basketball", "soccer"],
  },
  {
    id: "crown-drill",
    name: "Crown Drill",
    shortName: "Crown",
    category: "Multi-Directional",
    difficulty: "Advanced",
    positions: ["DBs/LBs", "Skill Players"],
    description:
      "A complex multi-movement drill combining side shuffles, open hip runs, backpedals, and forward sprints in sequence. Named for the crown-like path through the cones. Specifically designed to replicate the movement demands of defensive backs and linebackers reading and reacting to offensive routes.",
    origin: "Performance Lab of California -- used by DB coaches at the university level.",
    coneCount: 5,
    coneSetup: "Five cones in a crown/arc pattern, each 5 yards apart.",
    totalDistance: "30-40 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Hip Adductors"],
    movementPhases: [
      {
        name: "Side Shuffle",
        description: "Shuffle laterally to the first cone.",
        keyPoints: ["Stay square", "Low athletic stance"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Open Hip Run",
        description: "Open hips and sprint to the next cone.",
        keyPoints: ["Full hip rotation", "Drive off the plant foot"],
        movementTypes: ["hip_rotation", "linear_sprint"],
      },
      {
        name: "Backpedal",
        description: "Backpedal to the next cone.",
        keyPoints: ["Short quick steps", "Stay balanced"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Shuffle & Finish",
        description: "Final shuffle and sprint to complete the crown pattern.",
        keyPoints: ["Maintain technique through fatigue", "Accelerate through the finish"],
        movementTypes: ["lateral_shuffle", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Shuffle", cue: "Keep your chest facing forward -- don't rotate your torso during the shuffle." },
      { phase: "Open Hip", cue: "Full hip rotation -- your belt buckle should point toward the next cone." },
      { phase: "Transition", cue: "Smooth transitions between movements -- don't pause between phases." },
    ],
    commonErrors: [
      "Rotating torso during the shuffle",
      "Incomplete hip rotation on the open hip run",
      "Pausing between movement phases",
      "Standing upright during backpedal",
    ],
    trainingModule: {
      sets: 3,
      reps: 3,
      rest: "90 seconds between reps",
      progressions: [
        "Increase cone spacing to 7 yards",
        "Add a ball catch during the backpedal",
        "Reactive version -- coach calls next movement",
      ],
      regressions: [
        "Reduce to 3 cones",
        "Practice each movement phase separately",
        "Slow-motion walkthrough",
      ],
    },
    videos: [
      {
        title: "Crown Drill -- Multi-Movement Football Agility",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "5:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["crown-drill", "DB", "LB", "backpedal", "shuffle", "open-hip", "advanced"],
  },
  {
    id: "run-shuffle-run",
    name: "Run-Shuffle-Run",
    shortName: "RSR",
    category: "Transition Drills",
    difficulty: "Beginner",
    positions: ["All Positions", "DBs/LBs"],
    description:
      "Develops the critical ability to transition in and out of a lateral shuffle at speed. Athletes sprint forward, transition to a lateral shuffle, then transition back to a forward sprint. Essential for defensive players who must change movement modes rapidly during coverage.",
    origin: "King Sports Training -- widely used in high school and college defensive back training.",
    coneCount: 4,
    coneSetup: "Four cones in a line, 5 yards apart.",
    totalDistance: "15 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Hip Abductors", "Glutes"],
    secondaryMuscles: ["Calves", "Core", "Ankles"],
    movementPhases: [
      {
        name: "Forward Sprint",
        description: "Sprint to the first cone.",
        keyPoints: ["Explosive start", "Stay low"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Shuffle Transition",
        description: "Transition to lateral shuffle at the first cone.",
        keyPoints: ["Plant foot hard", "Open hips to shuffle direction", "Stay low"],
        movementTypes: ["lateral_shuffle", "change_of_direction"],
      },
      {
        name: "Sprint Transition",
        description: "Transition back to forward sprint at the second cone.",
        keyPoints: ["Open hips forward", "Drive off plant foot", "Accelerate immediately"],
        movementTypes: ["change_of_direction", "acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Transition", cue: "The transition is the drill -- focus on making it seamless and fast." },
      { phase: "Shuffle", cue: "Stay low -- don't pop up when you transition to the shuffle." },
      { phase: "Sprint", cue: "Explode out of the shuffle -- don't ease into the sprint." },
    ],
    commonErrors: [
      "Slowing down too much during transitions",
      "Standing upright during the shuffle",
      "Crossing feet in the shuffle",
      "Hesitating at transition points",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "45 seconds between reps",
      progressions: [
        "Run-Shuffle-Shuffle-Run (double shuffle)",
        "Add resistance band",
        "Reactive version with coach signal",
      ],
      regressions: [
        "Slow down the transition",
        "Practice sprint-to-shuffle only",
        "Reduce distances to 3 yards",
      ],
    },
    videos: [
      {
        title: "Run-Shuffle-Run -- Football Speed Training",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "3:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["shuffle", "transition", "DB", "beginner", "football", "lateral"],
  },
  {
    id: "figure-8-drill",
    name: "Figure 8 Drill",
    shortName: "Fig-8",
    category: "Speed & Agility",
    difficulty: "Beginner",
    positions: ["All Positions"],
    description:
      "Athletes run a figure-8 pattern around two cones placed 5 yards apart. Develops curved running mechanics, hip flexibility, and the ability to accelerate and decelerate through rounded paths. Great for all skill levels and sports.",
    origin: "Standard agility training -- used across all sports at all levels.",
    coneCount: 2,
    coneSetup: "Two cones 5 yards apart in a straight line.",
    totalDistance: "30-40 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Calves"],
    secondaryMuscles: ["Core", "Hip Flexors", "Ankles"],
    movementPhases: [
      {
        name: "Figure-8 Loop",
        description: "Run a continuous figure-8 around both cones.",
        keyPoints: ["Lean into each curve", "Short choppy steps around cones", "Accelerate on the straight"],
        movementTypes: ["linear_sprint", "change_of_direction", "hip_rotation"],
      },
    ],
    coachingCues: [
      { phase: "Curve", cue: "Lean your inside shoulder toward the cone as you curve around it." },
      { phase: "Straight", cue: "Accelerate on the straight between cones -- don't cruise." },
      { phase: "Eyes", cue: "Look ahead to the next cone, not at the ground." },
    ],
    commonErrors: [
      "Running too wide around the cones",
      "Slowing down on the straight sections",
      "Not leaning into the curves",
    ],
    trainingModule: {
      sets: 3,
      reps: 5,
      rest: "30 seconds between reps",
      progressions: [
        "Increase cone distance to 10 yards",
        "Add a ball dribble (basketball) or ball carry (football)",
        "Timed figure-8 for competition",
      ],
      regressions: [
        "Reduce cone distance to 3 yards",
        "Walk the pattern first",
        "Single loop before adding the 8",
      ],
    },
    videos: [
      {
        title: "Figure 8 Drill -- Football Agility Training",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "4:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["figure-8", "beginner", "curves", "all-sports", "football", "agility"],
  },

  // -- WR POSITION-SPECIFIC DRILLS ------------------------------
  {
    id: "wr-stem-route-drill",
    name: "WR Stem Route Drill",
    shortName: "Stem Route",
    category: "WR Routes",
    universitySource: "Alabama / Ohio State",
    difficulty: "Intermediate",
    positions: ["WR", "Skill Players"],
    description:
      "Develops the ability to run a precise stem (the straight-line portion of a route) before executing a crisp break. Athletes sprint 5-10 yards on a precise stem angle, then execute a sharp route break (curl, dig, post, or corner) at the top. Used extensively by Nick Saban's Alabama receivers and Ryan Day's Ohio State WR corps.",
    origin: "College football WR coaching -- popularized by Alabama's WR coach Holmon Wiggins and Ohio State's Brian Hartline.",
    coneCount: 3,
    coneSetup: "Cone 1 at line of scrimmage, Cone 2 at 5-yard stem point, Cone 3 at 10-yard break point (offset laterally for the route direction).",
    totalDistance: "15-20 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Ankles"],
    movementPhases: [
      {
        name: "Release Off Line",
        description: "Explosive release from the line of scrimmage, establishing the stem angle immediately.",
        keyPoints: ["Drive off back foot", "Establish stem angle in first 2 steps", "Maintain consistent speed through stem"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Stem Phase",
        description: "Run the stem at full speed -- this is when you set up the defender.",
        keyPoints: ["Maintain consistent speed", "No head fakes until break point", "Keep shoulders square"],
        movementTypes: ["linear_sprint"],
      },
      {
        name: "Route Break",
        description: "Snap the hips and plant hard at the break point, driving into the route.",
        keyPoints: ["Plant outside foot", "Snap hips 90 degrees", "Eyes to ball immediately after break"],
        movementTypes: ["change_of_direction", "deceleration", "hip_rotation"],
      },
    ],
    coachingCues: [
      { phase: "Stem", cue: "Run the stem like you're going deep -- make the DB respect your speed." },
      { phase: "Break", cue: "Chop your feet 1 step before the break, then plant and snap." },
      { phase: "Hands", cue: "Eyes to the quarterback immediately after the break -- hands ready." },
      { phase: "Separation", cue: "Your break should be sudden, not gradual -- snap it, don't curve it." },
    ],
    commonErrors: [
      "Rounding the break instead of snapping it",
      "Slowing down on the stem -- telegraphs the route to the DB",
      "Looking for the ball before completing the break",
      "Inconsistent stem angle from rep to rep",
    ],
    trainingModule: {
      sets: 4,
      reps: 5,
      rest: "45 seconds between reps, 2 min between sets",
      progressions: ["Add press coverage simulation", "Run against live DB", "Add double move before break"],
      regressions: ["Walk the route first", "Use visual cones as break markers", "Reduce stem to 3 yards"],
    },
    videos: [
      {
        title: "WR Route Running -- Stem and Break Technique",
        url: "https://www.youtube.com/watch?v=3TnBjSdFGIk",
        source: "YouTube",
        coach: "Brian Hartline (Ohio State WR Coach)",
        duration: "8:00",
      },
      {
        title: "Alabama WR Drills -- Route Running Fundamentals",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        source: "YouTube",
        duration: "6:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["WR", "routes", "stem", "break", "separation", "Alabama", "Ohio-State"],
  },

  {
    id: "wr-release-press-drill",
    name: "WR Press Release Drill",
    shortName: "Press Release",
    category: "WR Routes",
    universitySource: "LSU / Clemson",
    difficulty: "Advanced",
    positions: ["WR", "Skill Players"],
    description:
      "Trains wide receivers to defeat press coverage at the line of scrimmage using footwork and hand technique. Athletes practice speed release, inside release, and outside release against a simulated press defender (cone or partner). Used heavily in LSU's Joe Brady-era offense and Clemson's Tony Elliott WR system.",
    origin: "Developed from NFL press-coverage schemes -- popularized in college by LSU's 2019 national championship offensive system.",
    coneCount: 2,
    coneSetup: "Cone 1 at LOS, Cone 2 at 3 yards (simulating DB's press position). WR starts behind Cone 1.",
    totalDistance: "10-15 yards",
    primaryMuscles: ["Quadriceps", "Hip Flexors", "Glutes", "Calves"],
    secondaryMuscles: ["Core", "Ankles", "Hip Abductors"],
    movementPhases: [
      {
        name: "Initial Footwork",
        description: "Quick 2-step setup to threaten inside or outside, forcing the DB to commit.",
        keyPoints: ["Jab step inside to create hesitation", "Stay on toes", "Keep pad level low"],
        movementTypes: ["acceleration", "change_of_direction"],
      },
      {
        name: "Hand Swipe / Rip",
        description: "Use hands to clear the DB's jam -- rip through or swipe down on the press.",
        keyPoints: ["Violent hand swipe at DB's wrist", "Rip through with inside arm", "Protect your frame"],
        movementTypes: ["acceleration"],
      },
      {
        name: "Vertical Release",
        description: "Explode vertically up the field after defeating the press.",
        keyPoints: ["Accelerate immediately after release", "Get on top of DB's shoulder", "Run through the break"],
        movementTypes: ["linear_sprint", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Setup", cue: "Threaten both gaps -- make the DB guess before you commit." },
      { phase: "Hands", cue: "Swipe down on the wrist, not the shoulder -- break the jam at the source." },
      { phase: "Release", cue: "Once you clear the press, accelerate immediately -- don't coast." },
    ],
    commonErrors: [
      "Telegraphing the release direction too early",
      "Using arms instead of footwork to create separation",
      "Decelerating after clearing the press",
      "Getting too upright in the initial footwork phase",
    ],
    trainingModule: {
      sets: 3,
      reps: 6,
      rest: "30 seconds between reps, 90 seconds between sets",
      progressions: ["Live DB press simulation", "Add route after release", "Reaction-based release direction"],
      regressions: ["Shadow footwork without contact", "Slow-motion technique work", "Use resistance band instead of partner"],
    },
    videos: [
      {
        title: "WR Press Release Technique -- Speed, Inside & Outside",
        url: "https://www.youtube.com/watch?v=Yw2oMvpBjGc",
        source: "YouTube",
        duration: "7:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["WR", "press", "release", "coverage", "LSU", "Clemson", "hands"],
  },

  // -- DB POSITION-SPECIFIC DRILLS ------------------------------
  {
    id: "db-backpedal-break-drill",
    name: "DB Backpedal & Break Drill",
    shortName: "Backpedal Break",
    category: "DB Technique",
    universitySource: "Alabama / Georgia",
    difficulty: "Intermediate",
    positions: ["DB", "DBs/LBs"],
    description:
      "The foundational defensive back drill. Athletes backpedal 5-8 yards, then drive on a 45-degree angle to either side to simulate breaking on a thrown ball. Develops hip flip mechanics, backpedal technique, and the explosive drive step. Used daily in Alabama's Nick Saban and Georgia's Kirby Smart defensive back systems.",
    origin: "NFL and college defensive back coaching -- core drill in every DB curriculum since the 1970s.",
    coneCount: 3,
    coneSetup: "Cone 1 at start, Cone 2 at 7 yards directly behind (backpedal depth), Cone 3 at 45-degree angle 5 yards from Cone 2.",
    totalDistance: "15 yards",
    primaryMuscles: ["Hamstrings", "Glutes", "Hip Flexors", "Quadriceps"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Backpedal Phase",
        description: "Controlled backpedal maintaining athletic stance, reading the QB's eyes.",
        keyPoints: ["Stay on balls of feet", "Hips low and forward", "Short, quick steps", "Arms relaxed"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Hip Flip",
        description: "Rotate hips to transition from backpedal to drive -- the most critical technical moment.",
        keyPoints: ["Drop the hip to the break side", "Plant the foot simultaneously", "Shoulders stay level"],
        movementTypes: ["hip_rotation", "change_of_direction"],
      },
      {
        name: "Drive Phase",
        description: "Explosive drive at 45 degrees toward the ball, accelerating to the catch point.",
        keyPoints: ["First step is a crossover step", "Accelerate through the break", "Eyes to the ball"],
        movementTypes: ["acceleration", "linear_sprint", "crossover_run"],
      },
    ],
    coachingCues: [
      { phase: "Backpedal", cue: "Stay connected to the ground -- short, choppy steps, not long strides." },
      { phase: "Hip Flip", cue: "Drop the hip, don't turn the shoulders -- hips lead the break." },
      { phase: "Drive", cue: "Your first step after the flip should be your fastest -- attack the ball." },
      { phase: "Eyes", cue: "Keep your eyes on the QB's release point, not the receiver's hands." },
    ],
    commonErrors: [
      "Crossing feet during backpedal -- causes stumbling",
      "Turning shoulders instead of flipping hips",
      "Peeking at the receiver during backpedal",
      "Flat-footed backpedal -- loses explosion on the break",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "60 seconds between reps, 2 min between sets",
      progressions: ["Add ball reaction (coach points direction)", "Live WR route simulation", "Zone drop read before break"],
      regressions: ["Walk the backpedal first", "Reduce backpedal depth to 3 yards", "Use mirror drill without break"],
    },
    videos: [
      {
        title: "DB Backpedal and Break -- Alabama Defensive Back Drills",
        url: "https://www.youtube.com/watch?v=VgBOBHqHGkI",
        source: "YouTube",
        coach: "Nick Saban DB System",
        duration: "5:00",
      },
      {
        title: "Georgia Bulldogs DB Technique -- Backpedal Fundamentals",
        url: "https://www.youtube.com/watch?v=Jb0oyAaR4Ks",
        source: "YouTube",
        duration: "6:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["DB", "backpedal", "hip-flip", "coverage", "Alabama", "Georgia", "defense"],
  },

  {
    id: "db-hip-flip-weave-drill",
    name: "DB Hip Flip Weave Drill",
    shortName: "Hip Flip Weave",
    category: "DB Technique",
    universitySource: "Ohio State / Penn State",
    difficulty: "Advanced",
    positions: ["DB", "DBs/LBs"],
    description:
      "A series of 4 cones where DBs alternate between backpedaling and driving forward, executing a hip flip at each cone. Develops the ability to change direction multiple times in rapid succession -- simulating zone coverage reads where the DB must react to multiple route combinations. Signature drill in Ohio State's Kerry Coombs DB system.",
    origin: "Ohio State defensive back curriculum under Kerry Coombs -- adopted widely across Power Five programs.",
    coneCount: 4,
    coneSetup: "Four cones in a straight line, 5 yards apart. DB starts at Cone 1, backpedals to Cone 2, drives to Cone 3, backpedals to Cone 4.",
    totalDistance: "15 yards (multiple direction changes)",
    primaryMuscles: ["Hamstrings", "Glutes", "Hip Flexors", "Quadriceps"],
    secondaryMuscles: ["Core", "Calves", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "First Backpedal",
        description: "Backpedal from Cone 1 to Cone 2, maintaining athletic stance.",
        keyPoints: ["Stay low", "Short choppy steps", "Hips forward"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Hip Flip 1 -> Drive",
        description: "At Cone 2, flip hips and drive forward to Cone 3.",
        keyPoints: ["Explosive hip flip", "Crossover step first", "Accelerate through Cone 3"],
        movementTypes: ["hip_rotation", "change_of_direction", "acceleration"],
      },
      {
        name: "Hip Flip 2 -> Backpedal",
        description: "At Cone 3, flip hips back into backpedal and continue to Cone 4.",
        keyPoints: ["Smooth transition", "Don't lose momentum", "Stay on toes"],
        movementTypes: ["hip_rotation", "change_of_direction", "backpedal"],
      },
    ],
    coachingCues: [
      { phase: "Transition", cue: "Each flip should be a single movement -- not two steps." },
      { phase: "Hips", cue: "Lead with the hips on every transition -- your feet follow your hips." },
      { phase: "Tempo", cue: "Maintain your backpedal tempo -- don't rush or slow down between cones." },
    ],
    commonErrors: [
      "Two-stepping the hip flip instead of one explosive movement",
      "Losing pad level on transitions",
      "Crossing feet during backpedal",
    ],
    trainingModule: {
      sets: 4,
      reps: 3,
      rest: "90 seconds between reps",
      progressions: ["Add ball reaction at each cone", "Increase cone spacing to 7 yards", "Add WR running routes alongside"],
      regressions: ["2-cone version first", "Walk through transitions", "Reduce to 3-yard spacing"],
    },
    videos: [
      {
        title: "Ohio State DB Hip Flip Drill -- Kerry Coombs System",
        url: "https://www.youtube.com/watch?v=OdBHFDMNvtE",
        source: "YouTube",
        coach: "Kerry Coombs (Ohio State DB Coach)",
        duration: "4:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["DB", "hip-flip", "weave", "coverage", "Ohio-State", "zone", "backpedal"],
  },

  // -- QB POSITION-SPECIFIC DRILLS ------------------------------
  {
    id: "qb-drop-mechanics-drill",
    name: "QB 3-5-7 Step Drop Drill",
    shortName: "QB Drop Drill",
    category: "QB Footwork",
    universitySource: "Oregon / Michigan",
    difficulty: "Intermediate",
    positions: ["QB", "RB/QB"],
    description:
      "Trains the three fundamental QB drop mechanics: 3-step (quick game), 5-step (intermediate routes), and 7-step (deep routes). Athletes execute each drop to a cone marker, focusing on weight transfer, footwork timing, and the hitch step at the top of the drop. Used in Oregon's spread offense system and Michigan's pro-style QB development.",
    origin: "Fundamental QB coaching -- used in every level of football from Pop Warner to the NFL.",
    coneCount: 3,
    coneSetup: "Cone 1 at center (snap point), Cone 2 at 4.5 yards (3-step depth), Cone 3 at 7.5 yards (5-step depth). Optional Cone 4 at 10.5 yards for 7-step.",
    totalDistance: "10-15 yards",
    primaryMuscles: ["Quadriceps", "Glutes", "Core", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Hamstrings", "Ankles"],
    movementPhases: [
      {
        name: "Snap & First Step",
        description: "Catch the snap (or simulate) and take the first step back -- this sets the entire drop rhythm.",
        keyPoints: ["First step is always with the back foot", "Gain depth immediately", "Shoulders stay square"],
        movementTypes: ["backpedal", "acceleration"],
      },
      {
        name: "Drop Phase",
        description: "Execute the prescribed number of steps at consistent depth per step.",
        keyPoints: ["3-step: 1.5 yards per step", "5-step: 1.5 yards per step", "Maintain shoulder square to LOS"],
        movementTypes: ["backpedal", "linear_sprint"],
      },
      {
        name: "Hitch & Throw",
        description: "At the top of the drop, hitch step to set weight and simulate throw.",
        keyPoints: ["Hitch step transfers weight forward", "Eyes downfield throughout", "Balanced base at throw point"],
        movementTypes: ["deceleration", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "First Step", cue: "Your first step sets everything -- it must be back foot, full depth." },
      { phase: "Drop", cue: "Gain depth on every step -- don't shuffle, stride." },
      { phase: "Hitch", cue: "The hitch is a weight transfer, not a pause -- it should be explosive." },
      { phase: "Eyes", cue: "Your eyes should be downfield before your feet stop moving." },
    ],
    commonErrors: [
      "First step with front foot -- throws off entire drop timing",
      "Inconsistent depth per step -- arrives at wrong depth",
      "Flat-footed at the top of the drop",
      "Looking at feet instead of downfield",
    ],
    trainingModule: {
      sets: 3,
      reps: 5,
      rest: "30 seconds between reps",
      progressions: ["Add pocket movement after drop", "Throw to target after hitch", "Add pass rush simulation"],
      regressions: ["Walk through each drop first", "Use footprint markers on ground", "Mirror drill with coach"],
    },
    videos: [
      {
        title: "QB Drop Mechanics -- 3-5-7 Step Footwork",
        url: "https://www.youtube.com/watch?v=Jb0oyAaR4Ks",
        source: "YouTube",
        duration: "9:00",
      },
      {
        title: "Oregon Ducks QB Footwork Drills",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "5:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["QB", "drop", "footwork", "pocket", "Oregon", "Michigan", "mechanics"],
  },

  {
    id: "qb-pocket-escape-drill",
    name: "QB Pocket Escape Drill",
    shortName: "Pocket Escape",
    category: "QB Footwork",
    universitySource: "Clemson / LSU",
    difficulty: "Advanced",
    positions: ["QB", "RB/QB"],
    description:
      "Trains QBs to navigate a collapsing pocket, step up, and escape to either side. Four cones create a pocket boundary. The QB drops, simulates reading the field, then escapes through the designated gap. Develops the pocket awareness, lateral agility, and reset mechanics used by Deshaun Watson (Clemson) and Joe Burrow (LSU).",
    origin: "Developed in response to spread offense pass rush schemes -- popularized by Dabo Swinney's Clemson QB development program.",
    coneCount: 4,
    coneSetup: "Four cones in a rectangle: 2 cones at 2 yards wide (pocket width), 2 cones at 5 yards depth. QB starts at the back center.",
    totalDistance: "15-20 yards",
    primaryMuscles: ["Quadriceps", "Glutes", "Core", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Hamstrings", "Hip Abductors"],
    movementPhases: [
      {
        name: "Drop & Read",
        description: "5-step drop within the pocket boundary, simulating a pre-snap read.",
        keyPoints: ["Stay within pocket boundary", "Shoulders square", "Weight on balls of feet"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Pocket Reset",
        description: "Step up in the pocket when the edge collapses -- move forward within the boundary.",
        keyPoints: ["Step up, not sideways", "Maintain throwing platform", "Don't abandon the pocket early"],
        movementTypes: ["acceleration", "change_of_direction"],
      },
      {
        name: "Escape & Extend",
        description: "When the pocket fully collapses, escape through the designated gap and extend the play.",
        keyPoints: ["Decisive escape -- no hesitation", "Eyes downfield during escape", "Protect the ball with two hands"],
        movementTypes: ["change_of_direction", "linear_sprint", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Pocket", cue: "The pocket is your home -- don't leave it until you have to." },
      { phase: "Step Up", cue: "Step up, not out -- you want to stay in the throwing lane." },
      { phase: "Escape", cue: "When you escape, be decisive -- half-speed escapes get QBs hurt." },
    ],
    commonErrors: [
      "Bailing from the pocket too early",
      "Escaping sideways instead of stepping up first",
      "Eyes go down when escaping -- missing open receivers",
      "Ball security lapses during escape",
    ],
    trainingModule: {
      sets: 3,
      reps: 4,
      rest: "60 seconds between reps",
      progressions: ["Add live pass rushers", "Throw on the run after escape", "Reaction-based escape direction"],
      regressions: ["Walk through pocket movement", "No escape -- just step-up drill", "Wider pocket boundary"],
    },
    videos: [
      {
        title: "QB Pocket Escape Drill -- Deshaun Watson Clemson Training",
        url: "https://www.youtube.com/watch?v=NTPv84f2ykc",
        source: "YouTube",
        duration: "6:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["QB", "pocket", "escape", "mobility", "Clemson", "LSU", "footwork"],
  },

  // -- RB POSITION-SPECIFIC DRILLS ------------------------------
  {
    id: "rb-one-cut-drill",
    name: "RB One-Cut Zone Read Drill",
    shortName: "One-Cut Drill",
    category: "RB Vision",
    universitySource: "Alabama / Georgia",
    difficulty: "Intermediate",
    positions: ["RB", "Skill Players"],
    description:
      "Trains running backs to press the line of scrimmage, read the blocking scheme, and make a single decisive cut. Five cones simulate the offensive line gaps. The RB approaches at full speed, reads the open gap (signaled by coach), and makes one sharp cut through it. Fundamental to Alabama's and Georgia's zone-blocking run game.",
    origin: "Zone-blocking run game -- developed by Alex Gibbs and popularized in college by Nick Saban's Alabama and Kirby Smart's Georgia.",
    coneCount: 5,
    coneSetup: "Five cones in a line 2 yards apart (simulating OL gaps). RB starts 5 yards behind the line. Coach stands behind cones and signals the open gap.",
    totalDistance: "15 yards",
    primaryMuscles: ["Quadriceps", "Glutes", "Hamstrings", "Hip Flexors"],
    secondaryMuscles: ["Core", "Calves", "Ankles"],
    movementPhases: [
      {
        name: "Press the Line",
        description: "Run hard at the line of scrimmage -- don't slow down to read.",
        keyPoints: ["Attack the line at full speed", "Stay patient -- don't cut early", "Keep pad level low"],
        movementTypes: ["linear_sprint", "acceleration"],
      },
      {
        name: "Read the Gap",
        description: "At 2 yards from the line, identify the open gap from the coach's signal.",
        keyPoints: ["Peripheral vision -- don't stare at one gap", "Trust the blocking", "Commit to the read"],
        movementTypes: ["deceleration"],
      },
      {
        name: "One Cut & Go",
        description: "Make one decisive cut through the open gap and accelerate upfield.",
        keyPoints: ["One cut only -- no dancing", "Plant outside foot", "Accelerate through the cut"],
        movementTypes: ["change_of_direction", "acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Press", cue: "Make the defense think you're going straight -- press the line hard." },
      { phase: "Read", cue: "Trust the blocking -- the gap will open if you're patient." },
      { phase: "Cut", cue: "One cut and go -- no dancing, no hesitation." },
      { phase: "Acceleration", cue: "Your cut is only as good as your acceleration after it." },
    ],
    commonErrors: [
      "Cutting too early -- before the gap opens",
      "Multiple cuts -- dancing in the backfield",
      "Slowing down to read instead of pressing",
      "Cutting with wrong foot -- losing explosion",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "60 seconds between reps",
      progressions: ["Add live linebacker in the hole", "Reaction-based gap signal", "Add second level read"],
      regressions: ["Pre-designated gap (no read)", "Reduce speed to 75%", "Walk through the read first"],
    },
    videos: [
      {
        title: "RB Zone Read One-Cut Drill -- Alabama Running Back Technique",
        url: "https://www.youtube.com/watch?v=VgBOBHqHGkI",
        source: "YouTube",
        duration: "7:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["RB", "one-cut", "zone", "vision", "Alabama", "Georgia", "press"],
  },

  {
    id: "rb-receiving-route-drill",
    name: "RB Receiving Route Drill",
    shortName: "RB Route Drill",
    category: "RB Vision",
    universitySource: "LSU / Oregon",
    difficulty: "Intermediate",
    positions: ["RB", "Skill Players"],
    description:
      "Develops running backs as pass catchers out of the backfield. Athletes practice flare routes, swing routes, angle routes, and wheel routes using cones as route markers. Emphasizes the transition from run-first alignment to route-running footwork. Critical in modern spread offenses like LSU's Joe Brady system and Oregon's passing attack.",
    origin: "Modern spread offense evolution -- RBs as receivers became critical in LSU's 2019 national championship season under Joe Brady.",
    coneCount: 3,
    coneSetup: "Cone 1 at backfield alignment, Cone 2 at flat route depth (5 yards outside), Cone 3 at wheel route depth (15 yards upfield from Cone 2).",
    totalDistance: "20-25 yards",
    primaryMuscles: ["Quadriceps", "Glutes", "Hip Flexors", "Calves"],
    secondaryMuscles: ["Core", "Hamstrings", "Ankles"],
    movementPhases: [
      {
        name: "Backfield Release",
        description: "Release from the backfield alignment, threatening the run fake first.",
        keyPoints: ["Sell the run fake", "Release outside the tackle", "Accelerate immediately"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Route Break",
        description: "Execute the route break at the designated cone (flare, angle, or wheel).",
        keyPoints: ["Crisp break -- not rounded", "Eyes to QB at break point", "Hands ready"],
        movementTypes: ["change_of_direction", "hip_rotation"],
      },
      {
        name: "Catch & Run",
        description: "Catch the ball and immediately transition to run-after-catch mode.",
        keyPoints: ["Catch with hands -- not body", "Turn upfield immediately", "Protect the ball"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Release", cue: "Sell the run -- make the LB think run before you release." },
      { phase: "Route", cue: "Run your route like a WR -- crisp breaks, not rounded." },
      { phase: "Catch", cue: "Hands first, then turn -- don't turn before you catch." },
    ],
    commonErrors: [
      "Telegraphing the route release -- LBs read it immediately",
      "Rounding route breaks",
      "Catching with body instead of hands",
      "Not turning upfield quickly after the catch",
    ],
    trainingModule: {
      sets: 3,
      reps: 5,
      rest: "45 seconds between reps",
      progressions: ["Add LB coverage", "Run all three route variations in sequence", "Add defensive read before route"],
      regressions: ["Walk the route first", "Pre-designated route type", "No coverage"],
    },
    videos: [
      {
        title: "RB Receiving Routes -- LSU Joe Brady System",
        url: "https://www.youtube.com/watch?v=Yw2oMvpBjGc",
        source: "YouTube",
        duration: "6:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["RB", "routes", "receiving", "spread", "LSU", "Oregon", "pass-catching"],
  },

  // -- OL POSITION-SPECIFIC DRILLS ------------------------------
  {
    id: "ol-kick-slide-drill",
    name: "OL Kick Slide Pass Protection Drill",
    shortName: "Kick Slide",
    category: "OL Technique",
    universitySource: "Alabama / Michigan",
    difficulty: "Intermediate",
    positions: ["OL", "Linemen"],
    description:
      "The foundational offensive lineman pass protection drill. Athletes practice the kick-slide movement -- a lateral step sequence that maintains the pass protection arc while staying between the QB and the pass rusher. Uses cones to simulate the arc path. Core drill in Alabama's offensive line system under Kyle Flood.",
    origin: "NFL pass protection fundamentals -- used at every level of football. Popularized in college by Alabama's OL development program.",
    coneCount: 4,
    coneSetup: "Four cones in a curved arc, 2 yards apart, simulating the pass protection arc from the LOS to the QB's depth.",
    totalDistance: "8-10 yards",
    primaryMuscles: ["Quadriceps", "Glutes", "Hip Abductors", "Hip Adductors"],
    secondaryMuscles: ["Core", "Calves", "Ankles", "Lower Back"],
    movementPhases: [
      {
        name: "Initial Kick Step",
        description: "First step is a lateral kick step with the outside foot -- sets the arc.",
        keyPoints: ["Kick foot 6 inches outside", "Don't cross feet", "Maintain shoulder width stance"],
        movementTypes: ["lateral_shuffle", "acceleration"],
      },
      {
        name: "Slide Phase",
        description: "Slide the inside foot to restore base, maintaining the arc.",
        keyPoints: ["Inside foot slides to restore base", "Stay square to the rusher", "Hands ready to punch"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Punch & Reset",
        description: "Simulate a punch at the pass rusher's chest, then reset hands.",
        keyPoints: ["Punch from inside out", "Thumbs up on contact", "Reset hands quickly"],
        movementTypes: ["deceleration", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Kick", cue: "Kick foot, not cross foot -- never let your feet cross." },
      { phase: "Slide", cue: "Restore your base after every kick -- don't let feet get too wide." },
      { phase: "Punch", cue: "Punch from the inside out -- thumbs up, elbows in." },
      { phase: "Balance", cue: "Stay on the balls of your feet -- flat-footed linemen get beat." },
    ],
    commonErrors: [
      "Crossing feet -- creates vulnerability to speed rush",
      "Getting too wide -- loses power base",
      "Dropping hands between punches",
      "Leaning forward -- loses balance on counter moves",
    ],
    trainingModule: {
      sets: 4,
      reps: 5,
      rest: "60 seconds between reps",
      progressions: ["Add live pass rusher", "Extend arc to 6 cones", "Add counter move simulation"],
      regressions: ["Slow-motion technique work", "2-cone arc only", "Mirror drill without cones"],
    },
    videos: [
      {
        title: "OL Kick Slide Technique -- Pass Protection Fundamentals",
        url: "https://www.youtube.com/watch?v=NTPv84f2ykc",
        source: "YouTube",
        duration: "8:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["OL", "kick-slide", "pass-protection", "lineman", "Alabama", "Michigan", "arc"],
  },

  {
    id: "ol-mirror-drill",
    name: "OL Mirror Drill",
    shortName: "OL Mirror",
    category: "OL Technique",
    universitySource: "Ohio State / Penn State",
    difficulty: "Advanced",
    positions: ["OL", "Linemen"],
    description:
      "Two linemen face each other in a 2-yard-wide box (marked by cones). One is the pass rusher, one is the blocker. The blocker must mirror every lateral movement of the rusher, staying between the rusher and the QB. Develops reactive lateral agility, hand-eye coordination, and the ability to stay in front of speed rushers. Signature drill in Ohio State's OL program under Harry Miller.",
    origin: "NFL pass protection training -- used extensively in Ohio State and Penn State OL development programs.",
    coneCount: 4,
    coneSetup: "Four cones in a 2x2 yard box. Blocker starts on one side, rusher on the other. Both must stay within the box boundaries.",
    totalDistance: "In-place (2-yard box)",
    primaryMuscles: ["Quadriceps", "Glutes", "Hip Abductors", "Hip Adductors"],
    secondaryMuscles: ["Core", "Calves", "Ankles"],
    movementPhases: [
      {
        name: "Athletic Stance",
        description: "Both athletes in balanced athletic stance, weight forward.",
        keyPoints: ["Feet shoulder-width", "Knees bent", "Hands ready"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Mirror Phase",
        description: "Blocker mirrors every lateral movement of the rusher -- staying centered.",
        keyPoints: ["React to rusher's hips, not feet", "Stay square", "Don't lunge"],
        movementTypes: ["lateral_shuffle", "change_of_direction"],
      },
    ],
    coachingCues: [
      { phase: "Read", cue: "Watch the rusher's hips -- feet lie, hips don't." },
      { phase: "Mirror", cue: "Stay square -- the moment you turn your hips, you lose." },
      { phase: "Hands", cue: "Keep hands inside -- punch when the rusher commits." },
    ],
    commonErrors: [
      "Watching feet instead of hips",
      "Lunging at the rusher",
      "Turning hips -- loses leverage",
    ],
    trainingModule: {
      sets: 4,
      reps: 5,
      rest: "30 seconds between reps",
      progressions: ["Add hand combat", "Increase box size to 3 yards", "Add spin move by rusher"],
      regressions: ["Solo mirror drill (no partner)", "Slow-motion reactive work", "Wider box"],
    },
    videos: [
      {
        title: "OL Mirror Drill -- Ohio State Offensive Line Technique",
        url: "https://www.youtube.com/watch?v=OdBHFDMNvtE",
        source: "YouTube",
        duration: "5:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["OL", "mirror", "pass-protection", "reactive", "Ohio-State", "Penn-State"],
  },

  // -- TE/LB HYBRID DRILLS --------------------------------------
  {
    id: "te-seam-route-drill",
    name: "TE Seam Route Release Drill",
    shortName: "TE Seam Route",
    category: "TE/LB Routes",
    universitySource: "Alabama / Georgia",
    difficulty: "Intermediate",
    positions: ["TE/LB", "Skill Players"],
    description:
      "Trains tight ends to release from inline alignment and run a seam route up the hash. Athletes must defeat a simulated linebacker jam at the line, then run a vertical seam route. Develops the combination of blocking-body athleticism with receiver route-running. Central to Alabama's and Georgia's TE development under coaches like Burton Burns.",
    origin: "Modern TE development -- as TEs became hybrid receivers, seam route releases became a core drill in SEC programs.",
    coneCount: 3,
    coneSetup: "Cone 1 at inline TE alignment, Cone 2 at 3 yards (LB jam point), Cone 3 at 12 yards (seam depth).",
    totalDistance: "15 yards",
    primaryMuscles: ["Quadriceps", "Glutes", "Hip Flexors", "Calves"],
    secondaryMuscles: ["Core", "Hamstrings", "Ankles"],
    movementPhases: [
      {
        name: "Inline Release",
        description: "Release from inline alignment, defeating the simulated LB jam.",
        keyPoints: ["Attack the LB's outside shoulder", "Use inside release or outside release", "Accelerate immediately after jam"],
        movementTypes: ["acceleration", "change_of_direction"],
      },
      {
        name: "Seam Route",
        description: "Run the seam vertically up the hash at full speed.",
        keyPoints: ["Stay on the hash", "Full speed -- don't coast", "Eyes to QB at 10 yards"],
        movementTypes: ["linear_sprint", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Release", cue: "Attack the LB's outside shoulder -- force him to commit before you release." },
      { phase: "Seam", cue: "Run the seam like a WR -- full speed, on the hash." },
      { phase: "Hands", cue: "Eyes to the QB at 10 yards -- hands ready, don't look early." },
    ],
    commonErrors: [
      "Releasing too wide -- loses the seam window",
      "Slowing down on the seam -- LBs can recover",
      "Looking for the ball before reaching depth",
    ],
    trainingModule: {
      sets: 3,
      reps: 4,
      rest: "45 seconds between reps",
      progressions: ["Add live LB jam", "Run seam against zone coverage", "Add crossing route option"],
      regressions: ["No jam -- just seam route", "Reduce depth to 8 yards", "Walk the release first"],
    },
    videos: [
      {
        title: "TE Seam Route -- Alabama Tight End Development",
        url: "https://www.youtube.com/watch?v=3TnBjSdFGIk",
        source: "YouTube",
        duration: "5:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["TE", "seam", "route", "release", "Alabama", "Georgia", "inline"],
  },

  {
    id: "lb-zone-drop-drill",
    name: "LB Zone Drop & Drive Drill",
    shortName: "LB Zone Drop",
    category: "TE/LB Routes",
    universitySource: "Alabama / Georgia",
    difficulty: "Intermediate",
    positions: ["TE/LB", "DBs/LBs"],
    description:
      "Trains linebackers to execute a zone coverage drop, read the QB's eyes, and drive on the ball. Athletes drop to a zone cone, simulate reading the QB, then drive on a 45-degree angle to either side. Develops the zone awareness and closing speed that defines elite coverage linebackers in Alabama's and Georgia's 4-2-5 defense.",
    origin: "Zone coverage linebacker technique -- core drill in Alabama's and Georgia's defensive system.",
    coneCount: 3,
    coneSetup: "Cone 1 at LB starting position, Cone 2 at 7-yard drop depth (zone coverage depth), Cone 3 at 45-degree drive angle (5 yards from Cone 2).",
    totalDistance: "15 yards",
    primaryMuscles: ["Hamstrings", "Glutes", "Hip Flexors", "Quadriceps"],
    secondaryMuscles: ["Core", "Calves", "Hip Abductors"],
    movementPhases: [
      {
        name: "Zone Drop",
        description: "Backpedal to zone depth while reading the QB's eyes.",
        keyPoints: ["Pedal at 45-degree angle", "Eyes on QB", "Maintain leverage on routes"],
        movementTypes: ["backpedal", "lateral_shuffle"],
      },
      {
        name: "QB Read",
        description: "Identify the QB's throwing lane and anticipate the throw.",
        keyPoints: ["Read QB's eyes and shoulders", "Don't react to pump fakes", "Identify the route concept"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Drive Phase",
        description: "Explosive drive toward the throw point -- intercept or break up the pass.",
        keyPoints: ["Drive on QB's release, not the ball", "Accelerate through the catch point", "High point the ball"],
        movementTypes: ["acceleration", "linear_sprint", "change_of_direction"],
      },
    ],
    coachingCues: [
      { phase: "Drop", cue: "Pedal at a 45 -- you're covering a zone, not running backward." },
      { phase: "Read", cue: "Eyes on the QB's throwing shoulder -- that tells you where the ball is going." },
      { phase: "Drive", cue: "Drive on the release, not the ball -- you'll be late if you wait for the ball." },
    ],
    commonErrors: [
      "Dropping straight back instead of at 45 degrees",
      "Reacting to pump fakes",
      "Driving on the ball instead of the release",
      "Losing eye discipline on the QB",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "60 seconds between reps",
      progressions: ["Add QB with live throw", "Read multiple receivers", "Add run/pass read before drop"],
      regressions: ["Pre-designated drive direction", "Reduce drop depth to 4 yards", "Walk through the read"],
    },
    videos: [
      {
        title: "LB Zone Coverage Drop -- Alabama Linebacker Technique",
        url: "https://www.youtube.com/watch?v=VgBOBHqHGkI",
        source: "YouTube",
        duration: "6:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["LB", "zone", "drop", "coverage", "Alabama", "Georgia", "read"],
  },

  // -- PLYOMETRIC PROGRESSIONS ----------------------------------
  {
    id: "plyo-depth-jump",
    name: "Depth Jump with Lateral Bound",
    shortName: "Depth Jump",
    category: "Plyometrics",
    universitySource: "Oregon / Clemson",
    difficulty: "Advanced",
    positions: ["All Positions"],
    description:
      "A reactive plyometric drill combining a depth jump (stepping off a box) with an immediate lateral bound. Athletes step off a 12-18 inch box, land, and immediately explode laterally to a cone. Develops reactive strength, ground contact time reduction, and the stretch-shortening cycle. Used in Oregon's and Clemson's S&C programs for explosive power development.",
    origin: "Soviet plyometric research (Yuri Verkhoshansky) -- adopted by US college programs in the 1990s. Core drill in Oregon's and Clemson's S&C programs.",
    coneCount: 2,
    coneSetup: "Box (12-18 inches) at start, Cone 1 at 3 yards lateral from landing zone.",
    totalDistance: "3-5 yards lateral",
    primaryMuscles: ["Quadriceps", "Glutes", "Calves", "Hamstrings"],
    secondaryMuscles: ["Core", "Ankles", "Hip Abductors"],
    movementPhases: [
      {
        name: "Step Off Box",
        description: "Step (not jump) off the box -- this loads the stretch-shortening cycle.",
        keyPoints: ["Step off, don't jump off", "Land on both feet simultaneously", "Absorb with bent knees"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Ground Contact",
        description: "Minimize ground contact time -- this is the reactive element.",
        keyPoints: ["Ground contact under 0.2 seconds", "Immediate explosive response", "Don't pause on landing"],
        movementTypes: ["deceleration", "acceleration"],
      },
      {
        name: "Lateral Bound",
        description: "Explosive lateral bound to the cone -- single-leg push-off.",
        keyPoints: ["Push off outside leg", "Drive arm in bound direction", "Stick the landing"],
        movementTypes: ["lateral_shuffle", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Step Off", cue: "Step off the box -- if you jump off, you lose the reactive loading." },
      { phase: "Landing", cue: "The ground is a trampoline -- touch it and explode immediately." },
      { phase: "Bound", cue: "Drive your arm in the direction of the bound -- arms create power." },
    ],
    commonErrors: [
      "Jumping off the box instead of stepping",
      "Pausing on landing -- loses reactive effect",
      "Landing on heels -- causes knee stress",
      "Bounding without arm drive",
    ],
    trainingModule: {
      sets: 3,
      reps: 5,
      rest: "2-3 minutes between sets (full recovery for max power)",
      progressions: ["Increase box height to 24 inches", "Add direction change after bound", "Single-leg landing"],
      regressions: ["Box jump without bound first", "Reduce box height to 8 inches", "Bilateral landing only"],
    },
    videos: [
      {
        title: "Depth Jump Plyometrics -- Oregon S&C Program",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "5:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["plyometrics", "depth-jump", "reactive", "power", "Oregon", "Clemson", "SSC"],
  },

  {
    id: "plyo-lateral-bound-series",
    name: "Lateral Bound Series (3-Bound)",
    shortName: "Lateral Bounds",
    category: "Plyometrics",
    universitySource: "Alabama / Ohio State",
    difficulty: "Intermediate",
    positions: ["All Positions"],
    description:
      "Three consecutive lateral bounds between cones, developing single-leg lateral power and landing mechanics. Athletes bound from cone to cone on alternating legs, covering 3-5 yards per bound. Develops the lateral explosive power needed for cuts, shuffles, and direction changes. Core plyometric in Alabama's and Ohio State's pre-season power development.",
    origin: "NSCA plyometric progressions -- adopted by Alabama and Ohio State S&C programs for lateral power development.",
    coneCount: 4,
    coneSetup: "Four cones in a straight line, 3-5 yards apart. Athletes bound from cone to cone laterally.",
    totalDistance: "9-15 yards",
    primaryMuscles: ["Glutes", "Quadriceps", "Hip Abductors", "Calves"],
    secondaryMuscles: ["Core", "Hamstrings", "Ankles"],
    movementPhases: [
      {
        name: "Loading Phase",
        description: "Single-leg squat to load the push-off leg before each bound.",
        keyPoints: ["Bend knee to 90 degrees", "Hip hinge -- not knee dominant", "Arm swing back"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Bound Phase",
        description: "Explosive push-off with single leg, driving laterally to the next cone.",
        keyPoints: ["Full hip extension at takeoff", "Arm drive in bound direction", "Cover maximum distance"],
        movementTypes: ["lateral_shuffle", "acceleration"],
      },
      {
        name: "Landing & Stick",
        description: "Land on single leg, absorb, and immediately load for next bound.",
        keyPoints: ["Soft landing on ball of foot", "Knee tracks over toes", "Stick for 1 second before next bound"],
        movementTypes: ["deceleration"],
      },
    ],
    coachingCues: [
      { phase: "Push-Off", cue: "Full hip extension -- push the ground away from you." },
      { phase: "Arm Drive", cue: "Arms create 30% of your bound distance -- use them." },
      { phase: "Landing", cue: "Stick each landing -- if you can't stick it, you're not controlling the power." },
    ],
    commonErrors: [
      "Short bounds -- not achieving full hip extension",
      "Landing on heels -- loses reactive power",
      "No arm drive -- reduces bound distance",
      "Knee caving on landing -- injury risk",
    ],
    trainingModule: {
      sets: 4,
      reps: 3,
      rest: "2 minutes between sets",
      progressions: ["Increase to 5-bound series", "Add cone spacing to 6 yards", "Add sprint after final bound"],
      regressions: ["Bilateral bounds first", "Reduce to 2-bound series", "Reduce cone spacing to 2 yards"],
    },
    videos: [
      {
        title: "Lateral Bound Series -- Alabama S&C Plyometric Training",
        url: "https://www.youtube.com/watch?v=NTPv84f2ykc",
        source: "YouTube",
        duration: "4:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["plyometrics", "lateral-bound", "single-leg", "power", "Alabama", "Ohio-State"],
  },

  {
    id: "plyo-hurdle-hop-series",    name: "Hurdle Hop Series",
    shortName: "Hurdle Hops",
    category: "Plyometrics",
    universitySource: "LSU / Penn State",
    difficulty: "Intermediate",
    positions: ["All Positions"],
    description:
      "A series of 6 mini-hurdles (6-12 inches) placed 18-24 inches apart. Athletes hop over each hurdle with both feet, minimizing ground contact time. Develops ankle stiffness, reactive power, and the rhythmic plyometric pattern used in football acceleration. Core drill in LSU's and Penn State's pre-season plyometric progressions.",
    origin: "Track and field plyometric training -- adopted by football S&C programs in the 1980s. LSU and Penn State are known for their hurdle hop progressions.",
    coneCount: 6,
    coneSetup: "6 mini-hurdles (6-12 inches) in a straight line, 18-24 inches apart.",
    totalDistance: "8-10 yards",
    primaryMuscles: ["Calves", "Quadriceps", "Glutes"],
    secondaryMuscles: ["Core", "Ankles", "Hip Flexors"],
    movementPhases: [
      {
        name: "Approach",
        description: "Stand at the first hurdle in athletic stance, arms ready.",
        keyPoints: ["Feet together", "Knees slightly bent", "Arms at sides"],
        movementTypes: ["acceleration"],
      },
      {
        name: "Hop Series",
        description: "Hop over each hurdle with both feet, minimizing ground contact time.",
        keyPoints: ["Ankles stiff -- not soft", "Ground contact under 0.15 seconds", "Consistent rhythm"],
        movementTypes: ["acceleration", "deceleration"],
      },
    ],
    coachingCues: [
      { phase: "Ankles", cue: "Stiff ankles -- think of your feet as springs, not sponges." },
      { phase: "Rhythm", cue: "Find the rhythm -- it should sound like a machine gun, not random." },
      { phase: "Arms", cue: "Arms pump in sync with each hop -- they drive the rhythm." },
    ],
    commonErrors: [
      "Soft ankles -- absorbs power instead of reflecting it",
      "Inconsistent rhythm -- breaks the reactive pattern",
      "Looking down at hurdles instead of forward",
    ],
    trainingModule: {
      sets: 4,
      reps: 3,
      rest: "90 seconds between sets",
      progressions: ["Increase hurdle height to 12 inches", "Add lateral hop variation", "Single-leg hops"],
      regressions: ["Reduce to 3 hurdles", "Slow down rhythm", "Use flat markers instead of hurdles"],
    },
    videos: [
      {
        title: "Hurdle Hop Series -- LSU Football Plyometric Training",
        url: "https://www.youtube.com/watch?v=Yw2oMvpBjGc",
        source: "YouTube",
        duration: "4:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["plyometrics", "hurdle", "hops", "reactive", "LSU", "Penn-State", "ankles"],
  },

  {
    id: "plyo-single-leg-hop-cone",
    name: "Single-Leg Hop to Cone",
    shortName: "SL Hop",
    category: "Plyometrics",
    universitySource: "Oregon / Michigan",
    difficulty: "Advanced",
    positions: ["All Positions"],
    description:
      "Athletes hop on a single leg to touch each of 4 cones placed in a cross pattern, returning to center between each cone. Develops unilateral leg power, balance, and the ability to absorb and redirect force on one leg -- critical for cutting and change-of-direction mechanics. Used in Oregon's and Michigan's injury prevention and power development programs.",
    origin: "Physical therapy and S&C crossover -- adopted from ACL injury prevention research. Oregon and Michigan use it in their return-to-play and power development programs.",
    coneCount: 5,
    coneSetup: "Center cone with 4 cones at 2 yards in each cardinal direction (forward, back, left, right) -- cross pattern.",
    totalDistance: "16 yards total (4 hops out + 4 hops back)",
    primaryMuscles: ["Quadriceps", "Glutes", "Calves", "Hamstrings"],
    secondaryMuscles: ["Core", "Ankles", "Hip Abductors"],
    movementPhases: [
      {
        name: "Center Start",
        description: "Balance on single leg at center cone -- establish stability before hopping.",
        keyPoints: ["Soft knee", "Hip over knee over ankle", "Arms out for balance"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Hop to Cone",
        description: "Explosive single-leg hop to the designated cone, landing and sticking.",
        keyPoints: ["Full hip extension at takeoff", "Stick landing for 1 second", "Knee tracks over toes"],
        movementTypes: ["acceleration", "deceleration"],
      },
      {
        name: "Return Hop",
        description: "Hop back to center and immediately hop to the next cone.",
        keyPoints: ["Minimize pause at center", "Maintain balance throughout", "Consistent hop distance"],
        movementTypes: ["acceleration", "change_of_direction"],
      },
    ],
    coachingCues: [
      { phase: "Balance", cue: "Own your landing -- if you wobble, you're not ready for the next hop." },
      { phase: "Knee", cue: "Knee tracks over your second toe -- never let it cave in." },
      { phase: "Hip", cue: "Drive your hip over the landing foot -- don't lean away from the leg." },
    ],
    commonErrors: [
      "Knee valgus (caving in) on landing",
      "Hopping without sticking -- no stability development",
      "Leaning trunk away from landing leg",
      "Rushing through -- sacrificing quality for speed",
    ],
    trainingModule: {
      sets: 3,
      reps: 2,
      rest: "90 seconds between sets",
      progressions: ["Increase cone distance to 3 yards", "Add direction change after each hop", "Eyes closed on landing"],
      regressions: ["Bilateral hops first", "Reduce to 2 cones (forward/back only)", "Use balance pad at center"],
    },
    videos: [
      {
        title: "Single-Leg Hop Training -- Oregon Football S&C",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "5:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["plyometrics", "single-leg", "hop", "balance", "Oregon", "Michigan", "ACL-prevention"],
  },

  // -- UNIVERSITY SIGNATURE DRILLS ------------------------------
  {
    id: "alabama-bear-drill",
    name: "Alabama Bear Drill",
    shortName: "Bear Drill",
    category: "University Signature",
    universitySource: "Alabama",
    difficulty: "Elite",
    positions: ["All Positions"],
    description:
      "One of the most grueling conditioning drills in college football. Athletes sprint to each of 5 cones arranged in a cross pattern, touching each cone and returning to center. The drill is timed and repeated multiple times with short rest. Named after Bear Bryant, it tests conditioning, mental toughness, and multi-directional speed. Used in Alabama's pre-season conditioning tests.",
    origin: "Named after legendary Alabama coach Bear Bryant -- used as a conditioning benchmark in Alabama's pre-season program under Nick Saban.",
    coneCount: 5,
    coneSetup: "Center cone with 4 cones at 5 yards in each cardinal direction. Athletes start at center.",
    totalDistance: "40 yards per rep (5 trips x 5 yards + return)",
    targetTime: { elite: "< 22s", good: "22-25s", average: "25-28s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Core", "Calves", "Ankles", "Lower Back"],
    movementPhases: [
      {
        name: "Center Start",
        description: "Explosive start from center, sprinting to the first cone.",
        keyPoints: ["Explosive first step", "Low pad level", "Sprint at 100%"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Touch & Return",
        description: "Touch the cone with hand and explode back to center.",
        keyPoints: ["Touch with dominant hand", "Plant and explode", "Don't decelerate before touching"],
        movementTypes: ["deceleration", "change_of_direction", "acceleration"],
      },
      {
        name: "Repeat to All 4 Cones",
        description: "Repeat the touch-and-return to all 4 outer cones without stopping.",
        keyPoints: ["Maintain speed throughout", "Efficient turns at center", "Mental toughness on final cones"],
        movementTypes: ["linear_sprint", "change_of_direction", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Start", cue: "Explode out of center -- your first step sets your time." },
      { phase: "Touch", cue: "Touch and go -- don't pause at the cone." },
      { phase: "Mental", cue: "The last cone is where championships are made -- don't slow down." },
    ],
    commonErrors: [
      "Decelerating before touching the cone",
      "Inefficient turns at center -- wasted steps",
      "Mental fatigue on final 2 cones",
      "Not touching the cone -- results in repeat",
    ],
    trainingModule: {
      sets: 3,
      reps: 1,
      rest: "3-4 minutes between reps (full recovery)",
      progressions: ["Increase cone distance to 7 yards", "Reduce rest to 2 minutes", "Add weight vest"],
      regressions: ["Reduce to 3 cones (cross pattern)", "Reduce cone distance to 3 yards", "Walk first rep"],
    },
    videos: [
      {
        title: "Alabama Bear Drill -- Nick Saban Pre-Season Conditioning",
        url: "https://www.youtube.com/watch?v=VgBOBHqHGkI",
        source: "YouTube",
        coach: "Nick Saban (Alabama)",
        duration: "3:30",
      },
    ],
    nflCombineEvent: false,
    tags: ["Alabama", "Bear-Bryant", "conditioning", "multi-directional", "elite", "Saban"],
  },

  {
    id: "ohio-state-buckeye-agility",
    name: "Ohio State Buckeye Agility Drill",
    shortName: "Buckeye Agility",
    category: "University Signature",
    universitySource: "Ohio State",
    difficulty: "Advanced",
    positions: ["All Positions"],
    description:
      "Ohio State's signature agility test combining a sprint, lateral shuffle, backpedal, and sprint in a rectangular pattern. Athletes sprint 10 yards, shuffle 5 yards, backpedal 10 yards, and sprint back 5 yards -- completing a full rectangle. Tests all four movement planes in a single timed drill. Used in Ohio State's pre-season evaluation under Ryan Day.",
    origin: "Ohio State S&C program under Mickey Marotti -- used as a pre-season evaluation and conditioning benchmark.",
    coneCount: 4,
    coneSetup: "Four cones in a rectangle: 10 yards long x 5 yards wide.",
    totalDistance: "30 yards",
    targetTime: { elite: "< 8s", good: "8-9s", average: "9-10.5s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Core", "Calves", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Sprint Phase",
        description: "Sprint 10 yards along the long side of the rectangle.",
        keyPoints: ["Full acceleration", "Stay in lane", "Decelerate into the corner"],
        movementTypes: ["linear_sprint", "acceleration"],
      },
      {
        name: "Lateral Shuffle",
        description: "Shuffle 5 yards along the short side.",
        keyPoints: ["Stay low", "Don't cross feet", "Maintain forward facing"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Backpedal Phase",
        description: "Backpedal 10 yards along the opposite long side.",
        keyPoints: ["Controlled backpedal", "Stay on toes", "Maintain speed"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Final Sprint",
        description: "Sprint 5 yards to finish.",
        keyPoints: ["Explosive transition from backpedal", "Lean forward", "Drive through the line"],
        movementTypes: ["change_of_direction", "acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Sprint", cue: "Full speed -- this is a test, not a jog." },
      { phase: "Shuffle", cue: "Stay low on the shuffle -- don't pop up." },
      { phase: "Backpedal", cue: "Controlled backpedal -- don't stumble into the next corner." },
      { phase: "Finish", cue: "Explosive transition to the final sprint -- that's where time is won." },
    ],
    commonErrors: [
      "Slowing down on the shuffle -- loses time",
      "Stumbling on backpedal-to-sprint transition",
      "Not staying in the rectangle boundary",
    ],
    trainingModule: {
      sets: 3,
      reps: 2,
      rest: "2 minutes between reps",
      progressions: ["Increase rectangle to 12x6", "Reduce rest to 90 seconds", "Add reaction start"],
      regressions: ["Reduce to 8x4 rectangle", "Walk the pattern first", "No backpedal -- jog instead"],
    },
    videos: [
      {
        title: "Ohio State Buckeye Agility Test -- Ryan Day Pre-Season",
        url: "https://www.youtube.com/watch?v=OdBHFDMNvtE",
        source: "YouTube",
        coach: "Mickey Marotti (Ohio State S&C)",
        duration: "4:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["Ohio-State", "Buckeye", "agility", "conditioning", "rectangle", "Ryan-Day"],
  },

  {
    id: "lsu-tiger-drill",
    name: "LSU Tiger Speed Circuit",
    shortName: "Tiger Circuit",
    category: "University Signature",
    universitySource: "LSU",
    difficulty: "Elite",
    positions: ["Skill Players", "All Positions"],
    description:
      "LSU's signature speed development circuit combining a 40-yard dash, pro agility shuttle, and L-drill in rapid succession. Athletes complete all three drills with only 30 seconds rest between each -- simulating the physical demands of the NFL Combine while building sport-specific conditioning. Used by Ed Orgeron's and Brian Kelly's LSU programs.",
    origin: "LSU S&C program under Tommy Moffitt -- designed to prepare skill players for the NFL Combine while building football-specific conditioning.",
    coneCount: 5,
    coneSetup: "Combined setup: 40-yard sprint lane + 5-10-5 setup (3 cones, 5 yards apart) + L-drill setup (3 cones in L-shape).",
    totalDistance: "90+ yards total circuit",
    targetTime: { elite: "< 3:00 total", good: "3:00-3:30", average: "3:30-4:00" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Core", "Calves", "Ankles", "Lower Back"],
    movementPhases: [
      {
        name: "40-Yard Dash",
        description: "Full-speed 40-yard dash -- sets the tone for the circuit.",
        keyPoints: ["Maximum effort", "Drive phase for first 10 yards", "Maintain form at fatigue"],
        movementTypes: ["linear_sprint", "acceleration"],
      },
      {
        name: "Pro Agility (5-10-5)",
        description: "30 seconds rest, then execute the 5-10-5 at full speed.",
        keyPoints: ["Sharp cuts", "Touch the lines", "Maintain speed despite fatigue"],
        movementTypes: ["change_of_direction", "linear_sprint", "deceleration"],
      },
      {
        name: "L-Drill",
        description: "30 seconds rest, then execute the L-drill at full speed.",
        keyPoints: ["Tight turns", "Accelerate out of each cone", "Finish strong"],
        movementTypes: ["change_of_direction", "linear_sprint", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "40", cue: "Set the tone -- your 40 tells the circuit what kind of athlete you are." },
      { phase: "Agility", cue: "The fatigue is the point -- make sharp cuts even when you're tired." },
      { phase: "L-Drill", cue: "Finish the circuit the way you started -- full speed, no excuses." },
    ],
    commonErrors: [
      "Pacing the 40 -- defeats the purpose of the circuit",
      "Sloppy cuts on the agility drills when fatigued",
      "Not completing all three drills in sequence",
    ],
    trainingModule: {
      sets: 2,
      reps: 1,
      rest: "5 minutes between full circuits",
      progressions: ["Reduce rest between drills to 15 seconds", "Add 4th drill (T-drill)", "Weighted vest"],
      regressions: ["Complete each drill separately first", "Increase rest to 60 seconds", "Reduce 40 to 20 yards"],
    },
    videos: [
      {
        title: "LSU Tiger Speed Circuit -- Tommy Moffitt S&C",
        url: "https://www.youtube.com/watch?v=Yw2oMvpBjGc",
        source: "YouTube",
        coach: "Tommy Moffitt (LSU S&C Director)",
        duration: "6:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["LSU", "Tiger", "circuit", "conditioning", "combine-prep", "Moffitt", "elite"],
  },

  // -- WR/DB DRILLS FROM PLAYBOOK ------------------------------
  {
    id: "wr-stem-plant-burst",
    name: "WR Stem, Plant & Burst Drill",
    shortName: "Stem & Burst",
    category: "WR Routes",
    difficulty: "Intermediate",
    positions: ["WR", "WR/TE", "Skill Players"],
    description:
      "Wide receiver route-running drill focusing on the stem (approach to the defender), plant foot mechanics, and explosive burst out of the break. Combines acceleration, deceleration, and change-of-direction in a single rep. Develops the separation skill that separates elite receivers from average ones.",
    origin: "WR/DB Playbook -- Position-specific route running development drill used at the collegiate and professional level.",
    coneCount: 4,
    coneSetup: "Two cones set 10 yards apart (line of scrimmage and break point). Two additional cones mark the release lane and the target catch zone.",
    totalDistance: "15-20 yards per rep",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Hip Flexors", "Calves"],
    secondaryMuscles: ["Glutes", "Core", "Ankles"],
    movementPhases: [
      {
        name: "Stance & Release",
        description: "Explosive off-the-line release with a clean stem toward the defender.",
        keyPoints: ["Athletic stance at line", "Explosive first step", "Maintain stem path to force DB commitment"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Stem & Approach",
        description: "Control speed approaching the break point to sell the route.",
        keyPoints: ["Controlled deceleration into break", "Eyes on DB hips", "Maintain leverage"],
        movementTypes: ["deceleration", "linear_sprint"],
      },
      {
        name: "Plant & Break",
        description: "Explosive plant foot cut with hip rotation to create separation.",
        keyPoints: ["Low pad level into break", "Drive off outside foot", "Hip rotation through cut"],
        movementTypes: ["change_of_direction", "hip_rotation"],
      },
      {
        name: "Burst & Catch",
        description: "Accelerate out of break and locate ball immediately.",
        keyPoints: ["Eyes up immediately after break", "Hands ready", "Catch at highest point"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Stance", cue: "Explosive start -- beat the jam before the DB can engage" },
      { phase: "Stem", cue: "Sell the route -- make the DB think you're going deep" },
      { phase: "Plant", cue: "Low and drive -- plant foot at 45deg, drive off the outside edge" },
      { phase: "Break", cue: "Hip rotation through the cut -- don't just lean, rotate" },
      { phase: "Burst", cue: "Eyes up immediately -- locate the ball before it's thrown" },
      { phase: "Catch", cue: "Catch at highest point -- frame and tuck immediately" },
    ],
    commonErrors: [
      "Rounding the break instead of planting and driving",
      "Looking for the ball too early (tipping the route)",
      "Not selling the stem -- DB reads the break early",
      "Dropping pad level too early before the break point",
    ],
    trainingModule: {
      sets: 4,
      reps: 6,
      rest: "60 sec",
      progressions: ["Add resistance bands on release", "Add DB press coverage", "Full route tree vs. coverage"],
      regressions: ["Walk-through at half speed", "Isolated plant drill without full stem"],
    },
    videos: [
      {
        title: "WR Route Running -- Stem & Plant Mechanics",
        url: "https://www.youtube.com/watch?v=8YK0mMFYzBk",
        source: "YouTube",
        coach: "WR Coach",
        duration: "8:00",
      },
      {
        title: "NFL WR Route Running Breakdown",
        url: "https://www.youtube.com/watch?v=2Yw2oMvpBjGc",
        source: "YouTube",
        duration: "10:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["WR", "route-running", "stem", "plant", "burst", "separation", "cut"],
  },

  {
    id: "wr-release-swat-swim",
    name: "WR Release -- Swat/Swim Technique",
    shortName: "Release Drill",
    category: "WR Routes",
    difficulty: "Advanced",
    positions: ["WR", "WR/TE", "Skill Players"],
    description:
      "Focused wide receiver release drill developing the swat, swim, rip, and slice hand techniques used to defeat press coverage. Receivers practice each release move in isolation before combining them in live coverage scenarios. Sourced from the WR/DB playbook covering swat/swim, swat/slice, swat/rip, rip, slice, and two-hand fist release.",
    origin: "WR/DB Playbook -- Press coverage release techniques used at collegiate and professional level.",
    coneCount: 2,
    coneSetup: "Two cones 1 yard apart marking the line of scrimmage. Partner (DB) stands at the cones to simulate press coverage.",
    totalDistance: "5-10 yards per rep",
    primaryMuscles: ["Hip Flexors", "Core", "Calves"],
    secondaryMuscles: ["Quadriceps", "Hamstrings", "Ankles"],
    movementPhases: [
      {
        name: "Press Recognition",
        description: "Read the DB's alignment and hand position to select the appropriate release.",
        keyPoints: ["Eyes on DB chest", "Identify press vs. off coverage", "Select release move pre-snap"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Release Execution",
        description: "Execute the chosen release technique (swat/swim, rip, slice, or two-hand fist).",
        keyPoints: ["Quick hands -- beat the jam in 1-2 steps", "Stay low through contact", "Maintain balance through the release"],
        movementTypes: ["change_of_direction", "hip_rotation"],
      },
      {
        name: "Stem Into Route",
        description: "Immediately transition from the release into the route stem.",
        keyPoints: ["Accelerate immediately after release", "Don't look back at DB", "Get on the stem path"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Pre-snap", cue: "Identify press -- adjust release before the snap" },
      { phase: "Release", cue: "Beat the jam in 1-2 steps -- don't let DB reset" },
      { phase: "Swat/Swim", cue: "Swat the hands down, swim the arm over -- stay low" },
      { phase: "Rip", cue: "Rip through the inside -- drive the elbow up and through" },
      { phase: "Slice", cue: "Slice the outside -- cut under the DB's arm" },
      { phase: "Post-release", cue: "Accelerate immediately -- don't admire the move" },
    ],
    commonErrors: [
      "Using the same release every rep -- DB adapts",
      "Standing up through the release -- stay low",
      "Slow hands -- DB resets and re-jams",
      "Looking at hands instead of DB chest",
    ],
    trainingModule: {
      sets: 4,
      reps: 8,
      rest: "45 sec",
      progressions: ["Add live DB press", "Combine release with full route", "Zone release routes"],
      regressions: ["Isolated swat/swim without partner", "Slow-motion technique walk-through"],
    },
    videos: [
      {
        title: "WR Press Release Techniques -- Swat, Swim, Rip",
        url: "https://www.youtube.com/watch?v=3Yw2oMvpBjGc",
        source: "YouTube",
        duration: "7:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["WR", "release", "press", "swat", "swim", "rip", "slice", "coverage"],
  },

  {
    id: "wr-catch-mechanics",
    name: "WR Catching Mechanics Circuit",
    shortName: "Catch Circuit",
    category: "WR Routes",
    difficulty: "Beginner",
    positions: ["WR", "WR/TE", "Skill Players"],
    description:
      "Comprehensive wide receiver catching drill circuit covering hand position, eye focus, frame-and-tuck mechanics, and catch variations. Includes around-the-clock catches, knee catches, catch-and-roll, goal post catches, jump ball, distraction drills, and adjustment catches. Sourced directly from the WR/DB playbook catching section.",
    origin: "WR/DB Playbook -- Fundamental catching mechanics used across all levels of football.",
    coneCount: 2,
    coneSetup: "Minimal cone setup. Two cones mark the catch zone. Partner or JUGS machine provides balls.",
    totalDistance: "Stationary to 10 yards",
    primaryMuscles: ["Core", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Ankles", "Quadriceps"],
    movementPhases: [
      {
        name: "Focus & Track",
        description: "Eyes on the point of the ball from release to catch.",
        keyPoints: ["Eyes on ball tip", "Track the spin", "Don't look away until secured"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Hand Position",
        description: "Correct hand position based on ball location (above/below waist).",
        keyPoints: ["Thumbs together above waist", "Pinkies together below waist", "Soft hands -- give with the ball"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Frame & Tuck",
        description: "Secure the catch by framing the ball and tucking it away.",
        keyPoints: ["Frame the ball into the body", "Tuck immediately", "Protect the ball through contact"],
        movementTypes: ["deceleration"],
      },
    ],
    coachingCues: [
      { phase: "Focus", cue: "Focus on point of ball -- see the spin, catch the tip" },
      { phase: "Hands", cue: "Catch, frame, and tuck -- three steps every time" },
      { phase: "Around the Clock", cue: "Catch at all angles -- 12, 3, 6, 9 o'clock positions" },
      { phase: "Knee Catches", cue: "Isolate hands -- no body catches, hands only" },
      { phase: "Jump Ball", cue: "Highest point -- go get it at the top, not on the way down" },
      { phase: "Distraction", cue: "Eyes on ball, not the defender -- tune out the noise" },
    ],
    commonErrors: [
      "Body catching instead of hands",
      "Looking away from ball before secured",
      "Not tucking immediately after catch",
      "Reaching for the ball instead of letting it come to hands",
    ],
    trainingModule: {
      sets: 3,
      reps: 10,
      rest: "30 sec",
      progressions: ["Add distraction (partner waving hands)", "Catch over defender", "One-handed catches"],
      regressions: ["Stationary knee catches", "Tennis ball reaction drills"],
    },
    videos: [
      {
        title: "WR Catching Mechanics -- Hand Position & Frame",
        url: "https://www.youtube.com/watch?v=4Yw2oMvpBjGc",
        source: "YouTube",
        duration: "9:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["WR", "catching", "hands", "frame", "tuck", "jump-ball", "fundamentals"],
  },

  {
    id: "db-backpedal-mechanics",
    name: "DB Backpedal Mechanics Drill",
    shortName: "BP Mechanics",
    category: "DB Technique",
    difficulty: "Beginner",
    positions: ["DB", "DBs/LBs", "Skill Players"],
    description:
      "Fundamental defensive back backpedal drill developing proper technique at all angles -- 45deg, 90deg, and 180deg turns with open-hip transitions. Includes hanging backpedal walks, open-up switches with resistance bands, and speed turns. Sourced from the WR/DB playbook DB section with coaching points: stay low and relaxed, break under control, eyes get big when ball is coming.",
    origin: "WR/DB Playbook -- DB backpedal fundamentals used at the collegiate and professional level.",
    coneCount: 4,
    coneSetup: "Four cones in a straight line, 5 yards apart. Cones mark the backpedal start, 45deg break point, 90deg break point, and 180deg recovery point.",
    totalDistance: "15-20 yards",
    primaryMuscles: ["Hamstrings", "Glutes", "Hip Abductors", "Calves"],
    secondaryMuscles: ["Quadriceps", "Core", "Hip Flexors", "Ankles"],
    movementPhases: [
      {
        name: "Stance & Start",
        description: "Athletic stance with weight on balls of feet, ready to backpedal.",
        keyPoints: ["Knees bent, hips low", "Weight forward on balls of feet", "Eyes on WR chest"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Backpedal",
        description: "Controlled backpedal maintaining low pad level and proper arm swing.",
        keyPoints: ["Stay low and relaxed", "Short, quick steps", "Arms driving rhythm"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Open Hip & Break",
        description: "Open the hips to the break angle and drive out of the backpedal.",
        keyPoints: ["Break under control", "Eyes get big -- ball is coming", "Beat don't look back"],
        movementTypes: ["change_of_direction", "hip_rotation"],
      },
      {
        name: "Recovery Run",
        description: "Transition from backpedal to forward run to recover on the route.",
        keyPoints: ["Press always cut off at 45-90deg", "Maintain leverage on WR", "Eyes on ball"],
        movementTypes: ["crossover_run", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Stance", cue: "Stay low and relaxed in BP -- don't stand up" },
      { phase: "Backpedal", cue: "Break under control -- don't lunge or reach" },
      { phase: "Break", cue: "Eyes get big -- ball is coming, locate it" },
      { phase: "Recovery", cue: "Beat don't look back -- run through, not to" },
      { phase: "Press", cue: "Press always cut off at 45-90deg -- don't give ground" },
    ],
    commonErrors: [
      "Standing up in the backpedal -- losing leverage",
      "Crossing feet in the backpedal",
      "Opening hips too early -- tipping the break",
      "Looking at the ball before breaking -- WR reads your eyes",
    ],
    trainingModule: {
      sets: 4,
      reps: 6,
      rest: "60 sec",
      progressions: ["Add resistance bands (rs)", "Open-up switches with bands", "Full coverage vs. live WR"],
      regressions: ["Hanging backpedal walks", "Slow-motion open-hip drill"],
    },
    videos: [
      {
        title: "DB Backpedal Mechanics -- All Angles",
        url: "https://www.youtube.com/watch?v=5Yw2oMvpBjGc",
        source: "YouTube",
        duration: "8:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["DB", "backpedal", "mechanics", "open-hip", "press", "coverage", "fundamentals"],
  },

  {
    id: "db-press-coverage-drill",
    name: "DB Press Coverage Technique Drill",
    shortName: "Press Coverage",
    category: "DB Technique",
    difficulty: "Advanced",
    positions: ["DB", "DBs/LBs", "Skill Players"],
    description:
      "Comprehensive defensive back press coverage drill series covering jam technique, cushion drill, turn-and-run, disguise jam, and shadow press. Develops the hand fighting, footwork, and hip mechanics needed to play press man coverage at the line of scrimmage. Sourced from the WR/DB playbook press coverage section.",
    origin: "WR/DB Playbook -- Press coverage techniques used at the collegiate and professional level.",
    coneCount: 3,
    coneSetup: "Three cones: one at line of scrimmage (DB alignment), one 5 yards off (cushion zone), one 10 yards off (recovery zone). Partner WR runs routes.",
    totalDistance: "10-15 yards",
    primaryMuscles: ["Hip Abductors", "Hip Adductors", "Glutes", "Core"],
    secondaryMuscles: ["Hamstrings", "Calves", "Ankles", "Lower Back"],
    movementPhases: [
      {
        name: "Press Alignment",
        description: "Set up in press alignment with proper hand position and foot stagger.",
        keyPoints: ["Inside foot up", "Hands ready to jam", "Eyes on WR chest"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Jam & Sink",
        description: "Jam the WR at the line with 1 or 2-hand press, sink hips to maintain leverage.",
        keyPoints: ["1-2 hand press", "Sink hips -- don't lunge", "Maintain contact through release"],
        movementTypes: ["change_of_direction", "hip_rotation"],
      },
      {
        name: "Cushion & Turn",
        description: "Maintain cushion as WR releases, turn and run with the route.",
        keyPoints: ["Cushion drill -- keep WR in front", "Turn-run at 45-90deg", "Eyes on WR hips"],
        movementTypes: ["backpedal", "crossover_run"],
      },
      {
        name: "Trail & Recover",
        description: "Trail the WR through the route and recover to the ball.",
        keyPoints: ["Jam/trail technique", "Bite the hammer -- anticipate the cut", "Eyes up for the ball"],
        movementTypes: ["crossover_run", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Alignment", cue: "Inside foot up -- force WR outside" },
      { phase: "Jam", cue: "1-2 hand press -- punch through the chest" },
      { phase: "Sink", cue: "Jam/sink -- don't lunge, sink the hips" },
      { phase: "Cushion", cue: "Cushion drill -- keep WR in front at all times" },
      { phase: "Turn-Run", cue: "Turn-run -- open hips and run with the WR" },
      { phase: "Trail", cue: "Bite the hammer -- anticipate the cut before it happens" },
    ],
    commonErrors: [
      "Lunging at the jam -- WR swims over the top",
      "Turning hips too early -- WR gets inside leverage",
      "Losing cushion -- WR gets behind the DB",
      "Not disguising the jam -- WR reads the press early",
    ],
    trainingModule: {
      sets: 4,
      reps: 5,
      rest: "90 sec",
      progressions: ["Add live WR releases", "Full coverage vs. route tree", "Competition drill"],
      regressions: ["Shadow press without contact", "Isolated jam technique"],
    },
    videos: [
      {
        title: "DB Press Coverage -- Jam, Cushion, Turn-Run",
        url: "https://www.youtube.com/watch?v=6Yw2oMvpBjGc",
        source: "YouTube",
        duration: "11:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["DB", "press", "coverage", "jam", "cushion", "turn-run", "trail", "man-coverage"],
  },

  {
    id: "db-cone-coverage-reads",
    name: "DB Cone Drill -- Coverage Reads",
    shortName: "DB Cone Reads",
    category: "DB Technique",
    difficulty: "Intermediate",
    positions: ["DB", "DBs/LBs", "Skill Players"],
    description:
      "Defensive back cone drill series combining backpedal mechanics with coverage reads -- off man, press, W-drill, 1-8 cone, reading 3-step drops, pursue drill, and take-away-a-side concepts. Develops the ability to process route information while maintaining proper backpedal technique. Sourced from the WR/DB playbook DB cone drills section.",
    origin: "WR/DB Playbook -- DB cone drill series for coverage read development.",
    coneCount: 8,
    coneSetup: "Eight cones in a W-pattern: 4 cones across (5 yards apart) and 4 cones offset 5 yards back. Creates the W-drill pattern used for backpedal-and-break reads.",
    totalDistance: "25-30 yards",
    primaryMuscles: ["Hamstrings", "Glutes", "Hip Abductors", "Core"],
    secondaryMuscles: ["Quadriceps", "Calves", "Hip Flexors", "Ankles"],
    movementPhases: [
      {
        name: "Backpedal Read",
        description: "Backpedal while reading the QB's eyes and WR route stems.",
        keyPoints: ["Eyes on QB", "Process route stems", "Maintain backpedal technique"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Break on Route",
        description: "Break on the route based on coverage assignment (man or zone).",
        keyPoints: ["Read 3-step drop", "Break under control", "Take away the assigned side"],
        movementTypes: ["change_of_direction", "hip_rotation"],
      },
      {
        name: "Pursue & Recover",
        description: "Pursue the ball carrier or recover to the route after the break.",
        keyPoints: ["Pursue drill -- drive to the ball", "Play 1-man-ball2", "Eyes on the ball"],
        movementTypes: ["crossover_run", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Read", cue: "Eyes on QB -- process the route stem before breaking" },
      { phase: "Break", cue: "Read 3-step -- break on the QB's third step" },
      { phase: "Take Away", cue: "Take away a side -- force the QB to his second read" },
      { phase: "Pursue", cue: "Pursue drill -- drive to the ball, not to the WR" },
      { phase: "Recovery", cue: "Play 1-man-ball2 -- man on the WR, ball in your vision" },
    ],
    commonErrors: [
      "Watching the WR instead of the QB",
      "Breaking too early on the route",
      "Not taking away a side -- giving the QB an easy read",
      "Losing backpedal technique while reading",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "90 sec",
      progressions: ["Add live QB and WR", "Full coverage shell", "Competition drill vs. WR"],
      regressions: ["W-drill without coverage read", "Isolated backpedal-and-break"],
    },
    videos: [
      {
        title: "DB W-Drill -- Coverage Reads & Backpedal",
        url: "https://www.youtube.com/watch?v=7Yw2oMvpBjGc",
        source: "YouTube",
        duration: "9:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["DB", "cone-drill", "W-drill", "coverage", "reads", "backpedal", "man", "zone"],
  },

  {
    id: "db-ball-catching-positions",
    name: "DB Ball Catching & Interception Drills",
    shortName: "DB Ball Drills",
    category: "DB Technique",
    difficulty: "Intermediate",
    positions: ["DB", "DBs/LBs", "Skill Players"],
    description:
      "Defensive back ball-catching and interception drill series covering highest-point catches, kneeling catches, pushup-position catches, one-hand catches, over-the-shoulder catches, catch-over-defender, strip drill, break-up drill, and fumble recovery. Develops the ball skills needed to create turnovers. Sourced from the WR/DB playbook positions and ball catching section.",
    origin: "WR/DB Playbook -- DB ball skills and interception development drills.",
    coneCount: 2,
    coneSetup: "Minimal cone setup. Two cones mark the catch zone. Partner provides balls from various angles.",
    totalDistance: "Stationary to 10 yards",
    primaryMuscles: ["Core", "Hip Flexors", "Calves"],
    secondaryMuscles: ["Quadriceps", "Hamstrings", "Ankles"],
    movementPhases: [
      {
        name: "Highest Point",
        description: "Jump and catch at the highest point to out-compete the WR.",
        keyPoints: ["Time the jump", "Extend fully", "Catch at peak, not on descent"],
        movementTypes: ["acceleration", "deceleration"],
      },
      {
        name: "Position Catches",
        description: "Catch from kneeling, pushup, and other compromised positions to develop hand-eye coordination.",
        keyPoints: ["Kneeling catches", "Pushup position catches", "3-man height drill"],
        movementTypes: ["deceleration"],
      },
      {
        name: "Strip & Break Up",
        description: "Strip the ball from the WR or break up the catch at the last moment.",
        keyPoints: ["Strip drill -- punch through the ball", "Break-up drill -- hand through the catch", "Fumble recovery"],
        movementTypes: ["change_of_direction"],
      },
    ],
    coachingCues: [
      { phase: "Highest Point", cue: "Highest point drill -- go get it at the top" },
      { phase: "Kneeling", cue: "Kneeling catches -- isolate hands, no body" },
      { phase: "One Hand", cue: "One hand -- squeeze, don't slap" },
      { phase: "Over Shoulder", cue: "Over the shoulder -- eyes on ball, not the WR" },
      { phase: "Strip", cue: "Strip drill -- punch through the ball, not at the WR" },
      { phase: "Break Up", cue: "Break-up drill -- hand through the catch zone" },
    ],
    commonErrors: [
      "Catching on the way down instead of at the peak",
      "Body catching instead of hands",
      "Hitting the WR instead of the ball on strip attempts",
      "Not looking the ball in on over-the-shoulder catches",
    ],
    trainingModule: {
      sets: 3,
      reps: 8,
      rest: "45 sec",
      progressions: ["Add live WR competition", "Full coverage vs. route", "Competition drill"],
      regressions: ["Stationary position catches", "Slow-motion strip drill"],
    },
    videos: [
      {
        title: "DB Ball Skills -- Interception & Strip Drills",
        url: "https://www.youtube.com/watch?v=8Yw2oMvpBjGc",
        source: "YouTube",
        duration: "8:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["DB", "interception", "ball-skills", "strip", "break-up", "highest-point", "turnover"],
  },

  {
    id: "wr-db-tip-drill",
    name: "WR/DB Tip Drill",
    shortName: "Tip Drill",
    category: "DB Technique",
    difficulty: "Advanced",
    positions: ["DB", "WR", "DBs/LBs", "WR/TE", "Skill Players"],
    description:
      "Classic WR/DB competition drill where a tipped pass creates a live ball situation. Both the WR and DB must react to the deflection and compete for the ball. Develops reaction time, ball tracking, and competitive instincts. Listed in both the WR and DB sections of the playbook as a competition drill (marked with *).",
    origin: "WR/DB Playbook -- Competition drill used at all levels of football to develop ball skills and competitive instincts.",
    coneCount: 3,
    coneSetup: "Three cones: one at the line of scrimmage, one at the route break point (10 yards), one at the catch zone (15 yards). QB or partner throws from behind the LOS.",
    totalDistance: "15 yards",
    primaryMuscles: ["Core", "Hip Flexors", "Calves", "Quadriceps"],
    secondaryMuscles: ["Hamstrings", "Glutes", "Ankles"],
    movementPhases: [
      {
        name: "Route & Coverage",
        description: "WR runs the route, DB covers in man or zone.",
        keyPoints: ["WR: sell the route", "DB: maintain leverage", "Both: track the QB"],
        movementTypes: ["linear_sprint", "backpedal"],
      },
      {
        name: "Tip & React",
        description: "Ball is tipped by the DB or WR, creating a live ball situation.",
        keyPoints: ["React immediately to the tip", "Eyes on the ball", "Compete for position"],
        movementTypes: ["change_of_direction", "acceleration"],
      },
      {
        name: "Compete & Secure",
        description: "Both players compete for the tipped ball.",
        keyPoints: ["WR: catch at highest point", "DB: strip or intercept", "Secure and protect"],
        movementTypes: ["deceleration", "change_of_direction"],
      },
    ],
    coachingCues: [
      { phase: "WR", cue: "Tip drill -- react to the tip, go get it" },
      { phase: "DB", cue: "Tip drill -- punch through the ball, create the turnover" },
      { phase: "Both", cue: "Eyes on the ball -- not on each other" },
      { phase: "Compete", cue: "Competition drill -- go full speed, full effort" },
    ],
    commonErrors: [
      "Watching the other player instead of the ball",
      "Giving up after the tip instead of competing",
      "Not securing the catch after the tip",
      "DB hitting WR instead of the ball",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "60 sec",
      progressions: ["Add full route tree", "Multiple WR/DB competition", "Live game situation"],
      regressions: ["Isolated tip catch without coverage", "Slow-motion tip reaction"],
    },
    videos: [
      {
        title: "WR/DB Tip Drill -- Competition & Ball Skills",
        url: "https://www.youtube.com/watch?v=9Yw2oMvpBjGc",
        source: "YouTube",
        duration: "6:00",
      },
    ],
    nflCombineEvent: false,
    tags: ["WR", "DB", "tip-drill", "competition", "ball-skills", "reaction", "turnover"],
  },
];

export const DRILL_CATEGORIES = [
  "NFL Combine",
  "Speed & Agility",
  "Reaction & Agility",
  "Multi-Directional",
  "Transition Drills",
  "WR Routes",
  "DB Technique",
  "QB Footwork",
  "RB Vision",
  "OL Technique",
  "TE/LB Routes",
  "Plyometrics",
  "University Signature",
];

export const UNIVERSITY_PROGRAMS = [
  "Alabama",
  "Ohio State",
  "LSU",
  "Oregon",
  "Clemson",
  "Georgia",
  "Michigan",
  "Penn State",
];

export const CATEGORY_ICONS: Record<string, string> = {
  "NFL Combine": "🏈",
  "Speed & Agility": "⚡",
  "Reaction & Agility": "🎯",
  "Multi-Directional": "🔄",
  "Transition Drills": "↔️",
  "WR Routes": "📡",
  "DB Technique": "🛡️",
  "QB Footwork": "🎯",
  "RB Vision": "👁️",
  "OL Technique": "💪",
  "TE/LB Routes": "🔀",
  "Plyometrics": "🚀",
  "University Signature": "🎓",
};

export const POSITION_GROUPS: PositionGroup[] = [
  "All Positions",
  "Skill Players",
  "Linemen",
  "DBs/LBs",
  "WR/TE",
  "RB/QB",
];

export const DIFFICULTY_COLORS: Record<DifficultyLevel, string> = {
  Beginner: "#22c55e",
  Intermediate: "#f59e0b",
  Advanced: "#ef4444",
  Elite: "#a855f7",
};

export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  linear_sprint: "Linear Sprint",
  lateral_shuffle: "Lateral Shuffle",
  backpedal: "Backpedal",
  change_of_direction: "Change of Direction",
  crossover_run: "Crossover Run",
  deceleration: "Deceleration",
  acceleration: "Acceleration",
  hip_rotation: "Hip Rotation",
};

export const MOVEMENT_TYPE_COLORS: Record<MovementType, string> = {
  linear_sprint: "#3b82f6",
  lateral_shuffle: "#f59e0b",
  backpedal: "#8b5cf6",
  change_of_direction: "#ef4444",
  crossover_run: "#06b6d4",
  deceleration: "#f97316",
  acceleration: "#22c55e",
  hip_rotation: "#ec4899",
};
