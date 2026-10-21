// Race Animator player setup: shape, defaults, sanitizing and device-local persistence.

export type RacerSlot = "A" | "B";

export interface RacerConfig {
  id: RacerSlot;
  name: string;
  jersey: string;
  color: string;
  /** square JPEG data URL, or null for the initials badge */
  photo: string | null;
  /** cone drills: speed multiplier */
  pace: number;
  /** 40-yard dash time in seconds */
  dashTimeS: number;
}

export type RaceMode = "single" | "dual" | "race";

export const PACE_RANGE = { min: 0.6, max: 1.4 } as const;
export const DASH_RANGE = { min: 3.8, max: 8 } as const;
export const MAX_PHOTO_CHARS = 400_000;
const STORAGE_KEY = "cone-drill-race-setup-v1";
const HEX = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_RACERS: [RacerConfig, RacerConfig] = [
  { id: "A", name: "PLAYER 1", jersey: "1", color: "#AAFF00", photo: null, pace: 1, dashTimeS: 4.6 },
  { id: "B", name: "PLAYER 2", jersey: "2", color: "#38BDF8", photo: null, pace: 0.96, dashTimeS: 4.75 },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

export function sanitizeRacer(value: Partial<RacerConfig> | null | undefined, fallback: RacerConfig): RacerConfig {
  const photo = typeof value?.photo === "string" && value.photo.startsWith("data:image/jpeg;base64,") && value.photo.length <= MAX_PHOTO_CHARS ? value.photo : null;
  return {
    id: fallback.id,
    name: (typeof value?.name === "string" ? value.name : fallback.name).toUpperCase().slice(0, 18) || fallback.name,
    jersey: (typeof value?.jersey === "string" ? value.jersey : fallback.jersey).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3) || fallback.jersey,
    color: typeof value?.color === "string" && HEX.test(value.color) ? value.color : fallback.color,
    photo,
    pace: clamp(num(value?.pace, fallback.pace), PACE_RANGE.min, PACE_RANGE.max),
    dashTimeS: clamp(num(value?.dashTimeS, fallback.dashTimeS), DASH_RANGE.min, DASH_RANGE.max),
  };
}

export function sanitizeRacers(value: unknown): [RacerConfig, RacerConfig] {
  const arr = Array.isArray(value) ? value : [];
  return [sanitizeRacer(arr[0], DEFAULT_RACERS[0]), sanitizeRacer(arr[1], DEFAULT_RACERS[1])];
}

export function loadRacers(): [RacerConfig, RacerConfig] {
  if (typeof window === "undefined") return DEFAULT_RACERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return sanitizeRacers(raw ? JSON.parse(raw) : null);
  } catch {
    return DEFAULT_RACERS;
  }
}

/** Returns false when the browser refused (quota, private mode) so the UI can say so. */
export function saveRacers(racers: RacerConfig[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeRacers(racers)));
    return true;
  } catch {
    return false;
  }
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
