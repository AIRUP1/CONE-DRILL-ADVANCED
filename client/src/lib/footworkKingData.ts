// ============================================================
// Footwork King -- Rischad Whitfield Integration
// Source: YouTube @Footwork_King (10.9K subscribers)
// "Movement Efficiency and Technique is 🔑"
// ============================================================

export interface FKVideo {
  id: string;
  title: string;
  url: string;
  youtubeId: string;
  position: FKPosition;
  duration?: string;
  views?: string;
  description: string;
  focalPoints: string[];
  tags: string[];
}

export interface FKDrill {
  id: string;
  name: string;
  position: FKPosition;
  movementFocus: string;
  description: string;
  keyPrinciples: string[];
  videos: FKVideo[];
}

export type FKPosition =
  | "All Positions"
  | "Running Back"
  | "Wide Receiver"
  | "Cornerback"
  | "Linebacker"
  | "Quarterback"
  | "Tight End"
  | "Defensive Back"
  | "NFL Stars";

export const FK_COACH = {
  name: "Rischad Whitfield",
  title: "The Footwork King",
  handle: "@Footwork_King",
  channelUrl: "https://www.youtube.com/@Footwork_King",
  subscribers: "10.9K",
  tagline: "Movement Efficiency and Technique is 🔑",
  bio: "Rischad Whitfield, known as 'The Footwork King,' is a movement specialist who trains NFL players and elite athletes. His approach focuses on position-specific footwork mechanics, movement efficiency, and progressive drill series that build from fundamentals to elite-level performance. Featured on NFL.com as a trainer of NFL stars.",
  nflFeature: "https://www.nfl.com/videos/gaining-greatness-nfl-stars-train-with-the-footwork-king",
  philosophy: [
    "Movement Efficiency over raw athleticism",
    "Position-specific footwork progressions",
    "Technique before speed -- master the movement first",
    "Visual cues reinforce key concepts",
    "Feet + Function is the foundation of football performance",
  ],
};

