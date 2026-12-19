/**
 * Reference library: elite straight-line sprint footage + NFL Combine drills.
 *
 * Single source of truth for the Analyze page, Training Videos page and server
 * prompts, so drill names / protocol / camera guidance cannot drift apart.
 *
 * RULES
 *  - Videos are LINKED / EMBEDDED from the rights-holder, never downloaded or
 *    re-hosted. Broadcast footage is copyrighted.
 *  - `verified` says how far a link has been checked:
 *      "channel-confirmed"  title + publishing channel seen in a search result
 *      "search-result"      title/description matched, channel NOT confirmed
 *    Nothing here is "playback-tested"; the UI keeps a "Watch on YouTube"
 *    fallback because embedding can be disabled by the uploader.
 *  - Benchmarks are approximate public ranges, labelled as such in the UI.
 *    Check nfl.com/combine for current official numbers.
 */

// ── Drill kinds understood by the pose service /analyze-movement ────────────
export type MovementKind = "sprint" | "cod" | "vertical" | "broad";

export type CombineDrill = {
  id: string;
  label: string;
  /** exact string stored in analyses.movementType and used for kind lookup */
  movementType: string;
  kind: MovementKind;
  official: boolean; // true = performed at the NFL Combine
  distanceNote: string;
  /** typical range shown to users; approximate, see file header */
  benchmark: { unit: "s" | "in"; elite: string; typical: string; note?: string };
  camera: string;
  minFps: number;
  /** known real-world length the athlete can mark in frame for px→metre calibration */
  calibration: string;
  metrics: string[];
  faultsToCheck: string[];
};

