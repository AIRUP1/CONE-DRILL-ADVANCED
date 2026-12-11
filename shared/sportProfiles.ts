/**
 * Sport profiles for match analytics (single fixed camera → players, ball, shots, rallies).
 *
 * Extracted from the padel pipeline described in "Padel Match Analytics Using YOLO
 * Segmentation, Pose Estimation, Court Homography & 3D Ball Tracking" (Q. A. Arshad,
 * LinkedIn, 2026-12-07) and generalised so each sport only has to fill in this table.
 * The article gives the stages, not code or numbers; everything below beyond the six
 * stages is OUR adaptation.
 *
 * Court/field sizes are standard rule dimensions (playing surface, metres). Verify against
 * the actual venue before using for speed/distance — a wrong size scales every metric.
 */
export type SportCategory = "racket" | "net" | "invasion" | "athletics";

export type SportProfile = {
  id: string;
  label: string;
  category: SportCategory;
  /** playing surface used for the homography target plane (metres) */
  surface: { lengthM: number; widthM: number; note?: string };
  players: { total: number; teams: number; sideSwitch: boolean };
  /** is there a small fast ball/puck the pipeline must track? */
  ball: { present: boolean; description: string };
  /** known surface points that define the homography (image ↔ court plane). Need ≥4, none collinear. */
  landmarks: string[];
  /** events the event detector should output */
  events: string[];
  /** shot / action taxonomy for the classifier (empty if not applicable) */
  actions: string[];
  /** how rallies / possessions / plays are segmented */
  segmentation: string;
  /** sport-specific failure modes from the source article and our analysis */
  hardProblems: string[];
  camera: string;
  minFps: number;
};

