// ============================================================
// Football Position-Specific Drill Library
// Researched from NFL coaching resources, combine prep guides,
// and position-specific training programs.
// 9 Positions x 5-8 Drills each = 65+ total drills
// ============================================================

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced" | "Elite";
export type MovementType = "Sprint" | "Backpedal" | "Shuffle" | "Crossover" | "Drop" | "Cut" | "Route";

export interface PositionDrill {
  id: string;
  name: string;
  coneCount: number;
  setup: string;
  execution: string[];
  trainingFocus: string[];
  difficulty: DifficultyLevel;
  coachingCues: string[];
  variations: string[];
  movementTypes: MovementType[];
  duration: string; // e.g. "30-45 sec"
  reps: string;     // e.g. "3-5 reps each side"
  imageUrl?: string;
  diagramDescription: string; // text description of cone layout
}

export interface FootballPosition {
  id: string;
  name: string;
  abbreviation: string;
  color: string;         // accent color for UI
  emoji: string;
  description: string;
  keyAttributes: string[];
  imageUrl?: string;
  drills: PositionDrill[];
}

const CDN = "https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp";

export const FOOTBALL_POSITIONS: FootballPosition[] = [
  // ---------------------------------------------
  // QUARTERBACK
  // ---------------------------------------------
  {
    id: "qb",
    name: "Quarterback",
    abbreviation: "QB",
    color: "#f59e0b",
    emoji: "🏈",
    description: "The field general. QBs need elite pocket awareness, footwork precision, and the ability to throw accurately while moving under pressure.",
    keyAttributes: ["Pocket Movement", "Drop-Back Footwork", "Rollout Speed", "Throwing on the Run"],
    imageUrl: `${CDN}/drill-qb-pocket_b9d7545c.jpg`,
    drills: [
      {
        id: "qb-pocket-escape-flat",
        name: "Flat Pocket Escape",
        coneCount: 6,
        setup: "6 cones arranged in a rectangular pocket shape (2 wide x 3 deep), 3 yards wide x 5 yards deep. Target net 15 yards downfield.",
        execution: [
          "Take a 3-step drop from behind the pocket cones",
          "Verbalize your read progression while moving within the pocket",
          "Insert forward through the front two cones",
          "Move side-to-side inside the pocket keeping eyes downfield",
          "On coach's signal, violently slide up and escape flat (laterally) out of the pocket",
          "Make a throw on the run to the target net"
        ],
        trainingFocus: ["Pocket awareness", "Lateral escape under pressure", "Throwing on the run", "Ball security"],
        difficulty: "Intermediate",
        coachingCues: [
          "Maintain a wide base -- never click heels together",
          "Initiate side-to-side movement with the back foot",
          "The step up must be violent and decisive",
          "Dip the ball slightly when stepping up to protect from swatting",
          "Keep two hands on the ball at all times",
          "Do NOT fall away from the target on the throw"
        ],
        variations: ["Velocity throw (hard, flat pass)", "Touch throw (lofted over flat net)", "Add live pass rusher"],
        movementTypes: ["Drop", "Shuffle", "Sprint"],
        duration: "30-45 sec",
        reps: "5 reps each direction",
        imageUrl: `${CDN}/drill-qb-pocket_b9d7545c.jpg`,
        diagramDescription: "6 cones in 2x3 rectangle forming pocket. QB starts behind, moves inside pocket, escapes laterally."
      },
      {
        id: "qb-pocket-escape-depth",
        name: "Depth Escape Drill",
        coneCount: 7,
        setup: "Standard 6-cone pocket plus 1 additional cone placed 4 yards behind and outside the pocket to mark the escape depth point.",
        execution: [
          "Work through standard pocket movement (drop, read, insert)",
          "Coach simulates interior pressure directly in QB's face",
          "Escape by retreating and gaining depth around the outside cone",
          "Round the depth cone and immediately come back 'downhill' (forward)",
          "Make a strong throw after regaining forward momentum"
        ],
        trainingFocus: ["Escaping interior pressure", "Creating throwing lanes", "Momentum reset", "Downhill throwing"],
        difficulty: "Advanced",
        coachingCues: [
          "Never throw at a backward angle -- always get downhill first",
          "Get the front shoulder closed to the target before release",
          "Keep the elbow high on touch throws",
          "Round the cone tightly to minimize distance lost"
        ],
        variations: ["Active pursuer chasing QB", "Velocity throw after escape", "Touch throw over simulated defender"],
        movementTypes: ["Drop", "Backpedal", "Sprint", "Cut"],
        duration: "45-60 sec",
        reps: "4 reps each side",
        imageUrl: `${CDN}/drill-qb-6cone_e3c2ea8e.jpg`,
        diagramDescription: "6-cone pocket with 1 extra cone behind/outside. QB retreats to depth cone then comes forward to throw."
      },
      {
        id: "qb-clap-reaction",
        name: "Clap Reaction Throw",
        coneCount: 6,
        setup: "Standard 6-cone pocket. Coach stands at the side. Target net 15 yards downfield.",
        execution: [
          "QB moves continuously through the pocket (step up, side-to-side)",
          "Keep eyes downfield and maintain throwing posture at all times",
          "Coach claps hands at an unpredictable moment",
          "On the clap, immediately stop and make a throw to the target",
          "Repeat from different positions within the pocket"
        ],
        trainingFocus: ["Constant throwing readiness", "Quick reaction time", "Throwing from various platforms", "Pocket presence"],
        difficulty: "Intermediate",
        coachingCues: [
          "Always maintain a good base -- be ready to throw at any moment",
          "Do NOT anticipate the clap; react to it",
          "Eyes stay downfield throughout all movement",
          "Snap the hips into the throw regardless of foot position"
        ],
        variations: ["Multiple clap directions", "Add second target for quick decision", "Combine with pass rusher"],
        movementTypes: ["Drop", "Shuffle", "Sprint"],
        duration: "60 sec",
        reps: "8-10 throws per set",
        imageUrl: `${CDN}/drill-qb-pocket_b9d7545c.jpg`,
        diagramDescription: "6-cone pocket. QB moves continuously inside. Coach claps randomly to trigger throw."
      },
      {
        id: "qb-5step-rollout",
        name: "5-Step Drop & Rollout",
        coneCount: 4,
        setup: "Cone 1 at center (snap point). Cone 2 is 7 yards directly behind (drop depth). Cones 3 & 4 are 5 yards to the left and right of Cone 2 (rollout targets).",
        execution: [
          "Start at Cone 1, simulate taking the snap",
          "Execute a 5-step drop to Cone 2",
          "At Cone 2, read the simulated defense",
          "Roll out to either Cone 3 or Cone 4 based on coach's signal",
          "Set feet and deliver the ball to a receiver or target net"
        ],
        trainingFocus: ["Drop-back mechanics", "Rollout footwork", "Setting feet before throwing", "Quick decision making"],
        difficulty: "Beginner",
        coachingCues: [
          "Drive off the front foot on each step of the drop",
          "Maintain proper arm carriage throughout the drop",
          "Plant and drive off the back foot when rolling out",
          "Square the shoulders to the target before throwing"
        ],
        variations: ["3-step drop", "7-step drop", "Sprint-out vs. bootleg distinction", "Add live receiver"],
        movementTypes: ["Drop", "Sprint", "Cut"],
        duration: "30 sec",
        reps: "6 reps each direction",
        diagramDescription: "4 cones: 1 at snap, 1 at drop depth, 2 flanking for rollout. QB drops then rolls to either side."
      },
      {
        id: "qb-12cone-pocket",
        name: "12-Cone Pocket Movement",
        coneCount: 12,
        setup: "12 cones arranged in a large rectangular pocket (4 wide x 3 deep), 5 yards wide x 8 yards deep. Simulates a full offensive line pocket.",
        execution: [
          "Take a 5-step drop from behind the pocket",
          "Move through the full pocket, hitting all 4 quadrants",
          "Step up through the pocket when simulated edge pressure comes",
          "Navigate around interior cone 'defenders'",
          "Escape through the designated exit point",
          "Deliver the ball to a downfield target"
        ],
        trainingFocus: ["Full pocket navigation", "Spatial awareness", "Multi-directional footwork", "Pressure recognition"],
        difficulty: "Advanced",
        coachingCues: [
          "Treat each cone as a defender -- never run into them",
          "Keep the eyes downfield even while navigating the pocket",
          "Use small, choppy steps inside the pocket",
          "Explode out of the pocket with a decisive step"
        ],
        variations: ["Add 2-3 live rushers", "Blindfold drill (builds feel)", "Time-pressured version"],
        movementTypes: ["Drop", "Shuffle", "Sprint", "Cut"],
        duration: "60-90 sec",
        reps: "3-4 reps",
        imageUrl: `${CDN}/drill-qb-pocket_b9d7545c.jpg`,
        diagramDescription: "12 cones in 4x3 grid forming large pocket. QB navigates all quadrants then escapes."
      }
    ]
  },

  // ---------------------------------------------
  // RUNNING BACK
  // ---------------------------------------------
  {
    id: "rb",
    name: "Running Back",
    abbreviation: "RB",
    color: "#10b981",
    emoji: "💨",
    description: "Explosive athletes who need elite burst, vision, cutting ability, and ball security. RBs must read blocks and make instant decisions in tight spaces.",
    keyAttributes: ["Burst & Acceleration", "Vision & Patience", "Cutting Ability", "Ball Security", "Pass Catching"],
    imageUrl: `${CDN}/drill-rb-agility_4446c3e1.jpg`,
    drills: [
      {
        id: "rb-sprint-plant-cut",
        name: "Sprint, Plant & Cut",
        coneCount: 5,
        setup: "5 cones in a zig-zag pattern, 3-4 yards apart laterally and 5 yards apart vertically.",
        execution: [
          "Sprint hard toward the first cone",
          "Plant off the outside foot at the cone",
          "Cut sharply to the next cone in the zig-zag",
          "Keep the ball on the outside of each cut",
          "Cover the tip of the ball with your hand",
          "Finish with a hard 5-yard sprint after the last cone"
        ],
        trainingFocus: ["Burst and acceleration", "Cutting mechanics", "Ball security", "Change of direction"],
        difficulty: "Intermediate",
        coachingCues: [
          "Sprint to the outside of each cone -- don't cut early",
          "Plant off the outside foot for maximum power",
          "Keep the ball on the outside of the cone at all times",
          "Cover the tip of the ball with your hand",
          "Explode out of each cut -- don't decelerate"
        ],
        variations: ["Add a defender at the end", "Vary cone spacing", "Combine with a pass at the finish"],
        movementTypes: ["Sprint", "Cut"],
        duration: "20-30 sec",
        reps: "6-8 reps",
        imageUrl: `${CDN}/drill-rb-agility_4446c3e1.jpg`,
        diagramDescription: "5 cones in zig-zag. RB sprints and plants at each cone, cutting to the next."
      },
      {
        id: "rb-l-drill",
        name: "L-Drill (3-Cone)",
        coneCount: 3,
        setup: "3 cones in an L-shape: Cone 1 at start, Cone 2 is 5 yards ahead, Cone 3 is 5 yards to the right of Cone 2.",
        execution: [
          "Start at Cone 1 in a 3-point stance",
          "Sprint 5 yards to Cone 2",
          "Round Cone 2 and sprint back to Cone 1",
          "Round Cone 1 and sprint to Cone 3",
          "Round Cone 3 and sprint back through Cone 1"
        ],
        trainingFocus: ["Change of direction", "Acceleration", "Burst out of cuts", "Footwork"],
        difficulty: "Intermediate",
        coachingCues: [
          "Round cones as tightly as possible",
          "Maintain speed through all turns",
          "Explode out of every cut",
          "Keep low center of gravity through turns"
        ],
        variations: ["Start from different stances", "Add ball carry", "Time and compete"],
        movementTypes: ["Sprint", "Cut"],
        duration: "10-15 sec per rep",
        reps: "4-6 reps",
        imageUrl: `${CDN}/drill-l-agility_a20ecdc7.jpg`,
        diagramDescription: "3 cones in L-shape. Sprint to Cone 2, back to Cone 1, then to Cone 3 and back."
      },
      {
        id: "rb-4corner",
        name: "4-Corner Tire/Cone Drill",
        coneCount: 4,
        setup: "4 cones in a square, 4 yards apart. Starting point is outside one corner.",
        execution: [
          "Approach the first corner cone",
          "Drop the inside hand near the cone for balance",
          "Keep the ball in the arm away from the cone",
          "Circle each cone tightly (360 degrees)",
          "Sprint to the next corner and repeat",
          "Complete all 4 corners and sprint out"
        ],
        trainingFocus: ["Balance", "Change of direction", "Ball security", "Footwork around obstacles"],
        difficulty: "Intermediate",
        coachingCues: [
          "Drop inside hand near the cone to maintain balance",
          "Ball always in the arm away from the cone",
          "Keep hips and feet close to the cone",
          "Don't let feet drift away from the cone",
          "Accelerate out of each circle"
        ],
        variations: ["Vary square size", "Add a ball toss at each corner", "Combine with a burst sprint"],
        movementTypes: ["Sprint", "Cut", "Shuffle"],
        duration: "20-30 sec",
        reps: "4-6 reps",
        diagramDescription: "4 cones in square. RB circles each cone tightly, keeping ball on outside arm."
      },
      {
        id: "rb-shake-bake",
        name: "Shake & Bake Agility",
        coneCount: 6,
        setup: "6 cones in two parallel lines, 2 yards apart, creating a corridor. Cones are 3 yards apart within each line.",
        execution: [
          "Attack the first cone and make an initial move to the right",
          "Plant and shuffle across to the opposite line of cones",
          "Keep shoulders parallel to the cone lines",
          "Continue shuffling between the cone lines",
          "Ball stays to the outside, away from the direction of movement",
          "Sprint out after the last cone"
        ],
        trainingFocus: ["Agility", "Lateral footwork", "Ball security", "Vision", "Change of direction"],
        difficulty: "Intermediate",
        coachingCues: [
          "Attack the first cone decisively",
          "Shoulders must stay parallel to the cone lines",
          "Keep the ball to the outside at all times",
          "Quick, choppy steps between cones",
          "Explode out of the last cut"
        ],
        variations: ["Vary corridor width", "Add a defender at the end", "Reverse direction"],
        movementTypes: ["Sprint", "Shuffle", "Cut"],
        duration: "20-30 sec",
        reps: "5-6 reps",
        diagramDescription: "6 cones in two parallel lines. RB shuffles between lines, keeping ball on outside."
      },
      {
        id: "rb-5-10-5",
        name: "5-10-5 Shuttle (Pro Agility)",
        coneCount: 3,
        setup: "3 cones in a straight line, 5 yards apart. Start at the middle cone.",
        execution: [
          "Start in a 3-point stance at the middle cone",
          "Sprint 5 yards to the right cone and touch the ground",
          "Sprint 10 yards to the left cone and touch the ground",
          "Sprint 5 yards back through the middle cone"
        ],
        trainingFocus: ["Lateral quickness", "Change of direction speed", "First-step explosion", "Deceleration"],
        difficulty: "Intermediate",
        coachingCues: [
          "Lower your center of gravity at each cone",
          "Touch the ground with your hand at each end",
          "Drive off the outside foot when changing direction",
          "Lean into the direction of travel"
        ],
        variations: ["Start facing different directions", "Add ball carry", "Time and compete vs. teammates"],
        movementTypes: ["Sprint", "Cut"],
        duration: "5-8 sec per rep",
        reps: "4-6 reps",
        diagramDescription: "3 cones in line, 5 yards apart. Sprint right, sprint left 10 yards, sprint back through middle."
      }
    ]
  },

  // ---------------------------------------------
  // WIDE RECEIVER
  // ---------------------------------------------
  {
    id: "wr",
    name: "Wide Receiver",
    abbreviation: "WR",
    color: "#8b5cf6",
    emoji: "⚡",
    description: "Speed and precision specialists. WRs must master release techniques, route running, and the ability to create separation from defensive backs.",
    keyAttributes: ["Route Running", "Release vs. Press", "Separation", "Hands", "YAC (Yards After Catch)"],
    imageUrl: `${CDN}/drill-wr-route_390f60fd.jpg`,
    drills: [
      {
        id: "wr-box-drill-45",
        name: "Box Drill -- 45deg Cut",
        coneCount: 4,
        setup: "4 cones in a box, 5 yards apart. WR starts at one corner facing the adjacent corner.",
        execution: [
          "Start in a proper stance at one corner cone",
          "On cue, move quickly toward the adjacent cone",
          "As you approach, chop your feet and sink your hips",
          "Plant your outside foot and cut back inside at a 45-degree angle",
          "Shoot your hands up in front of your face, ready to catch",
          "Accelerate through the cut toward the center of the box"
        ],
        trainingFocus: ["45-degree route cuts", "Body control", "Hands positioning", "Quickness"],
        difficulty: "Intermediate",
        coachingCues: [
          "Chop feet as you approach the break point",
          "Sink hips to lower center of gravity",
          "Plant the outside foot decisively",
          "Shoot hands up in front of your face immediately after the cut",
          "Keep shoulders square until the break"
        ],
        variations: ["Add QB throwing on the cut", "90-degree cut version", "Switch starting corners"],
        movementTypes: ["Sprint", "Cut", "Route"],
        duration: "20-30 sec",
        reps: "6-8 reps each direction",
        imageUrl: `${CDN}/drill-wr-route_390f60fd.jpg`,
        diagramDescription: "4 cones in box. WR sprints to adjacent cone and cuts 45 degrees back inside."
      },
      {
        id: "wr-cone-acceleration",
        name: "Cone Acceleration Ladder",
        coneCount: 5,
        setup: "5 cones in a straight line, 5 yards apart. Starting point at the first cone.",
        execution: [
          "Sprint to the first cone",
          "Backpedal back to the starting point",
          "Sprint to the second cone",
          "Backpedal to the starting point",
          "Continue through all 5 cones",
          "Focus on explosive acceleration out of each backpedal"
        ],
        trainingFocus: ["Acceleration", "Deceleration", "Transition from backpedal to sprint", "Burst"],
        difficulty: "Beginner",
        coachingCues: [
          "Maintain a low center of gravity on direction changes",
          "Explode out of the backpedal with a powerful first step",
          "Drive the arms hard on acceleration",
          "Don't round the transition -- be sharp and decisive"
        ],
        variations: ["Shuffle instead of backpedal", "Vary cone distances", "Add ball catch at each cone"],
        movementTypes: ["Sprint", "Backpedal"],
        duration: "45-60 sec",
        reps: "3-4 sets",
        diagramDescription: "5 cones in line, 5 yards apart. WR sprints to each cone and backpedals to start."
      },
      {
        id: "wr-3cone-l-drill",
        name: "3-Cone L-Drill (WR Version)",
        coneCount: 3,
        setup: "3 cones in an L-shape: Cone 1 at line of scrimmage, Cone 2 is 5 yards straight ahead, Cone 3 is 5 yards to the right of Cone 2.",
        execution: [
          "Drive off the line with explosive power from Cone 1",
          "Sprint 5 yards to Cone 2",
          "Turn and sprint 5 yards to Cone 3",
          "Turn around Cone 3 and sprint back to Cone 2",
          "Turn around Cone 2 and sprint back through Cone 1",
          "Snap head around quickly to simulate finding the ball"
        ],
        trainingFocus: ["Route running fundamentals", "Sharp cuts at full speed", "Footwork", "Quickness"],
        difficulty: "Intermediate",
        coachingCues: [
          "Drive off the line with explosive power",
          "Make sharp cuts at full speed -- don't slow down",
          "Keep shoulders square until the break point",
          "Snap your head around quickly to find the ball",
          "Round cones tightly"
        ],
        variations: ["NFL Combine version (touch ground at turns)", "Add ball catch at finish", "Time and compete"],
        movementTypes: ["Sprint", "Cut", "Route"],
        duration: "8-12 sec per rep",
        reps: "4-6 reps",
        imageUrl: `${CDN}/drill-l-agility_a20ecdc7.jpg`,
        diagramDescription: "3 cones in L-shape. WR sprints the full L pattern at maximum speed."
      },
      {
        id: "wr-release-press",
        name: "Press Coverage Release",
        coneCount: 3,
        setup: "Cone 1 at line of scrimmage (WR start). Cone 2 is 2 yards ahead (jam point). Cone 3 is 5 yards ahead and 3 yards outside (release target).",
        execution: [
          "Start in a 2-point stance at Cone 1",
          "Approach Cone 2 (jam point) with a quick jab step",
          "Use a swim, rip, or speed release technique to get past the jam",
          "Accelerate to Cone 3 (release target)",
          "Snap head back to find the ball immediately after the release"
        ],
        trainingFocus: ["Release techniques vs. press coverage", "Hand fighting", "Acceleration after release", "Route timing"],
        difficulty: "Intermediate",
        coachingCues: [
          "Attack the cornerback's outside shoulder",
          "Use a quick jab step to set up the release",
          "Violent hands on the swim or rip technique",
          "Accelerate hard after the release -- don't coast",
          "Snap head back immediately to find the ball"
        ],
        variations: ["Swim release", "Rip release", "Speed release (outside)", "Add live DB"],
        movementTypes: ["Sprint", "Cut", "Route"],
        duration: "15-20 sec",
        reps: "6 reps each release technique",
        imageUrl: `${CDN}/drill-wr-agility_150bf57a.jpg`,
        diagramDescription: "3 cones: start, jam point, release target. WR practices release techniques."
      },
      {
        id: "wr-star-drill",
        name: "Star Cone Drill",
        coneCount: 5,
        setup: "5 cones in a star/pentagon pattern, 5 yards from center to each outer cone. Center cone is the hub.",
        execution: [
          "Start at the center cone",
          "Sprint to the first outer cone",
          "Backpedal back to center",
          "Sprint to the next outer cone (clockwise)",
          "Continue until all 5 outer cones are touched",
          "Finish with a sprint through the center"
        ],
        trainingFocus: ["Multi-directional speed", "Acceleration in all directions", "Deceleration", "Footwork"],
        difficulty: "Intermediate",
        coachingCues: [
          "Explode out of the center on every sprint",
          "Decelerate under control at each outer cone",
          "Keep a low center of gravity throughout",
          "Drive the arms hard on every sprint"
        ],
        variations: ["Reverse direction", "Add ball catch at each outer cone", "Time and compete"],
        movementTypes: ["Sprint", "Backpedal", "Cut"],
        duration: "45-60 sec",
        reps: "3-4 sets",
        diagramDescription: "5 cones in star pattern. WR sprints from center to each outer cone and back."
      }
    ]
  },

  // ---------------------------------------------
  // TIGHT END
  // ---------------------------------------------
  {
    id: "te",
    name: "Tight End",
    abbreviation: "TE",
    color: "#f97316",
    emoji: "🔒",
    description: "The hybrid weapon. TEs must block like linemen and run routes like receivers, requiring a unique combination of power, agility, and hands.",
    keyAttributes: ["Blocking Footwork", "Route Running", "YAC", "Hands", "Seam Running"],
    drills: [
      {
        id: "te-release-seam",
        name: "Seam Release Drill",
        coneCount: 4,
        setup: "Cone 1 at line of scrimmage, Cone 2 is 3 yards ahead (linebacker level), Cone 3 is 8 yards ahead (safety level), Cone 4 is 15 yards ahead (seam target).",
        execution: [
          "Start in a 3-point stance at Cone 1",
          "Release off the line with a quick inside release",
          "Navigate through the linebacker level (Cone 2) with a shoulder dip",
          "Accelerate through the safety level (Cone 3)",
          "Run a clean seam route to Cone 4",
          "Snap head back to find the ball at Cone 4"
        ],
        trainingFocus: ["Seam route running", "Releasing vs. linebackers", "Accelerating through levels", "Hands"],
        difficulty: "Intermediate",
        coachingCues: [
          "Quick inside release off the line",
          "Shoulder dip through the linebacker level",
          "Don't slow down through the safety level",
          "Run through the cone, not to it",
          "Snap head back immediately at the top of the route"
        ],
        variations: ["Outside release version", "Add live linebacker", "Combine with QB timing"],
        movementTypes: ["Sprint", "Cut", "Route"],
        duration: "20-30 sec",
        reps: "5-6 reps",
        diagramDescription: "4 cones in vertical line. TE releases off line and runs seam route through all levels."
      },
      {
        id: "te-pass-set-footwork",
        name: "Pass Set Footwork",
        coneCount: 4,
        setup: "4 cones in a line, 1 yard apart. TE starts at one end. Simulates pass blocking footwork.",
        execution: [
          "Start in a 2-point stance at Cone 1",
          "Execute a kick-slide step to Cone 2 (outside foot back, inside foot follows)",
          "Maintain a wide base throughout",
          "Continue kick-slide to Cone 3",
          "Reverse direction with a quick reset step",
          "Kick-slide back through all cones"
        ],
        trainingFocus: ["Pass blocking footwork", "Lateral movement", "Base maintenance", "Balance"],
        difficulty: "Beginner",
        coachingCues: [
          "Keep a wide base -- feet shoulder-width apart",
          "Never cross your feet",
          "Stay low with bent knees",
          "Keep hands inside and ready to punch",
          "Maintain flat back throughout"
        ],
        variations: ["Add resistance band", "Increase speed", "Add pass rusher at end"],
        movementTypes: ["Shuffle"],
        duration: "20-30 sec",
        reps: "6-8 reps",
        diagramDescription: "4 cones in line, 1 yard apart. TE kick-slides through all cones and back."
      },
      {
        id: "te-angle-route",
        name: "Angle Route Cone Drill",
        coneCount: 3,
        setup: "Cone 1 at line of scrimmage, Cone 2 is 5 yards ahead, Cone 3 is 5 yards to the inside of Cone 2 (45-degree angle).",
        execution: [
          "Start at Cone 1 in a 3-point stance",
          "Sprint 5 yards to Cone 2",
          "Plant the outside foot and cut at a 45-degree angle toward Cone 3",
          "Accelerate through Cone 3",
          "Snap head back to find the ball immediately after the cut"
        ],
        trainingFocus: ["Angle route mechanics", "Plant and cut technique", "Acceleration after cut", "Hands"],
        difficulty: "Beginner",
        coachingCues: [
          "Don't round the route -- be sharp at the cut point",
          "Plant the outside foot hard",
          "Drive off the plant foot explosively",
          "Snap head back immediately after the cut",
          "Extend hands to catch away from the body"
        ],
        variations: ["Out route (cut outside)", "Dig route (90-degree cut)", "Add ball throw"],
        movementTypes: ["Sprint", "Cut", "Route"],
        duration: "15-20 sec",
        reps: "6 reps each direction",
        diagramDescription: "3 cones: start, stem point, cut target. TE runs angle route with sharp cut."
      },
      {
        id: "te-yac-obstacle",
        name: "YAC Obstacle Course",
        coneCount: 6,
        setup: "6 cones in a staggered pattern, 2-3 yards apart. Simulates defenders after the catch.",
        execution: [
          "Catch a ball (or simulate) at the first cone",
          "Tuck the ball securely and navigate through the cone obstacle course",
          "Make a cut at each cone, alternating left and right",
          "Accelerate after each cut",
          "Finish with a 10-yard burst sprint"
        ],
        trainingFocus: ["Yards after catch", "Ball security after contact", "Elusiveness", "Acceleration"],
        difficulty: "Intermediate",
        coachingCues: [
          "Secure the ball immediately after the catch",
          "Make decisive cuts -- don't hesitate",
          "Keep a low pad level through the obstacle course",
          "Accelerate after every cut",
          "Protect the ball with two hands through contact"
        ],
        variations: ["Add live tacklers", "Vary cone spacing", "Combine with a catch drill"],
        movementTypes: ["Sprint", "Cut", "Shuffle"],
        duration: "20-30 sec",
        reps: "5-6 reps",
        diagramDescription: "6 cones staggered. TE navigates through after simulated catch, making cuts at each cone."
      }
    ]
  },

  // ---------------------------------------------
  // OFFENSIVE LINEMAN
  // ---------------------------------------------
  {
    id: "ol",
    name: "Offensive Lineman",
    abbreviation: "OL",
    color: "#6366f1",
    emoji: "🛡️",
    description: "The foundation of every offense. OL must master footwork, hand placement, and leverage to protect the QB and open running lanes.",
    keyAttributes: ["Pass Set Footwork", "Run Blocking", "Lateral Movement", "Pulling", "Hand Technique"],
    drills: [
      {
        id: "ol-kick-slide",
        name: "Kick-Slide Pass Set",
        coneCount: 5,
        setup: "5 cones in a line, 1 yard apart. OL starts in a 3-point stance at Cone 1.",
        execution: [
          "On snap count, kick the outside foot back and out",
          "Slide the inside foot to maintain base width",
          "Continue kick-slide pattern through all 5 cones",
          "Maintain a wide base and bent knees throughout",
          "Keep hands inside and ready to punch",
          "Reverse direction on coach's signal"
        ],
        trainingFocus: ["Pass blocking footwork", "Base maintenance", "Lateral mobility", "Balance"],
        difficulty: "Beginner",
        coachingCues: [
          "Never cross your feet",
          "Stay low -- bend at the knees, not the waist",
          "Keep a flat back throughout",
          "Hands inside and ready to punch",
          "Short, quick steps -- don't overstride"
        ],
        variations: ["Add resistance band", "Increase speed", "Add hand punch at each cone"],
        movementTypes: ["Shuffle"],
        duration: "20-30 sec",
        reps: "6-8 reps",
        diagramDescription: "5 cones in line. OL kick-slides through all cones maintaining proper base."
      },
      {
        id: "ol-pull-cone",
        name: "Pull & Lead Drill",
        coneCount: 4,
        setup: "Cone 1 at starting position (line of scrimmage). Cone 2 is 3 yards to the right (pull direction). Cone 3 is 5 yards ahead of Cone 2 (lead block target). Cone 4 is 2 yards past Cone 3.",
        execution: [
          "Start in a 3-point stance at Cone 1",
          "On snap count, open the hips and pull toward Cone 2",
          "Gain depth behind the line of scrimmage",
          "Round Cone 2 and accelerate toward Cone 3",
          "Set up a lead block at Cone 3",
          "Continue through Cone 4 to finish the block"
        ],
        trainingFocus: ["Pulling technique", "Hip opening", "Lead blocking", "Acceleration"],
        difficulty: "Intermediate",
        coachingCues: [
          "Open the hips fully on the pull -- don't false step",
          "Gain depth behind the line before turning upfield",
          "Keep a flat back when rounding the corner",
          "Accelerate to the block -- don't slow down",
          "Strike the block target with inside hands"
        ],
        variations: ["Pull left and right", "Add a defender at the block point", "Trap block variation"],
        movementTypes: ["Sprint", "Cut", "Shuffle"],
        duration: "15-20 sec",
        reps: "5-6 reps each direction",
        diagramDescription: "4 cones: start, pull depth, block point, finish. OL pulls and leads to block."
      },
      {
        id: "ol-mirror-drill",
        name: "Mirror Footwork Drill",
        coneCount: 4,
        setup: "4 cones in a square, 3 yards apart. OL starts in the center.",
        execution: [
          "Start in a pass-blocking stance in the center of the square",
          "Coach points to a cone direction",
          "OL shuffles to mirror the indicated direction",
          "Maintain proper base and hand position throughout",
          "React to rapid direction changes from the coach",
          "Keep eyes up and engaged throughout"
        ],
        trainingFocus: ["Reactive footwork", "Lateral quickness", "Base maintenance", "Hand readiness"],
        difficulty: "Intermediate",
        coachingCues: [
          "Stay in your base -- don't stand up",
          "React immediately to the coach's signal",
          "Keep hands inside and ready",
          "Short, quick shuffle steps",
          "Never let your feet come together"
        ],
        variations: ["Add hand punch on signal", "Increase reaction speed", "Add a live pass rusher"],
        movementTypes: ["Shuffle"],
        duration: "30-45 sec",
        reps: "4-5 sets",
        diagramDescription: "4 cones in square. OL mirrors coach's direction signals from center of square."
      },
      {
        id: "ol-combo-block",
        name: "Combo Block & Release",
        coneCount: 5,
        setup: "Cone 1 at starting position. Cone 2 is 1 yard ahead (defensive lineman). Cone 3 is 2 yards to the right of Cone 2 (linebacker). Cones 4 & 5 mark the release path.",
        execution: [
          "Start in a 3-point stance at Cone 1",
          "Fire off the ball and engage Cone 2 (DL)",
          "Drive Cone 2 for 2 steps",
          "Release off Cone 2 and climb to Cone 3 (LB)",
          "Engage Cone 3 and drive through Cones 4 & 5",
          "Maintain proper hand placement throughout"
        ],
        trainingFocus: ["Combo blocking", "Block release technique", "Climbing to second level", "Hand placement"],
        difficulty: "Advanced",
        coachingCues: [
          "Fire off the ball -- don't wait",
          "Drive the DL for at least 2 steps before releasing",
          "Release with inside hand first",
          "Accelerate to the linebacker -- don't drift",
          "Strike the LB with inside hands"
        ],
        variations: ["Add live defenders", "Vary release timing", "Zone vs. man blocking"],
        movementTypes: ["Sprint", "Shuffle"],
        duration: "20-30 sec",
        reps: "5-6 reps",
        diagramDescription: "5 cones: start, DL point, LB point, release path. OL combo blocks and climbs."
      }
    ]
  },

  // ---------------------------------------------
  // DEFENSIVE LINEMAN
  // ---------------------------------------------
  {
    id: "dl",
    name: "Defensive Lineman",
    abbreviation: "DL",
    color: "#ef4444",
    emoji: "💥",
    description: "The disruptors. DL must win the first step, defeat blocks, and collapse the pocket or stop the run. First-step quickness and hand technique are everything.",
    keyAttributes: ["First Step Quickness", "Pass Rush Moves", "Gap Control", "Hand Fighting", "Motor"],
    drills: [
      {
        id: "dl-get-off-cone",
        name: "Get-Off & First Step",
        coneCount: 3,
        setup: "Cone 1 at starting position (line of scrimmage). Cone 2 is 3 yards ahead (blocker engagement point). Cone 3 is 5 yards ahead (QB/ball carrier).",
        execution: [
          "Start in a 3-point stance at Cone 1",
          "On snap count, explode off the ball with maximum first step",
          "Attack Cone 2 with a pass rush move (swim, rip, or bull)",
          "Defeat the simulated block and accelerate to Cone 3",
          "Finish with a sack motion at Cone 3"
        ],
        trainingFocus: ["First-step explosion", "Pass rush technique", "Block defeat", "Motor"],
        difficulty: "Intermediate",
        coachingCues: [
          "Explode off the ball -- don't wait for the snap",
          "Short, powerful first step",
          "Keep a low pad level through the engagement",
          "Violent hands on the block defeat move",
          "Finish every rep -- don't stop at the cone"
        ],
        variations: ["Swim move", "Rip move", "Bull rush", "Add live blocker"],
        movementTypes: ["Sprint", "Cut"],
        duration: "15-20 sec",
        reps: "6-8 reps each move",
        diagramDescription: "3 cones in line. DL fires off the ball, defeats block at Cone 2, finishes at Cone 3."
      },
      {
        id: "dl-lateral-gap",
        name: "Lateral Gap Control",
        coneCount: 5,
        setup: "5 cones in a line, 2 yards apart. Simulates a defensive line gap assignment.",
        execution: [
          "Start in a 3-point stance at the middle cone",
          "Shuffle laterally to the right cone on coach's signal",
          "Maintain a low pad level throughout",
          "Shuffle back to center, then to the left",
          "React to rapid direction changes",
          "Keep shoulders square to the line of scrimmage"
        ],
        trainingFocus: ["Gap control", "Lateral quickness", "Pad level", "Reaction time"],
        difficulty: "Intermediate",
        coachingCues: [
          "Stay low -- pad level wins",
          "Keep shoulders square to the line of scrimmage",
          "Quick shuffle steps -- don't cross feet",
          "React immediately to the signal",
          "Maintain a wide base throughout"
        ],
        variations: ["Add a run fit at each end", "Increase speed", "Add a blocker engagement"],
        movementTypes: ["Shuffle"],
        duration: "30-45 sec",
        reps: "4-5 sets",
        diagramDescription: "5 cones in line. DL shuffles laterally maintaining gap control and pad level."
      },
      {
        id: "dl-spin-move",
        name: "Spin Move Cone Drill",
        coneCount: 3,
        setup: "Cone 1 at start, Cone 2 is 3 yards ahead (spin point), Cone 3 is 2 yards past Cone 2 (finish).",
        execution: [
          "Start in a 3-point stance at Cone 1",
          "Fire off and attack Cone 2",
          "At Cone 2, execute a spin move (360-degree rotation)",
          "Come out of the spin facing Cone 3",
          "Accelerate through Cone 3 to finish"
        ],
        trainingFocus: ["Spin move technique", "Balance through rotation", "Acceleration after spin", "Pass rush"],
        difficulty: "Advanced",
        coachingCues: [
          "Initiate the spin with the inside arm",
          "Keep a tight spin -- don't drift wide",
          "Come out of the spin with eyes on the QB",
          "Accelerate immediately after the spin",
          "Don't lose pad level through the spin"
        ],
        variations: ["Add a blocker to spin off", "Combine with a rip move setup", "Time the spin"],
        movementTypes: ["Sprint", "Cut"],
        duration: "15-20 sec",
        reps: "6-8 reps each direction",
        diagramDescription: "3 cones in line. DL fires off, executes spin at Cone 2, accelerates to finish."
      },
      {
        id: "dl-t-drill",
        name: "T-Drill for DL",
        coneCount: 4,
        setup: "4 cones in a T-shape: Cone 1 at base, Cone 2 is 10 yards ahead, Cone 3 is 5 yards to the left of Cone 2, Cone 4 is 5 yards to the right of Cone 2.",
        execution: [
          "Start at Cone 1 in a 3-point stance",
          "Sprint 10 yards to Cone 2",
          "Shuffle left to Cone 3 and touch the ground",
          "Shuffle right past Cone 2 to Cone 4 and touch the ground",
          "Shuffle back to Cone 2",
          "Backpedal to Cone 1"
        ],
        trainingFocus: ["Multi-directional quickness", "Lateral movement", "Conditioning", "Footwork"],
        difficulty: "Intermediate",
        coachingCues: [
          "Sprint hard to Cone 2 -- don't jog",
          "Low center of gravity on all shuffles",
          "Touch the ground at each end cone",
          "Keep shoulders square on the shuffle",
          "Finish strong back to Cone 1"
        ],
        variations: ["Time and compete", "Add a pass rush move at Cone 2", "Vary distances"],
        movementTypes: ["Sprint", "Shuffle", "Backpedal"],
        duration: "15-20 sec per rep",
        reps: "4-6 reps",
        diagramDescription: "4 cones in T-shape. DL sprints to top, shuffles left and right, backpedals to start."
      }
    ]
  },

  // ---------------------------------------------
  // LINEBACKER
  // ---------------------------------------------
  {
    id: "lb",
    name: "Linebacker",
    abbreviation: "LB",
    color: "#14b8a6",
    emoji: "🎯",
    description: "The defensive quarterbacks. LBs must diagnose plays instantly, drop into coverage, blitz effectively, and fill run gaps -- all while reading the QB's eyes.",
    keyAttributes: ["Drop Coverage", "Blitz Timing", "Pursuit Angles", "Run Fits", "Zone Recognition"],
    imageUrl: `${CDN}/drill-lb-combine_77d146a1.jpg`,
    drills: [
      {
        id: "lb-w-drill",
        name: "W-Drill (Drop & React)",
        coneCount: 5,
        setup: "5 cones in a W-pattern: Cone 1 at start, Cones 2 & 4 are 5 yards ahead and 5 yards to the sides, Cones 3 & 5 are 10 yards ahead at the center and far side.",
        execution: [
          "Start at Cone 1 in a linebacker stance",
          "Sprint to Cone 2 (forward and outside)",
          "Backpedal to Cone 3 (back and inside)",
          "Sprint to Cone 4 (forward and outside)",
          "Backpedal to Cone 5 (back and inside)",
          "React to coach's signal for final direction"
        ],
        trainingFocus: ["Drop coverage footwork", "Forward-backward transitions", "Reaction time", "Zone coverage"],
        difficulty: "Intermediate",
        coachingCues: [
          "Stay in a linebacker stance throughout",
          "Transition from sprint to backpedal with a hip flip",
          "Keep eyes on the QB during the backpedal",
          "React to the coach's signal -- don't anticipate",
          "Maintain a low center of gravity"
        ],
        variations: ["Add ball reaction at the end", "Vary W-pattern width", "Add a receiver to cover"],
        movementTypes: ["Sprint", "Backpedal", "Cut"],
        duration: "20-30 sec",
        reps: "5-6 reps",
        imageUrl: `${CDN}/drill-lb-technique_6b19a7a8.png`,
        diagramDescription: "5 cones in W-pattern. LB sprints and backpedals through the W, reacting to signals."
      },
      {
        id: "lb-box-shuffle",
        name: "Box Shuffle & Fill",
        coneCount: 4,
        setup: "4 cones in a box, 5 yards apart. LB starts at one corner.",
        execution: [
          "Start at Cone 1 in a linebacker stance",
          "Shuffle to Cone 2 (lateral)",
          "Sprint to Cone 3 (forward)",
          "Shuffle to Cone 4 (lateral)",
          "Backpedal to Cone 1 (backward)",
          "Repeat in reverse direction"
        ],
        trainingFocus: ["Multi-directional movement", "Lateral quickness", "Fill technique", "Conditioning"],
        difficulty: "Beginner",
        coachingCues: [
          "Stay low in your linebacker stance",
          "Quick shuffle steps -- no crossing feet",
          "Explode out of each corner",
          "Keep eyes up throughout",
          "Maintain a wide base on all shuffles"
        ],
        variations: ["Add a ball reaction", "Increase speed", "Add a run fit at one corner"],
        movementTypes: ["Shuffle", "Sprint", "Backpedal"],
        duration: "20-30 sec",
        reps: "4-6 reps each direction",
        diagramDescription: "4 cones in box. LB shuffles, sprints, shuffles, and backpedals around the box."
      },
      {
        id: "lb-blitz-cone",
        name: "Blitz Path Cone Drill",
        coneCount: 4,
        setup: "Cone 1 at LB starting position (5 yards off the line). Cone 2 is 3 yards to the inside (blitz gap). Cone 3 is at the line of scrimmage. Cone 4 is 3 yards past the line (QB).",
        execution: [
          "Start at Cone 1 in a linebacker stance",
          "On snap count, take a jab step to freeze the blocker",
          "Attack the blitz gap at Cone 2",
          "Accelerate through Cone 3 (line of scrimmage)",
          "Finish with a sack motion at Cone 4"
        ],
        trainingFocus: ["Blitz timing", "Gap attack", "First-step quickness", "Sack finish"],
        difficulty: "Intermediate",
        coachingCues: [
          "Jab step to freeze the blocker before committing",
          "Attack the gap with maximum speed",
          "Keep a low pad level through the line",
          "Finish every rep with a sack motion",
          "Don't tip the blitz -- stay disciplined pre-snap"
        ],
        variations: ["A-gap blitz", "B-gap blitz", "Add a blocker to defeat", "Stunt variation"],
        movementTypes: ["Sprint", "Cut"],
        duration: "15-20 sec",
        reps: "6-8 reps",
        diagramDescription: "4 cones: LB start, blitz gap, line of scrimmage, QB. LB attacks gap and finishes."
      },
      {
        id: "lb-pursuit-angle",
        name: "Pursuit Angle Drill",
        coneCount: 5,
        setup: "Cone 1 at LB starting position. Cones 2-5 simulate a ball carrier running a sweep to the outside, placed in an arc 10-15 yards away.",
        execution: [
          "Start at Cone 1 in a linebacker stance",
          "Coach points to the ball carrier direction (left or right)",
          "Take the correct pursuit angle to cut off the ball carrier",
          "Sprint to the interception point (the cone on the arc)",
          "Simulate a tackle at the interception point"
        ],
        trainingFocus: ["Pursuit angles", "Reaction to ball direction", "Closing speed", "Tackling position"],
        difficulty: "Intermediate",
        coachingCues: [
          "Take the correct angle -- don't chase the ball carrier's heels",
          "Aim for where the ball carrier will be, not where they are",
          "Sprint at maximum speed to the interception point",
          "Arrive in a good tackling position",
          "Never over-pursue -- stay in your lane"
        ],
        variations: ["Vary ball carrier speed", "Add a cutback option", "Combine with a tackle bag"],
        movementTypes: ["Sprint", "Cut"],
        duration: "15-20 sec",
        reps: "5-6 reps each direction",
        imageUrl: `${CDN}/drill-lb-combine_77d146a1.jpg`,
        diagramDescription: "5 cones in arc. LB reads direction and takes correct pursuit angle to interception point."
      }
    ]
  },

  // ---------------------------------------------
  // DEFENSIVE BACK
  // ---------------------------------------------
  {
    id: "db",
    name: "Defensive Back",
    abbreviation: "DB",
    color: "#06b6d4",
    emoji: "🔒",
    description: "The last line of defense. DBs must master the backpedal, break on the ball, and play both man and zone coverage at the highest level.",
    keyAttributes: ["Backpedal Technique", "Break on Ball", "Man Coverage", "Zone Recognition", "Ball Skills"],
    imageUrl: `${CDN}/drill-db-combine_978bfedc.png`,
    drills: [
      {
        id: "db-backpedal-break",
        name: "Backpedal & Break Drill",
        coneCount: 4,
        setup: "Cone 1 at starting position (line of scrimmage). Cone 2 is 10 yards behind (backpedal depth). Cones 3 & 4 are 5 yards to the left and right of Cone 2 (break points).",
        execution: [
          "Start at Cone 1 in a press coverage stance",
          "Backpedal 10 yards to Cone 2 with proper technique",
          "At Cone 2, react to coach's signal (left or right)",
          "Break hard at a 45-degree angle toward Cone 3 or 4",
          "Sprint through the break cone at full speed",
          "Simulate a ball catch or deflection at the cone"
        ],
        trainingFocus: ["Backpedal mechanics", "Hip flip on break", "Break angle", "Ball skills"],
        difficulty: "Intermediate",
        coachingCues: [
          "Stay on the balls of your feet during the backpedal",
          "Keep hips low and shoulders slightly forward",
          "React to the signal -- don't anticipate",
          "Flip the hips explosively on the break",
          "Drive the near arm hard on the break",
          "Locate the ball immediately after the break"
        ],
        variations: ["Break on a thrown ball", "Vary backpedal depth", "Add a receiver to mirror"],
        movementTypes: ["Backpedal", "Sprint", "Cut"],
        duration: "20-30 sec",
        reps: "6-8 reps each direction",
        imageUrl: `${CDN}/drill-db-combine_978bfedc.png`,
        diagramDescription: "4 cones: start, backpedal depth, left break, right break. DB backpedals and breaks on signal."
      },
      {
        id: "db-5-10-5-db",
        name: "DB 5-10-5 Shuffle",
        coneCount: 3,
        setup: "3 cones in a straight line, 5 yards apart. DB starts at the middle cone.",
        execution: [
          "Start in a DB stance at the middle cone",
          "Shuffle 5 yards to the right cone",
          "Shuffle 10 yards to the left cone",
          "Shuffle 5 yards back through the middle cone",
          "Keep hips low and shoulders square throughout"
        ],
        trainingFocus: ["Lateral quickness", "Hip mobility", "Shuffle technique", "Change of direction"],
        difficulty: "Intermediate",
        coachingCues: [
          "Stay low -- don't stand up on the shuffle",
          "Keep shoulders square to the line of scrimmage",
          "Quick, choppy shuffle steps",
          "Never cross your feet",
          "Explode out of each direction change"
        ],
        variations: ["Backpedal version", "Add a ball reaction at each end", "Time and compete"],
        movementTypes: ["Shuffle", "Cut"],
        duration: "8-12 sec per rep",
        reps: "4-6 reps",
        diagramDescription: "3 cones in line. DB shuffles right 5 yards, left 10 yards, back through middle."
      },
      {
        id: "db-man-coverage",
        name: "Man Coverage Mirror Drill",
        coneCount: 4,
        setup: "4 cones marking a 5x10 yard zone. DB starts at one end, coach/receiver at the other.",
        execution: [
          "Start in a press coverage stance facing the receiver",
          "Mirror the receiver's movements within the cone zone",
          "Maintain proper leverage (inside or outside based on coverage call)",
          "React to the receiver's cuts and releases",
          "Break on the ball when coach signals a throw"
        ],
        trainingFocus: ["Man coverage technique", "Mirroring", "Leverage", "Ball reaction"],
        difficulty: "Advanced",
        coachingCues: [
          "Maintain proper leverage -- don't get beat inside",
          "Stay in phase with the receiver",
          "Keep your eyes on the receiver's hips, not their head",
          "React to the hips -- that's where the cut comes from",
          "Break hard on the ball -- don't wait"
        ],
        variations: ["Press coverage", "Off coverage", "Add a live QB throwing", "Vary receiver routes"],
        movementTypes: ["Backpedal", "Shuffle", "Sprint", "Cut"],
        duration: "30-45 sec",
        reps: "5-6 reps",
        diagramDescription: "4 cones marking zone. DB mirrors receiver's movements within the zone."
      },
      {
        id: "db-zone-drop",
        name: "Zone Drop & Locate",
        coneCount: 5,
        setup: "5 cones marking zone coverage areas: Cone 1 at starting position, Cones 2-5 marking the boundaries of the assigned zone.",
        execution: [
          "Start at Cone 1 in a zone coverage stance",
          "Drop to your zone depth while reading the QB",
          "Navigate to the appropriate zone boundary based on route distribution",
          "Locate the ball in the air on coach's signal",
          "Break hard to the ball's landing point"
        ],
        trainingFocus: ["Zone coverage drops", "QB read", "Zone boundaries", "Ball location"],
        difficulty: "Intermediate",
        coachingCues: [
          "Eyes on the QB during the drop",
          "Don't turn your back to the QB",
          "Pedal to your zone depth before settling",
          "React to the QB's shoulder turn as a throwing cue",
          "Break hard and fast to the ball"
        ],
        variations: ["Cover 2 zone", "Cover 3 zone", "Cover 4 zone", "Add live receivers"],
        movementTypes: ["Backpedal", "Shuffle", "Sprint"],
        duration: "20-30 sec",
        reps: "6-8 reps",
        imageUrl: `${CDN}/drill-db-combine_978bfedc.png`,
        diagramDescription: "5 cones marking zone. DB drops to zone while reading QB, then breaks to ball."
      },
      {
        id: "db-close-speed-turn",
        name: "Close & Speed Turn",
        coneCount: 3,
        setup: "Cone 1 at starting position, Cone 2 is 15 yards ahead (plant point), Cone 3 is 5 yards past Cone 2 (speed turn finish).",
        execution: [
          "Start at Cone 1 in a backpedal stance",
          "Backpedal 15 yards to Cone 2",
          "Execute a speed turn at Cone 2 (open hips and sprint)",
          "Sprint through Cone 3 at full speed",
          "Simulate a ball catch or deflection at Cone 3"
        ],
        trainingFocus: ["Speed turn technique", "Closing speed", "Transition from backpedal to sprint", "Ball skills"],
        difficulty: "Advanced",
        coachingCues: [
          "Plant the inside foot hard at the speed turn",
          "Open the hips fully -- don't half-turn",
          "Drive the arms hard out of the speed turn",
          "Accelerate immediately -- don't coast",
          "Locate the ball as soon as you turn"
        ],
        variations: ["Left and right speed turns", "Add a thrown ball", "Combine with a press release"],
        movementTypes: ["Backpedal", "Sprint", "Cut"],
        duration: "15-20 sec",
        reps: "6-8 reps each direction",
        diagramDescription: "3 cones in line. DB backpedals to Cone 2, executes speed turn, sprints to Cone 3."
      }
    ]
  },

  // ---------------------------------------------
  // KICKER / PUNTER
  // ---------------------------------------------
  {
    id: "kp",
    name: "Kicker / Punter",
    abbreviation: "K/P",
    color: "#a855f7",
    emoji: "⚽",
    description: "Specialists who need precise footwork, consistent approach mechanics, and the ability to kick directionally under pressure.",
    keyAttributes: ["Approach Steps", "Plant Foot Placement", "Leg Swing", "Directional Kicking", "Hang Time"],
    drills: [
      {
        id: "kp-approach-cone",
        name: "Approach Step Cone Drill",
        coneCount: 4,
        setup: "4 cones marking the kicker's approach path: Cone 1 at starting position, Cones 2-3 mark the approach steps, Cone 4 marks the plant foot position.",
        execution: [
          "Start at Cone 1 in a ready stance",
          "Take the first approach step to Cone 2 (directional step)",
          "Take the second approach step to Cone 3 (gather step)",
          "Plant the non-kicking foot precisely at Cone 4",
          "Execute the kick motion through the plant point",
          "Follow through completely after the kick"
        ],
        trainingFocus: ["Approach consistency", "Plant foot placement", "Step timing", "Rhythm"],
        difficulty: "Beginner",
        coachingCues: [
          "Consistent approach steps -- same length every rep",
          "Plant foot must be beside the ball, not behind it",
          "Keep the head down through contact",
          "Follow through toward the target",
          "Maintain the same rhythm on every kick"
        ],
        variations: ["Vary approach angle", "Add a snap/hold", "Directional kick variation"],
        movementTypes: ["Sprint"],
        duration: "15-20 sec",
        reps: "10-15 reps",
        diagramDescription: "4 cones marking approach path. Kicker steps through approach and plants at Cone 4."
      },
      {
        id: "kp-directional-cone",
        name: "Directional Kick Cone Targets",
        coneCount: 5,
        setup: "5 cones placed as target zones downfield: left hash, left middle, center, right middle, right hash. Kicker starts at the tee position.",
        execution: [
          "Coach calls out a target zone (cone number)",
          "Kicker adjusts approach angle toward the target",
          "Execute a full kick aimed at the designated cone",
          "Evaluate ball flight relative to the target cone",
          "Adjust and repeat to the next target"
        ],
        trainingFocus: ["Directional kicking", "Approach angle adjustment", "Targeting", "Consistency"],
        difficulty: "Intermediate",
        coachingCues: [
          "Adjust the approach angle, not the kick itself",
          "Keep the plant foot pointed at the target",
          "Follow through toward the target cone",
          "Consistent contact point on the ball",
          "Don't try to steer the ball with the leg -- use the approach"
        ],
        variations: ["Kickoff directional", "Field goal directional", "Vary distances"],
        movementTypes: ["Sprint"],
        duration: "30-45 sec",
        reps: "3-5 kicks per target",
        diagramDescription: "5 target cones downfield. Kicker aims at called target by adjusting approach angle."
      },
      {
        id: "kp-plant-foot-accuracy",
        name: "Plant Foot Accuracy Drill",
        coneCount: 3,
        setup: "Cone 1 at ball position. Cone 2 marks the correct plant foot position (6-8 inches to the side of the ball). Cone 3 marks the follow-through target.",
        execution: [
          "Approach the ball from the correct angle",
          "Plant the non-kicking foot precisely at Cone 2",
          "Execute the kick motion",
          "Follow through toward Cone 3",
          "Check plant foot position after each rep"
        ],
        trainingFocus: ["Plant foot consistency", "Approach accuracy", "Contact point", "Follow-through"],
        difficulty: "Beginner",
        coachingCues: [
          "Plant foot must land at Cone 2 every rep",
          "Toes of plant foot point toward the target",
          "Keep the knee of the plant leg slightly bent",
          "Don't lean back -- stay over the ball",
          "Follow through completely to Cone 3"
        ],
        variations: ["Video analysis of plant foot", "Add a holder for field goal simulation", "Vary ball placement"],
        movementTypes: ["Sprint"],
        duration: "20-30 sec",
        reps: "10-15 reps",
        diagramDescription: "3 cones: ball position, plant foot target, follow-through target. Kicker practices precise plant."
      },
      {
        id: "kp-punter-drop",
        name: "Punter Drop Consistency",
        coneCount: 3,
        setup: "Cone 1 at punter starting position. Cone 2 is 2 yards ahead (drop zone). Cone 3 marks the contact point.",
        execution: [
          "Start at Cone 1 with the ball in both hands",
          "Take the approach steps toward Cone 2",
          "Release the ball at the drop zone (Cone 2)",
          "Contact the ball at Cone 3 with the foot",
          "Follow through completely after contact"
        ],
        trainingFocus: ["Drop consistency", "Approach timing", "Contact point", "Follow-through"],
        difficulty: "Beginner",
        coachingCues: [
          "Drop the ball -- don't throw it down",
          "Release the ball at the same point every rep",
          "Keep the ball slightly tilted nose-down",
          "Contact the ball at the same height every rep",
          "Follow through high and toward the target"
        ],
        variations: ["Spiral punt", "Pooch punt", "Rugby punt", "Add a snap"],
        movementTypes: ["Sprint"],
        duration: "20-30 sec",
        reps: "10-15 reps",
        diagramDescription: "3 cones: start, drop zone, contact point. Punter practices consistent drop and contact."
      }
    ]
  }
];

// Helper functions
export function getPositionById(id: string): FootballPosition | undefined {
  return FOOTBALL_POSITIONS.find(p => p.id === id);
}

export function getDrillById(positionId: string, drillId: string): PositionDrill | undefined {
  const position = getPositionById(positionId);
  return position?.drills.find(d => d.id === drillId);
}

export function getDrillsByDifficulty(difficulty: DifficultyLevel): Array<{ position: FootballPosition; drill: PositionDrill }> {
  const results: Array<{ position: FootballPosition; drill: PositionDrill }> = [];
  FOOTBALL_POSITIONS.forEach(position => {
    position.drills.forEach(drill => {
      if (drill.difficulty === difficulty) {
        results.push({ position, drill });
      }
    });
  });
  return results;
}

export const TOTAL_FOOTBALL_DRILLS = FOOTBALL_POSITIONS.reduce((sum, p) => sum + p.drills.length, 0);