export const COMBINE_DRILLS: CombineDrill[] = [
  {
    id: "forty",
    label: "40-Yard Dash",
    movementType: "40-Yard Dash",
    kind: "sprint",
    official: true,
    distanceNote: "40 yd (36.58 m) straight line, 3-point start",
    benchmark: { unit: "s", elite: "≤ 4.45 s", typical: "4.45–5.25 s (position dependent)", note: "Hand-timed vs electronic differ by ~0.2 s." },
    camera: "Side-on, tripod, static, perpendicular to the lane at ~20 yd. No pan/zoom.",
    minFps: 120,
    calibration: "Place cones/tape every 5 yd along the lane; use the 10-yd gap as scale.",
    metrics: ["10/20/40 yd splits", "peak speed", "step frequency & length", "shin angle at 1st/2nd step", "trunk angle through drive phase"],
    faultsToCheck: ["Upright too early (<20 m of drive)", "Overstriding in drive phase", "Heel recovery height", "Arm swing asymmetry"],
  },
  {
    id: "shuttle",
    label: "20-Yard (Pro) Shuttle",
    movementType: "20-Yard Shuttle (5-10-5)",
    kind: "cod",
    official: true,
    distanceNote: "5-10-5 yd, two 180° cuts, start straddling the centre line",
    benchmark: { unit: "s", elite: "≤ 4.10 s", typical: "4.10–4.60 s" },
    camera: "Behind-and-above (or end-on, elevated) so lateral travel is across the image; second camera side-on optional.",
    minFps: 120,
    calibration: "Cone-to-cone spacing is 5 yd; mark the three lines.",
    metrics: ["time to each touch line", "braking distance & plant speed ratio", "exit speed", "knee valgus at plant", "COM height at plant"],
    faultsToCheck: ["Crossing feet at turn", "Upright plant (high COM)", "Knee collapsing inward at plant", "Slow first 3 steps out of the cut"],
  },
  {
    id: "three_cone",
    label: "3-Cone (L-Drill)",
    movementType: "3-Cone Drill (L-Drill)",
    kind: "cod",
    official: true,
    distanceNote: "Three cones 5 yd apart in an L; out-and-back, then weave around cone 2 and 3",
    benchmark: { unit: "s", elite: "≤ 6.95 s", typical: "6.95–7.90 s" },
    camera: "Elevated end-on or overhead-ish so heading change is true; single side-on view under-reads the weave.",
    minFps: 120,
    calibration: "Cones are exactly 5 yd apart — use as scale.",
    metrics: ["splits per leg", "# and size of cuts", "plant speed ratio", "hip/shoulder dip around cone 2", "lean angle on the bend"],
    faultsToCheck: ["Wide arc around the cone", "Upright trunk on the bend", "Losing speed on the 2nd cut", "Hand touching the cone (DQ)"],
  },
  {
    id: "vertical",
    label: "Vertical Jump",
    movementType: "Vertical Jump",
    kind: "vertical",
    official: true,
    distanceNote: "Standing reach → highest vane touched (Vertec); no step allowed",
    benchmark: { unit: "in", elite: "≥ 38 in", typical: "28–38 in" },
    camera: "Side-on, static, full body incl. feet, ≥120 fps. Include a vertical ruler/tape if possible.",
    minFps: 120,
    calibration: "Optional: a 1 m vertical marker in frame. Flight-time height needs NO calibration.",
    metrics: ["flight time → height (h = g·t²/8)", "countermovement depth & time", "takeoff knee/hip/ankle angles", "arm-swing timing"],
    faultsToCheck: ["Shallow countermovement", "Arm swing out of sync with leg drive", "Landing tuck inflating flight time"],
  },
  {
    id: "broad",
    label: "Broad Jump",
    movementType: "Broad Jump",
    kind: "broad",
    official: true,
    distanceNote: "Standing jump, two feet, measured to rearmost heel/body contact",
    benchmark: { unit: "in", elite: "≥ 126 in (10′6″)", typical: "108–126 in" },
    camera: "Side-on, static, wide enough to hold takeoff and landing. ≥120 fps.",
    minFps: 120,
    calibration: "REQUIRED for distance: lay a measured tape / 2 m marker in the frame plane.",
    metrics: ["distance", "takeoff angle (hip→shoulder)", "flight time", "landing knee/hip flexion", "arm swing"],
    faultsToCheck: ["Takeoff angle far from ~35–45°", "Incomplete hip extension", "Falling back / hand touch on landing"],
  },
  {
    id: "illinois",
    label: "Illinois Agility (non-Combine)",
    movementType: "Illinois Agility",
    kind: "cod",
    official: false,
    distanceNote: "Not an NFL Combine event — general-athlete agility test",
    benchmark: { unit: "s", elite: "≤ 15.2 s", typical: "16.5–18.0 s" },
    camera: "Elevated end-on.",
    minFps: 60,
    calibration: "Course is 10 m × 5 m, cones 3.3 m apart.",
    metrics: ["total time", "cut count", "plant speed ratio"],
    faultsToCheck: ["Wide turns", "Late deceleration"],
  },
];

export const SPRINT_MOVEMENTS = [
  "Max-Velocity Sprint (side-on)",
  "Block / 3-Point Start & Drive Phase",
  "100m Race Film (broadcast)",
  "Acceleration (0–20 m)",
] as const;

/** movementType → pose-service kind. Unknown strings return null (no dense metrics). */
export function kindForMovement(sport: string, movementType: string): MovementKind | null {
  const drill = COMBINE_DRILLS.find((d) => d.movementType === movementType);
  if (drill) return drill.kind;
  if (sport === "sprint") return "sprint";
  return null;
}

// ── Reference videos ────────────────────────────────────────────────────────
export type ReferenceVideo = {
  id: string;
  group: "sprint" | "combine";
  title: string;
  athlete?: string;
  note: string;
  youtubeId: string;
  startS?: number;
  verified: "channel-confirmed" | "search-result";
  channel?: string;
  /** broadcast footage pans → pixel-speed is invalid; angles/cadence only */
  broadcastPan?: boolean;
};