export const SPORT_PROFILES: SportProfile[] = [
  {
    id: "padel",
    label: "Padel",
    category: "racket",
    surface: { lengthM: 20, widthM: 10, note: "walled court; walls and glass are in play" },
    players: { total: 4, teams: 2, sideSwitch: true },
    ball: { present: true, description: "small yellow-green ball, blurs near players' feet" },
    landmarks: ["4 court corners", "net posts", "service-line / centre-line intersections"],
    events: ["hit", "bounce", "wall bounce", "serve", "point end"],
    actions: ["serve", "forehand", "backhand", "volley", "overhead", "smash"],
    segmentation: "ball activity + scene cuts (highlight videos cut between points)",
    hardProblems: ["glass reflections and neighbouring courts create false players", "players swap sides", "ball hidden by blur/players", "wall bounces break simple ball physics"],
    camera: "fixed, elevated behind one baseline",
    minFps: 50,
  },
  {
    id: "tennis",
    label: "Tennis",
    category: "racket",
    surface: { lengthM: 23.77, widthM: 10.97, note: "doubles width; singles 8.23 m" },
    players: { total: 2, teams: 2, sideSwitch: true },
    ball: { present: true, description: "small, very fast; often >100 mph on serve" },
    landmarks: ["4 outer corners", "service-line / centre-line T junctions", "net posts"],
    events: ["hit", "bounce", "serve", "fault", "point end"],
    actions: ["serve", "forehand", "backhand", "volley", "overhead", "slice"],
    segmentation: "ball activity + serve detection + scene cuts",
    hardProblems: ["very fast ball needs high fps", "far-side player is small", "singles vs doubles lines"],
    camera: "fixed, elevated behind baseline",
    minFps: 60,
  },
  {
    id: "pickleball",
    label: "Pickleball",
    category: "racket",
    surface: { lengthM: 13.41, widthM: 6.1 },
    players: { total: 4, teams: 2, sideSwitch: true },
    ball: { present: true, description: "perforated plastic ball, slow but small" },
    landmarks: ["4 court corners", "non-volley-zone line corners", "net posts"],
    events: ["hit", "bounce", "serve", "kitchen fault", "point end"],
    actions: ["serve", "drive", "dink", "volley", "lob", "smash"],
    segmentation: "ball activity",
    hardProblems: ["non-volley-zone ('kitchen') rule needs foot position", "short rallies of dinks"],
    camera: "fixed, elevated",
    minFps: 50,
  },
  {
    id: "badminton",
    label: "Badminton",
    category: "racket",
    surface: { lengthM: 13.4, widthM: 6.1, note: "doubles width; singles 5.18 m" },
    players: { total: 4, teams: 2, sideSwitch: true },
    ball: { present: true, description: "shuttlecock; extreme speed change, drag-dominated flight" },
    landmarks: ["4 outer corners", "short-service-line intersections", "net posts"],
    events: ["hit", "landing", "serve", "point end"],
    actions: ["serve", "clear", "drop", "smash", "drive", "net shot", "lift"],
    segmentation: "shuttle activity",
    hardProblems: ["shuttle drag breaks constant-gravity parabola", "white shuttle on bright background"],
    camera: "fixed, elevated behind baseline",
    minFps: 90,
  },
  {
    id: "table_tennis",
    label: "Table tennis",
    category: "racket",
    surface: { lengthM: 2.74, widthM: 1.525, note: "table top" },
    players: { total: 2, teams: 2, sideSwitch: false },
    ball: { present: true, description: "40 mm ball, very fast spin" },
    landmarks: ["4 table corners", "net ends"],
    events: ["hit", "table bounce", "serve", "point end"],
    actions: ["serve", "forehand drive", "backhand drive", "loop", "push", "smash"],
    segmentation: "ball activity",
    hardProblems: ["needs ≥120 fps", "ball almost invisible at speed"],
    camera: "fixed, side or end view",
    minFps: 120,
  },
  {
    id: "squash",
    label: "Squash",
    category: "racket",
    surface: { lengthM: 9.75, widthM: 6.4, note: "front wall is in play" },
    players: { total: 2, teams: 2, sideSwitch: false },
    ball: { present: true, description: "small dark ball, front-wall rebounds" },
    landmarks: ["floor corners", "T junction", "front-wall line corners"],
    events: ["hit", "front-wall bounce", "floor bounce", "let / stroke"],
    actions: ["drive", "drop", "boast", "volley", "lob", "serve"],
    segmentation: "ball activity",
    hardProblems: ["players occlude each other", "ball dark on dark"],
    camera: "fixed, back-wall high view",
    minFps: 60,
  },
  {
    id: "volleyball",
    label: "Volleyball",
    category: "net",
    surface: { lengthM: 18, widthM: 9 },
    players: { total: 12, teams: 2, sideSwitch: true },
    ball: { present: true, description: "large, but often occluded and blended with crowd" },
    landmarks: ["4 court corners", "attack-line (3 m) intersections", "net posts"],
    events: ["serve", "receive", "set", "attack", "block", "dig", "ball contact floor"],
    actions: ["serve", "pass", "set", "spike", "block", "dig"],
    segmentation: "serve to ball-on-floor",
    hardProblems: ["many players", "jump-height pose estimation", "rotation order"],
    camera: "fixed, elevated side or end",
    minFps: 60,
  },
  {
    id: "basketball",
    label: "Basketball",
    category: "invasion",
    surface: { lengthM: 28, widthM: 15, note: "FIBA; NBA is 28.65 × 15.24 m" },
    players: { total: 10, teams: 2, sideSwitch: true },
    ball: { present: true, description: "large; mostly held by a player" },
    landmarks: ["court corners", "free-throw-line / lane intersections", "3-point arc points"],
    events: ["pass", "dribble", "shot", "make/miss", "rebound", "turnover"],
    actions: ["layup", "jump shot", "dunk", "pass", "dribble"],
    segmentation: "possessions (team with ball) + shot clock events",
    hardProblems: ["10 occluding players", "broadcast cameras pan/zoom", "ball is often not visible"],
    camera: "fixed tactical camera preferred; broadcast needs per-frame calibration",
    minFps: 30,
  },
  {
    id: "soccer",
    label: "Soccer / football",
    category: "invasion",
    surface: { lengthM: 105, widthM: 68, note: "common pitch size; allowed range ~90–120 × 45–90 m" },
    players: { total: 22, teams: 2, sideSwitch: true },
    ball: { present: true, description: "small relative to the field at wide angle" },
    landmarks: ["penalty-box corners", "centre circle", "halfway-line ends", "goal posts"],
    events: ["pass", "shot", "dribble", "tackle", "out of play"],
    actions: ["pass", "shot", "header", "tackle"],
    segmentation: "possession / play-on vs out-of-play",
    hardProblems: ["22 players", "pitch sizes differ so calibration must be per venue", "pan/zoom broadcast"],
    camera: "wide tactical (fixed) strongly preferred",
    minFps: 25,
  },
  {
    id: "american_football",
    label: "American football",
    category: "invasion",
    surface: { lengthM: 109.7, widthM: 48.8, note: "360 ft × 160 ft incl. end zones (x 0–120 yd, y 0–53.33 yd)" },
    players: { total: 22, teams: 2, sideSwitch: false },
    ball: { present: true, description: "prolate ball; held or thrown" },
    landmarks: ["yard-line × sideline / hash-mark intersections (every 5 yd)", "goal-line and end-line corners", "goal posts"],
    events: ["ball_snap", "handoff", "pass_forward", "pass_arrived", "first_contact", "tackle", "out_of_bounds", "touchdown", "whistle"],
    actions: ["route (go/out/in/post/corner/slant/curl/screen)", "run", "block", "pass rush", "coverage", "tackle", "throw", "catch"],
    segmentation: "play = snap to whistle",
    hardProblems: ["22 players, piles at the line and on tackles", "pan/zoom broadcast video", "same-colour uniforms across teams in some views", "ID needs jersey numbers + team colour + helmet", "NFL vs college hash marks differ"],
    camera: "end-zone or tactical all-22 view",
    minFps: 30,
  },
  {
    id: "track_sprint",
    label: "Track sprint / combine drills",
    category: "athletics",
    surface: { lengthM: 100, widthM: 1.22, note: "one lane; 40 yd combine run is 36.58 m" },
    players: { total: 1, teams: 1, sideSwitch: false },
    ball: { present: false, description: "none" },
    landmarks: ["lane lines", "yard / metre markers"],
    events: ["start", "split crossing", "finish"],
    actions: ["drive phase", "transition", "max velocity"],
    segmentation: "gun/first movement → finish crossing",
    hardProblems: ["panning broadcast invalidates pixel speed (see reference library)"],
    camera: "static side-on tripod with distance markers",
    minFps: 120,
  },
];

export const getSportProfile = (id: string) => SPORT_PROFILES.find((s) => s.id === id) ?? null;
