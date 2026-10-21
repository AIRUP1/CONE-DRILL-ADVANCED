import type { MovementType } from "@/lib/drillData";

export type RunnerMovement = MovementType | "Idle";

export type RunnerMotionProfile = {
  label: string;
  gaitSpeed: number;
  armSwing: number;
  legStride: number;
  forwardLean: number;
  sideLean: number;
  lateralStep: number;
  crossover: number;
  facingOffset: number;
  bounce: number;
};

const MOTION_PROFILES: Record<RunnerMovement, RunnerMotionProfile> = {
  Idle: {
    label: "Ready stance", gaitSpeed: 0, armSwing: 0, legStride: 0, forwardLean: 0.04,
    sideLean: 0, lateralStep: 0, crossover: 0, facingOffset: 0, bounce: 0,
  },
  Sprint: {
    label: "Sprint drive", gaitSpeed: 15, armSwing: 0.92, legStride: 0.86, forwardLean: 0.2,
    sideLean: 0.03, lateralStep: 0, crossover: 0, facingOffset: 0, bounce: 0.075,
  },
  Shuffle: {
    label: "Lateral shuffle", gaitSpeed: 11, armSwing: 0.26, legStride: 0.12, forwardLean: 0.08,
    sideLean: 0.16, lateralStep: 0.34, crossover: 0, facingOffset: 0, bounce: 0.026,
  },
  Backpedal: {
    label: "Backpedal", gaitSpeed: 11.5, armSwing: -0.46, legStride: 0.42, forwardLean: -0.1,
    sideLean: 0.05, lateralStep: 0, crossover: 0, facingOffset: Math.PI, bounce: 0.04,
  },
  Crossover: {
    label: "Crossover", gaitSpeed: 12.5, armSwing: 0.68, legStride: 0.5, forwardLean: 0.13,
    sideLean: 0.2, lateralStep: 0.22, crossover: 0.42, facingOffset: 0, bounce: 0.055,
  },
  Carioca: {
    label: "Carioca", gaitSpeed: 10.5, armSwing: 0.38, legStride: 0.28, forwardLean: 0.06,
    sideLean: 0.24, lateralStep: 0.25, crossover: 0.28, facingOffset: 0, bounce: 0.035,
  },
  "Drop Step": {
    label: "Drop step", gaitSpeed: 9.5, armSwing: 0.5, legStride: 0.36, forwardLean: 0.25,
    sideLean: 0.3, lateralStep: 0.14, crossover: 0.16, facingOffset: 0, bounce: 0.045,
  },
};

export function getRunnerMotionProfile(movement: RunnerMovement | undefined): RunnerMotionProfile {
  return MOTION_PROFILES[movement ?? "Idle"];
}

export type RunnerIdentity = {
  teamName: string;
  jerseyNumber: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
};

export const DEFAULT_RUNNER_IDENTITY: RunnerIdentity = {
  teamName: "AIR TRAINING",
  jerseyNumber: "01",
  primaryColor: "",
  secondaryColor: "",
  accentColor: "",
};

const IDENTITY_STORAGE_KEY = "cone-drill-runner-identity-v1";

function normalizeIdentity(value: Partial<RunnerIdentity> | null | undefined): RunnerIdentity {
  return {
    teamName: (value?.teamName ?? DEFAULT_RUNNER_IDENTITY.teamName).slice(0, 24).toUpperCase(),
    jerseyNumber: (value?.jerseyNumber ?? DEFAULT_RUNNER_IDENTITY.jerseyNumber).replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase(),
    primaryColor: value?.primaryColor ?? "",
    secondaryColor: value?.secondaryColor ?? "",
    accentColor: value?.accentColor ?? "",
  };
}

export function loadRunnerIdentity(): RunnerIdentity {
  if (typeof window === "undefined") return DEFAULT_RUNNER_IDENTITY;
  try {
    const stored = window.localStorage.getItem(IDENTITY_STORAGE_KEY);
    return normalizeIdentity(stored ? JSON.parse(stored) : null);
  } catch {
    return DEFAULT_RUNNER_IDENTITY;
  }
}

export function saveRunnerIdentity(identity: RunnerIdentity): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(normalizeIdentity(identity)));
}

export function getRunnerIdentityColors(
  identity: RunnerIdentity,
  fallback: { primary: string; secondary: string; accent: string },
) {
  return {
    primary: identity.primaryColor || fallback.primary,
    secondary: identity.secondaryColor || fallback.secondary,
    accent: identity.accentColor || fallback.accent,
  };
}

export function estimateClipDurationMs(estimatedTime: string | undefined): number {
  const values = (estimatedTime?.match(/[0-9]+(?:\.[0-9]+)?/g) ?? [])
    .map(Number)
    .filter(Number.isFinite);
  const seconds = values.length ? Math.max(...values) + 1.4 : 6;
  return Math.round(Math.max(4, Math.min(14, seconds)) * 1000);
}