export const REFERENCE_VIDEOS: ReferenceVideo[] = [
  // ── Straight-line sprint ──
  {
    id: "bolt-berlin-2009",
    group: "sprint",
    title: "Usain Bolt 9.58 — 100 m world record, Berlin 2009",
    athlete: "Usain Bolt",
    note: "Race starts at 7:26 in this upload. Panning broadcast camera: use for joint angles, step frequency, phase timing — NOT speed.",
    youtubeId: "DiJKCQSkjOw",
    startS: 446,
    verified: "channel-confirmed",
    channel: "World Athletics",
    broadcastPan: true,
  },
  {
    id: "bolt-berlin-final",
    group: "sprint",
    title: "Men's 100 m Final — World Athletics Championships Berlin 2009",
    athlete: "Usain Bolt",
    note: "Full final. Second source for the same race.",
    youtubeId: "ol9fiOAditk",
    verified: "search-result",
    broadcastPan: true,
  },
  {
    id: "greene-athens-1999",
    group: "sprint",
    title: "Maurice Greene 9.79 WR — Athens Grand Prix Tsiklitiria 1999",
    athlete: "Maurice Greene",
    note: "Notable for a powerful drive phase. Third-party upload (TSN broadcast) — confirm availability.",
    youtubeId: "ef8f4WdyvkA",
    verified: "search-result",
    broadcastPan: true,
  },
  {
    id: "greene-athens-alt",
    group: "sprint",
    title: "Maurice Greene World 100 m Record — Athens 16-06-1999",
    athlete: "Maurice Greene",
    note: "Alternate upload of the same race.",
    youtubeId: "tTtKvPS0Erk",
    verified: "search-result",
    broadcastPan: true,
  },
  // ── NFL Combine drills (training / technique + athlete highlights) ──
  {
    id: "combine-3-tips",
    group: "combine",
    title: "3 Tips for Combine Drills (40, Broad Jump, Shuttle, 3-Cone)",
    note: "Overview of all four timed/measured drills.",
    youtubeId: "msKjb5VlGBc",
    verified: "search-result",
  },
  {
    id: "combine-shuttle-3cone",
    group: "combine",
    title: "How To Dominate the NFL Combine Shuttle Run and 3-Cone Drill",
    note: "COD technique: plant, turn, re-acceleration.",
    youtubeId: "DsNbP0HEtHc",
    verified: "search-result",
  },
  {
    id: "combine-pro-shuttle-4flat",
    group: "combine",
    title: "How to run a 4.0 flat in the 5-10-5 Pro Shuttle",
    note: "Pro shuttle breakdown.",
    youtubeId: "F4fSHYkdfYc",
    verified: "search-result",
  },
  {
    id: "combine-broad",
    group: "combine",
    title: "Perfect Your NFL Combine Broad Jump Technique (Izell Reese)",
    note: "Takeoff angle, arm swing, landing.",
    youtubeId: "r-YCI6g4MNc",
    verified: "search-result",
  },
  {
    id: "combine-vertical",
    group: "combine",
    title: "How to Increase Your Vertical Jump (Izell Reese)",
    note: "Countermovement and arm-swing mechanics.",
    youtubeId: "6jzB2nHeuLA",
    verified: "search-result",
  },
  {
    id: "combine-baun-2020",
    group: "combine",
    title: "NFL Combine 2020: Zack Baun Highlights",
    athlete: "Zack Baun",
    note: "Listed: 40 4.65 · 3-cone 7.0 · shuttle 4.31 · vertical 32.5 · broad 115. Real drill footage.",
    youtubeId: "zEU4fqtBSC0",
    verified: "search-result",
  },
  {
    id: "combine-taylor-2020",
    group: "combine",
    title: "NFL Combine 2020: Jonathan Taylor Highlights",
    athlete: "Jonathan Taylor",
    note: "Listed: 40 4.39 · vertical 36.0 · broad 123 · 3-cone 7.01 · shuttle 4.24. Real drill footage.",
    youtubeId: "FDI6PsT9rlM",
    verified: "search-result",
  },
];

export const youtubeWatchUrl = (v: Pick<ReferenceVideo, "youtubeId" | "startS">) =>
  `https://www.youtube.com/watch?v=${v.youtubeId}${v.startS ? `&t=${v.startS}s` : ""}`;

export const youtubeSearchUrl = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
