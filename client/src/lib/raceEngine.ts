// ============================================================
// raceEngine -- pure timing / positioning logic for the Race Animator
//   * cone drills: per-segment timeline (same pacing rules as DrillCanvas)
//   * 40-yard dash: acceleration curve calibrated to a runner's 40 time
//   * race ranking with photo-finish ties
// No DOM, no React: everything here is unit-tested.
// ============================================================

import type { Drill, MovementType } from "@/lib/drillData";

export const FIELD_W = 800;
export const FIELD_H = 520;
export const BASE_SPEED_PX_PER_SEC = 180;
export const DASH_YARDS = 40;
export const DASH_SPLIT_MARKS = [10, 20, 30, 40] as const;
/** Acceleration time constant (seconds) for the dash model; ~elite-to-average range. */
export const DASH_TAU_S = 0.85;
/** Finishes closer than this are called a photo-finish tie. */
export const TIE_WINDOW_MS = 5;

const MOVEMENT_SPEED: Record<MovementType, number> = {
  Sprint: 1.0,
  Backpedal: 0.65,
  Shuffle: 0.7,
  Carioca: 0.8,
  Crossover: 0.85,
  "Drop Step": 0.75,
};

export interface Timeline {
  /** cumulative segment start times in ms; length = path.length + 1 */
  times: number[];
  totalMs: number;
}

