// ============================================================
// DRILL BRIDGE -- Maps Drills Intelligence IDs -> Simulator IDs
// Enables "Simulate" buttons in DrillsIntelligence to launch
// the corresponding drill on the live field canvas.
// ============================================================

import { DRILLS } from "./drillData";

/**
 * Direct ID mapping: footballDrillsData id -> drillData id
 * When IDs match exactly, no mapping needed.
 * For position-specific drills without a direct match,
 * we map to the closest movement-equivalent simulator drill.
 */
export const DRILL_ID_MAP: Record<string, string> = {
  // -- Direct matches (same ID in both databases) ----------
  "pro-agility-5-10-5":       "pro-agility-5-10-5",
  "l-drill-3-cone":           "l-drill-3-cone",
  "t-drill":                  "t-drill",
  "x-drill":                  "x-drill",
  "w-drill":                  "w-drill",
  "run-shuffle-run":          "run-shuffle-run",

  // -- Near matches -----------------------------------------
  "box-drill":                "four-corner",       // Box = 4-corner square pattern
  "star-drill":               "cloverleaf",        // Star = multi-directional from center
  "crown-drill":              "z-drill",           // Crown = complex multi-cone
  "figure-8-drill":           "circle-drill",      // Figure-8 = circular pattern

  // -- WR Drills -> closest route/sprint pattern -------------
  "wr-stem-route-drill":      "z-drill",           // Z-route pattern
  "wr-release-press-drill":   "change-of-pace",    // Release = acceleration burst
  "wr-stem-plant-burst":      "staggered-shuttle", // Plant & burst = staggered sprint
  "wr-release-swat-swim":     "change-of-pace",    // Hand technique + burst
  "wr-catch-mechanics":       "run-shuffle-run",   // Catch + continuation

  // -- DB Drills -> backpedal/lateral patterns ---------------
  "db-backpedal-break-drill": "basketball-defensive-slide", // Backpedal = defensive slide
  "db-hip-flip-weave-drill":  "lateral-cone-hops",          // Hip flip = lateral hops
  "db-backpedal-mechanics":   "basketball-defensive-slide",
  "db-press-coverage-drill":  "change-of-pace",             // Press = burst from line
  "db-cone-coverage-reads":   "t-drill",                    // Coverage reads = T-drill
  "db-ball-catching-positions": "run-shuffle-run",
  "wr-db-tip-drill":          "staggered-shuttle",

  // -- QB Drills -> drop/pocket patterns ---------------------
  "qb-drop-mechanics-drill":  "nebraska-agility",  // Drop = backward movement + reset
  "qb-pocket-escape-drill":   "l-drill-3-cone",    // Pocket escape = L-shape

  // -- RB Drills -> cut/burst patterns -----------------------
  "rb-one-cut-drill":         "pro-agility-5-10-5", // One cut = lateral burst
  "rb-receiving-route-drill": "z-drill",            // Receiving route = Z-shape

  // -- OL Drills -> lateral/kick-slide -----------------------
  "ol-kick-slide-drill":      "basketball-defensive-slide", // Kick-slide = lateral
  "ol-mirror-drill":          "lateral-cone-hops",          // Mirror = lateral hops

  // -- TE/LB Drills -----------------------------------------
  "te-seam-route-drill":      "z-drill",           // Seam = vertical Z-shape
  "lb-zone-drop-drill":       "nebraska-agility",  // Zone drop = backward + lateral

  // -- Plyometric Drills -> closest agility pattern ----------
  "plyo-depth-jump":          "lateral-cone-hops",
  "plyo-lateral-bound-series": "lateral-cone-hops",
  "plyo-hurdle-hop-series":   "lateral-cone-hops",
  "plyo-single-leg-hop-cone": "lateral-cone-hops",

  // -- University Signature Drills ---------------------------
  "alabama-bear-drill":       "illinois-agility",  // Bear = Illinois-style
  "ohio-state-buckeye-agility": "t-drill",         // Buckeye = T-drill variant
  "lsu-tiger-drill":          "x-drill",           // Tiger = X-pattern
};

/**
 * Get the simulator drill ID for a given footballDrillsData ID.
 * Returns null if no mapping exists (drill can't be simulated).
 */
export function getSimulatorDrillId(footballDrillId: string): string | null {
  const mappedId = DRILL_ID_MAP[footballDrillId];
  if (!mappedId) return null;
  // Verify the mapped drill actually exists in the simulator
  const exists = DRILLS.some(d => d.id === mappedId);
  return exists ? mappedId : null;
}

/**
 * Build the simulator URL for a given footballDrillsData ID.
 * Returns null if the drill can't be simulated.
 */
export function buildSimulatorUrl(footballDrillId: string): string | null {
  const simulatorId = getSimulatorDrillId(footballDrillId);
  if (!simulatorId) return null;
  return `/simulator?drill=${simulatorId}`;
}

/**
 * Check if a footballDrillsData drill can be simulated.
 */
export function canSimulate(footballDrillId: string): boolean {
  return getSimulatorDrillId(footballDrillId) !== null;
}
