import { describe, expect, it } from "vitest";
import {
  DEFAULT_RUNNER_AVATAR,
  RUNNER_AVATARS,
  getRunnerAvatar,
} from "./runnerAvatars";

describe("original simulator runner avatars", () => {
  it("provides five original runner archetypes with managed image assets", () => {
    expect(RUNNER_AVATARS).toHaveLength(5);
    expect(new Set(RUNNER_AVATARS.map((avatar) => avatar.id)).size).toBe(5);
    expect(RUNNER_AVATARS.every((avatar) => avatar.imageUrl?.startsWith("/manus-storage/"))).toBe(true);
  });

  it("resolves the default and safely falls back for unknown selections", () => {
    expect(getRunnerAvatar(DEFAULT_RUNNER_AVATAR).id).toBe(DEFAULT_RUNNER_AVATAR);
    expect(getRunnerAvatar("unknown-runner").id).toBe(DEFAULT_RUNNER_AVATAR);
  });

  it("uses platform-owned names instead of franchise character names", () => {
    const forbidden = ["batman", "superman", "daredevil", "wolverine", "deadpool"];
    const labels = RUNNER_AVATARS.flatMap((avatar) => [avatar.name, avatar.description]).join(" ").toLowerCase();
    forbidden.forEach((name) => expect(labels).not.toContain(name));
  });
});