export const FK_VIDEOS: FKVideo[] = [
  // -- NFL STARS ----------------------------------------------
  {
    id: "fk-nfl-elite-training",
    title: "How NFL Players Train to Become ELITE: Meet the Footwork King",
    url: "https://www.youtube.com/watch?v=t4l4kSdb_dY",
    youtubeId: "t4l4kSdb_dY",
    position: "NFL Stars",
    duration: "5:12",
    views: "2.8M",
    description:
      "NFL.com feature on Rischad Whitfield -- how NFL stars train with the Footwork King to improve movement efficiency, footwork mechanics, and on-field production.",
    focalPoints: [
      "Movement efficiency over raw speed",
      "Position-specific footwork progressions",
      "Why technique separates good from elite",
    ],
    tags: ["NFL", "elite", "movement", "featured", "nfl.com"],
  },
  {
    id: "fk-nfl-playlist",
    title: "NFL Footwork King -- Full Playlist",
    url: "https://www.youtube.com/playlist?list=PLR3csRcE_Ai8X8Z9x06jfQjUUxcvCosQL",
    youtubeId: "PLR3csRcE_Ai8X8Z9x06jfQjUUxcvCosQL",
    position: "NFL Stars",
    description: "Complete NFL Footwork King playlist -- all NFL player training sessions with Rischad Whitfield.",
    focalPoints: ["NFL player training", "Position-specific sessions", "Movement efficiency"],
    tags: ["NFL", "playlist", "all-positions"],
  },
  {
    id: "fk-three-golden-rules",
    title: "The Footwork King Has Three Golden Rules",
    url: "https://www.youtube.com/watch?v=8Qp4ey1xzPc",
    youtubeId: "8Qp4ey1xzPc",
    position: "All Positions",
    description:
      "Rischad Whitfield breaks down his three golden rules of footwork -- the core principles behind every drill in his system.",
    focalPoints: [
      "Three golden rules of footwork",
      "Foundation principles for all positions",
      "No cutting corners",
    ],
    tags: ["fundamentals", "philosophy", "all-positions", "golden-rules"],
  },

  // -- RUNNING BACK -------------------------------------------
  {
    id: "fk-rb-movement-efficiency",
    title: "Footwork King | Running Back Drills | Movement Efficiency and Technique",
    url: "https://www.youtube.com/watch?v=Ok3v_Ub9aaw",
    youtubeId: "Ok3v_Ub9aaw",
    position: "Running Back",
    views: "9.9K",
    description:
      "Comprehensive RB drill session covering inside running mechanics, vision, cut ability, and movement efficiency. Focal points: Can they pick and slide? Do they have the vision to be quick to hole? Do they show the ability to cut?",
    focalPoints: [
      "Inside runner: pick and slide technique",
      "Vision -- quick to the hole",
      "Cut ability and change of direction",
      "Movement efficiency for RBs",
    ],
    tags: ["RB", "running-back", "vision", "cut", "movement-efficiency"],
  },
  {
    id: "fk-rb-footwork-mechanics",
    title: "Running Back Footwork Mechanics -- Technique, Fundamentals & Agility",
    url: "https://www.youtube.com/watch?v=tvnf6APGJPg",
    youtubeId: "tvnf6APGJPg",
    position: "Running Back",
    views: "12K",
    description:
      "Running back footwork mechanics drill series -- technique, fundamentals, and agility. Full progression from stance through cut moves.",
    focalPoints: [
      "RB stance and start mechanics",
      "Footwork fundamentals",
      "Agility drill progressions",
    ],
    tags: ["RB", "footwork", "mechanics", "agility", "fundamentals"],
  },
  {
    id: "fk-rb-footwork-mechanics-2",
    title: "Running Back Footwork Mechanics -- Full Session",
    url: "https://www.youtube.com/watch?v=qZXXVPDuSwY",
    youtubeId: "qZXXVPDuSwY",
    position: "Running Back",
    views: "7K",
    description:
      "Extended running back footwork mechanics session with detailed technique breakdown and agility drill progressions.",
    focalPoints: [
      "Extended footwork drill session",
      "Technique refinement",
      "Agility progressions",
    ],
    tags: ["RB", "footwork", "mechanics", "extended-session"],
  },
  {
    id: "fk-rb-titans",
    title: "Footwork King Training Tennessee Titans Running Back",
    url: "https://www.youtube.com/watch?v=JkmY1bH166s",
    youtubeId: "JkmY1bH166s",
    position: "Running Back",
    description:
      "Footwork King trains a Tennessee Titans running back -- NFL-level RB footwork session with position-specific movement drills.",
    focalPoints: [
      "NFL-level RB training",
      "Tennessee Titans session",
      "Position-specific movement",
    ],
    tags: ["RB", "NFL", "Titans", "professional"],
  },
  {
    id: "fk-rb-avoid-tackles",
    title: "Running Backs -- Make Tacklers Miss and Eliminate Head-On Collisions",
    url: "https://www.youtube.com/watch?v=bjqBi6qUysc",
    youtubeId: "bjqBi6qUysc",
    position: "Running Back",
    description:
      "4-cone drill series for running backs focused on breaking ankles, avoiding tackles, and eliminating head-on collisions. Stay healthy while being explosive.",
    focalPoints: [
      "4-cone drill for RBs",
      "Avoiding head-on collisions",
      "Breaking tackles with footwork",
      "Stay healthy through movement efficiency",
    ],
    tags: ["RB", "cone-drill", "tackle-avoidance", "4-cone"],
  },

  // -- WIDE RECEIVER ------------------------------------------
  {
    id: "fk-wr-elite",
    title: "Wide Receivers That Command Attention -- The Elite WR",
    url: "https://www.youtube.com/watch?v=GTv0uwtjpVI",
    youtubeId: "GTv0uwtjpVI",
    position: "Wide Receiver",
    views: "2K",
    description:
      "Footwork King breaks down what separates elite wide receivers -- the WRs that command attention from defenses every down. Drills most WRs can't do.",
    focalPoints: [
      "Elite WR movement characteristics",
      "Drills most WRs can't do",
      "What commands defensive attention",
    ],
    tags: ["WR", "elite", "route-running", "separation"],
  },
  {
    id: "fk-wr-footwork-mechanics",
    title: "Footwork Mechanics Through Movement Sequence",
    url: "https://www.youtube.com/watch?v=YpkXzSK_vtU",
    youtubeId: "YpkXzSK_vtU",
    position: "Wide Receiver",
    description:
      "Moving well on the field is about more than just the footwork itself -- it's about the mechanics behind the movement. Full sequence breakdown.",
    focalPoints: [
      "Mechanics behind the footwork",
      "Movement sequence breakdown",
      "Footwork efficiency principles",
    ],
    tags: ["WR", "mechanics", "movement-sequence", "footwork"],
  },
  {
    id: "fk-wr-handwork",
    title: "Quick and Effective Handwork -- Strike Point Accuracy for WRs and CBs",
    url: "https://www.youtube.com/watch?v=fX796nuG18Y",
    youtubeId: "fX796nuG18Y",
    position: "Wide Receiver",
    views: "3.6K",
    description:
      "Hand speed, strike point accuracy, and effective handwork for wide receivers and cornerbacks. Covers release techniques and hand fighting fundamentals.",
    focalPoints: [
      "Hand speed development",
      "Strike point accuracy",
      "Handwork for WR releases",
      "Hand fighting fundamentals",
    ],
    tags: ["WR", "CB", "handwork", "release", "hand-speed"],
  },

  // -- CORNERBACK / DEFENSIVE BACK ----------------------------
  {
    id: "fk-cb-joe-haden",
    title: "Footwork King Training Joe Haden | Cornerback | Pittsburgh Steelers",
    url: "https://www.youtube.com/watch?v=SOZsTNxhYrk",
    youtubeId: "SOZsTNxhYrk",
    position: "Cornerback",
    description:
      "Joe Haden (Pittsburgh Steelers CB) working with Rischad Whitfield on defensive back footwork, movement efficiency, and technique.",
    focalPoints: [
      "NFL CB footwork session",
      "Joe Haden movement efficiency",
      "DB technique with Footwork King",
    ],
    tags: ["CB", "DB", "NFL", "Joe-Haden", "Steelers"],
  },
  {
    id: "fk-cb-press-types",
    title: "Focal Point: 3 Types of CB/Defenders -- Press, Quick-Jam, Soft-Press",
    url: "https://www.youtube.com/watch?v=h8NtbHKBdQk",
    youtubeId: "h8NtbHKBdQk",
    position: "Cornerback",
    views: "2.6K",
    description:
      "Footwork King breaks down the three types of cornerback/defender coverage techniques: Press, Quick-Jam, and Soft-Press -- with footwork mechanics for each.",
    focalPoints: [
      "Press coverage footwork",
      "Quick-jam technique",
      "Soft-press mechanics",
      "Three coverage types breakdown",
    ],
    tags: ["CB", "press", "quick-jam", "soft-press", "coverage"],
  },
  {
    id: "fk-cb-movements",
    title: "Cornerbacks -- Movements and Techniques Needed to Excel at the Position",
    url: "https://www.youtube.com/watch?v=fX796nuG18Y",
    youtubeId: "fX796nuG18Y",
    position: "Cornerback",
    views: "2.6K",
    description:
      "Complete cornerback movement and technique breakdown -- all the movements and techniques needed to be proficient and excel at the CB position.",
    focalPoints: [
      "CB movement requirements",
      "Technique proficiency",
      "Position excellence standards",
    ],
    tags: ["CB", "movements", "techniques", "position-excellence"],
  },

  // -- LINEBACKER ---------------------------------------------
  {
    id: "fk-lb-pass-coverage",
    title: "Footwork King | Linebacker Drills -- Movement Efficiency in Pass Coverage",
    url: "https://www.youtube.com/watch?v=h8NtbHKBdQk",
    youtubeId: "h8NtbHKBdQk",
    position: "Linebacker",
    description:
      "Linebacker drill series focused on movement efficiency and technique in pass coverage -- footwork mechanics for LBs dropping into coverage.",
    focalPoints: [
      "LB pass coverage footwork",
      "Movement efficiency for linebackers",
      "Drop technique mechanics",
    ],
    tags: ["LB", "pass-coverage", "movement-efficiency", "drops"],
  },
  {
    id: "fk-lb-denzel-perryman",
    title: "LB Drills with Denzel Perryman -- Reaction, Footwork & Technique",
    url: "https://www.youtube.com/watch?v=W9KF71SHGv0",
    youtubeId: "W9KF71SHGv0",
    position: "Linebacker",
    description:
      "Denzel Perryman (NFL LB) demonstrates linebacker drills to improve footwork, reaction, and technique in this Nike 11-Online Virtual session.",
    focalPoints: [
      "NFL LB reaction drills",
      "Footwork for linebackers",
      "Technique in coverage and run defense",
    ],
    tags: ["LB", "NFL", "Denzel-Perryman", "reaction", "Nike"],
  },

  // -- QUARTERBACK --------------------------------------------
  {
    id: "fk-qb-footwork",
    title: "The Best Quarterback Footwork Drills",
    url: "https://www.youtube.com/watch?v=JK4TYT10eRA",
    youtubeId: "JK4TYT10eRA",
    position: "Quarterback",
    description:
      "Footwork King breaks down the best QB footwork drills -- drop mechanics, pocket movement, and throwing platform footwork.",
    focalPoints: [
      "QB drop mechanics",
      "Pocket movement footwork",
      "Throwing platform technique",
    ],
    tags: ["QB", "footwork", "drops", "pocket-movement"],
  },

  // -- ALL POSITIONS ------------------------------------------
  {
    id: "fk-cod-hecostix",
    title: "Footwork King HECOstix COD Drills",
    url: "https://www.youtube.com/watch?v=X2bWHZgd7gs",
    youtubeId: "X2bWHZgd7gs",
    position: "All Positions",
    description:
      "Footwork King takes us through fast-paced hand-eye coordination drills mixed with Change of Direction (COD) using HECOstix. Reaction + footwork combined.",
    focalPoints: [
      "Hand-eye coordination + COD",
      "HECOstix reaction training",
      "Fast-paced footwork circuits",
    ],
    tags: ["COD", "reaction", "HECOstix", "all-positions", "hand-eye"],
  },
  {
    id: "fk-feet-function",
    title: "Feet + Function -- Visual Cues That Reinforce Key Concepts",
    url: "https://www.youtube.com/watch?v=YpkXzSK_vtU",
    youtubeId: "YpkXzSK_vtU",
    position: "All Positions",
    views: "2.1K",
    description:
      "Feet + Function is the key. Footwork King demonstrates visual cues that reinforce key concepts for all positions -- the foundation of movement efficiency.",
    focalPoints: [
      "Feet + Function principle",
      "Visual cue reinforcement",
      "Foundation of movement efficiency",
    ],
    tags: ["all-positions", "fundamentals", "visual-cues", "feet-function"],
  },
  {
    id: "fk-moving-coordination",
    title: "Moving & Coordination",
    url: "https://www.youtube.com/watch?v=52KXXVPDuSwY",
    youtubeId: "52KXXVPDuSwY",
    position: "All Positions",
    views: "9.5K",
    description:
      "Movement and coordination drill series -- developing the coordination foundation that underlies all position-specific footwork.",
    focalPoints: [
      "Movement coordination foundation",
      "Multi-directional coordination",
      "Footwork rhythm development",
    ],
    tags: ["all-positions", "coordination", "movement", "foundation"],
  },
];

export const FK_POSITIONS: FKPosition[] = [
  "All Positions",
  "Running Back",
  "Wide Receiver",
  "Cornerback",
  "Linebacker",
  "Quarterback",
  "Tight End",
  "Defensive Back",
  "NFL Stars",
];

export const FK_POSITION_ICONS: Record<FKPosition, string> = {
  "All Positions": "⚡",
  "Running Back": "🏃",
  "Wide Receiver": "📡",
  "Cornerback": "🛡️",
  "Linebacker": "💪",
  "Quarterback": "🎯",
  "Tight End": "🔀",
  "Defensive Back": "🔒",
  "NFL Stars": "⭐",
};

export const FK_POSITION_COLORS: Record<FKPosition, string> = {
  "All Positions": "#22c55e",
  "Running Back": "#f59e0b",
  "Wide Receiver": "#3b82f6",
  "Cornerback": "#8b5cf6",
  "Linebacker": "#ef4444",
  "Quarterback": "#06b6d4",
  "Tight End": "#f97316",
  "Defensive Back": "#a855f7",
  "NFL Stars": "#eab308",
};