export interface Sample {
  /** percent of field (0-100) */
  x: number;
  y: number;
  /** heading in degrees (canvas coordinates) */
  angle: number;
  segmentIndex: number;
  /** progress within the current segment, 0-1 */
  progress: number;
  done: boolean;
  movement: MovementType | "Idle";
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function pxDist(ax: number, ay: number, bx: number, by: number) {
  const dx = ((bx - ax) / 100) * FIELD_W;
  const dy = ((by - ay) / 100) * FIELD_H;
  return Math.hypot(dx, dy);
}

/** True for drills that should use the dash acceleration model. */
export function isDashDrill(drill: Pick<Drill, "id">): boolean {
  return drill.id === "dash-40";
}

// ------------------------------------------------------------
// Cone-drill timeline
// ------------------------------------------------------------
export function buildTimeline(drill: Drill, pace = 1): Timeline {
  const p = clamp(pace, 0.2, 3);
  const times = [0];
  let cumulative = 0;
  for (const seg of drill.path) {
    const from = drill.cones.find((c) => c.id === seg.from);
    const to = drill.cones.find((c) => c.id === seg.to);
    if (!from || !to) {
      cumulative += 1000 / p;
    } else {
      const px = pxDist(from.x, from.y, to.x, to.y);
      const ms = (px / (BASE_SPEED_PX_PER_SEC * p * MOVEMENT_SPEED[seg.movement])) * 1000;
      cumulative += Math.max(ms, 300 / p);
    }
    times.push(cumulative);
  }
  return { times, totalMs: cumulative };
}

export function sampleDrill(drill: Drill, timeline: Timeline, tMs: number): Sample {
  const first = drill.cones.find((c) => c.id === drill.path[0]?.from) ?? drill.cones[0];
  if (!first || drill.path.length === 0) {
    return { x: first?.x ?? 50, y: first?.y ?? 50, angle: 0, segmentIndex: 0, progress: 0, done: true, movement: "Idle" };
  }
  if (tMs <= 0) {
    return { x: first.x, y: first.y, angle: headingOf(drill, 0), segmentIndex: 0, progress: 0, done: false, movement: "Idle" };
  }
  if (tMs >= timeline.totalMs) {
    const lastIdx = drill.path.length - 1;
    const last = drill.cones.find((c) => c.id === drill.path[lastIdx].to) ?? first;
    return { x: last.x, y: last.y, angle: headingOf(drill, lastIdx), segmentIndex: lastIdx, progress: 1, done: true, movement: "Idle" };
  }
  let idx = 0;
  for (let i = 0; i < timeline.times.length - 1; i++) {
    if (tMs >= timeline.times[i] && tMs < timeline.times[i + 1]) {
      idx = i;
      break;
    }
  }
  const raw = (tMs - timeline.times[idx]) / (timeline.times[idx + 1] - timeline.times[idx]);
  const seg = drill.path[idx];
  const from = drill.cones.find((c) => c.id === seg.from);
  const to = drill.cones.find((c) => c.id === seg.to);
  if (!from || !to) return { x: first.x, y: first.y, angle: 0, segmentIndex: idx, progress: raw, done: false, movement: seg.movement };
  const e = easeInOutCubic(raw);
  return {
    x: from.x + (to.x - from.x) * e,
    y: from.y + (to.y - from.y) * e,
    angle: headingOf(drill, idx),
    segmentIndex: idx,
    progress: raw,
    done: false,
    movement: seg.movement,
  };
}

function headingOf(drill: Drill, idx: number): number {
  const seg = drill.path[idx];
  const from = drill.cones.find((c) => c.id === seg?.from);
  const to = drill.cones.find((c) => c.id === seg?.to);
  if (!from || !to) return 0;
  return (Math.atan2(((to.y - from.y) / 100) * FIELD_H, ((to.x - from.x) / 100) * FIELD_W) * 180) / Math.PI;
}

// ------------------------------------------------------------
// 40-yard dash: v(t) = vmax * (1 - e^(-t/tau)) calibrated so s(T) = 40 yd
// ------------------------------------------------------------
export interface DashProfile {
  timeFor40S: number;
  vmaxYps: number;
  tauS: number;
}

export function dashProfile(timeFor40S: number, tauS = DASH_TAU_S): DashProfile {
  const T = clamp(timeFor40S, 3.5, 9);
  const vmax = DASH_YARDS / (T - tauS * (1 - Math.exp(-T / tauS)));
  return { timeFor40S: T, vmaxYps: vmax, tauS };
}

/** Yards covered after `tSec` seconds (clamped to 0-40). */
export function dashDistanceAt(p: DashProfile, tSec: number): number {
  if (tSec <= 0) return 0;
  const s = p.vmaxYps * (tSec - p.tauS * (1 - Math.exp(-tSec / p.tauS)));
  return clamp(s, 0, DASH_YARDS);
}

/** Seconds needed to cover `yards` (bisection; monotonic so this is exact to ~1e-9). */
export function dashTimeAt(p: DashProfile, yards: number): number {
  const target = clamp(yards, 0, DASH_YARDS);
  if (target === 0) return 0;
  let lo = 0;
  let hi = p.timeFor40S + 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const s = p.vmaxYps * (mid - p.tauS * (1 - Math.exp(-mid / p.tauS)));
    if (s < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function dashSplits(p: DashProfile): { yards: number; seconds: number }[] {
  return DASH_SPLIT_MARKS.map((yards) => ({ yards, seconds: dashTimeAt(p, yards) }));
}

export function sampleDash(drill: Drill, p: DashProfile, tMs: number): Sample {
  const startCone = drill.cones.find((c) => c.id === drill.path[0]?.from) ?? drill.cones[0];
  const endCone = drill.cones.find((c) => c.id === drill.path[drill.path.length - 1]?.to) ?? drill.cones[drill.cones.length - 1];
  const yards = dashDistanceAt(p, tMs / 1000);
  const f = yards / DASH_YARDS;
  const done = yards >= DASH_YARDS;
  return {
    x: startCone.x + (endCone.x - startCone.x) * f,
    y: startCone.y + (endCone.y - startCone.y) * f,
    angle: headingOf(drill, 0),
    segmentIndex: 0,
    progress: f,
    done,
    movement: tMs <= 0 || done ? "Idle" : "Sprint",
  };
}

// ------------------------------------------------------------
// Racers + results
// ------------------------------------------------------------
export interface RacerRun {
  id: string;
  /** cone drills: speed multiplier (1 = baseline). Ignored for the dash. */
  pace: number;
  /** dash only: the runner's 40-yard time in seconds. */
  dashTimeS: number;
}

export function finishMs(drill: Drill, run: RacerRun): number {
  return isDashDrill(drill) ? dashProfile(run.dashTimeS).timeFor40S * 1000 : buildTimeline(drill, run.pace).totalMs;
}

export function sampleRunner(drill: Drill, run: RacerRun, tMs: number): Sample {
  return isDashDrill(drill) ? sampleDash(drill, dashProfile(run.dashTimeS), tMs) : sampleDrill(drill, buildTimeline(drill, run.pace), tMs);
}

export interface RankedFinish {
  id: string;
  ms: number;
  place: number;
  /** gap behind the winner in ms (0 for first / tied) */
  gapMs: number;
  tied: boolean;
}

export interface RaceResult {
  order: RankedFinish[];
  /** winner id, or null if the top finishers are within the photo-finish window */
  winnerId: string | null;
  tie: boolean;
}

export function rankRace(finishes: { id: string; ms: number }[]): RaceResult {
  const sorted = [...finishes].sort((a, b) => a.ms - b.ms);
  const best = sorted[0]?.ms ?? 0;
  const order: RankedFinish[] = sorted.map((f, i) => {
    const gap = f.ms - best;
    const tied = i === 0 ? sorted.length > 1 && sorted[1].ms - best < TIE_WINDOW_MS : gap < TIE_WINDOW_MS;
    return { id: f.id, ms: f.ms, place: tied ? 1 : i + 1, gapMs: tied ? 0 : gap, tied };
  });
  const tie = sorted.length > 1 && sorted[1].ms - best < TIE_WINDOW_MS;
  return { order, winnerId: sorted.length === 0 || tie ? null : sorted[0].id, tie };
}

export function runRace(drill: Drill, runs: RacerRun[]): RaceResult {
  return rankRace(runs.map((r) => ({ id: r.id, ms: finishMs(drill, r) })));
}

/** "4.52" style time; ms in, seconds out with 2 decimals. */
export function formatTime(ms: number): string {
  return (ms / 1000).toFixed(2);
}
