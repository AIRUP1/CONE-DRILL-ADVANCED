import { describe, expect, it } from "vitest";
import {
  DEFAULT_RUNNER_IDENTITY,
  estimateClipDurationMs,
  getRunnerIdentityColors,
  getRunnerMotionProfile,
} from "./runnerMotion";

describe("3D runner motion profiles", () => {
  it("provides distinct movement behavior for sprint, shuffle, backpedal, and crossover", () => {
    const sprint = getRunnerMotionProfile("Sprint");
    const shuffle = getRunnerMotionProfile("Shuffle");
    const backpedal = getRunnerMotionProfile("Backpedal");
    const crossover = getRunnerMotionProfile("Crossover");

    expect(sprint.forwardLean).toBeGreaterThan(shuffle.forwardLean);
    expect(shuffle.lateralStep).toBeGreaterThan(0);
    expect(backpedal.facingOffset).toBe(Math.PI);
    expect(crossover.crossover).toBeGreaterThan(0);
    expect(new Set([sprint.label, shuffle.label, backpedal.label, crossover.label]).size).toBe(4);
  });

  it("uses a stable ready stance when no movement segment is active", () => {
    expect(getRunnerMotionProfile(undefined).label).toBe("Ready stance");
    expect(getRunnerMotionProfile("Idle").gaitSpeed).toBe(0);
  });
});

describe("runner identity helpers", () => {
  it("uses archetype colors until a team applies a custom color", () => {
    const fallback = { primary: "#111111", secondary: "#222222", accent: "#333333" };
    expect(getRunnerIdentityColors(DEFAULT_RUNNER_IDENTITY, fallback)).toEqual(fallback);
    expect(getRunnerIdentityColors({ ...DEFAULT_RUNNER_IDENTITY, accentColor: "#abcdef" }, fallback).accent).toBe("#abcdef");
  });

  it("bounds estimated recording length for a selected drill", () => {
    expect(estimateClipDurationMs("4.2-5.0 sec")).toBe(6400);
    expect(estimateClipDurationMs("45 sec")).toBe(14000);
    expect(estimateClipDurationMs(undefined)).toBe(6000);
  });
});
