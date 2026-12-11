import { describe, expect, it } from "vitest";
import { SPORT_PROFILES, getSportProfile } from "../shared/sportProfiles";

describe("sportProfiles", () => {
  it("has unique ids and sane geometry", () => {
    expect(new Set(SPORT_PROFILES.map((s) => s.id)).size).toBe(SPORT_PROFILES.length);
    for (const s of SPORT_PROFILES) {
      expect(s.surface.lengthM).toBeGreaterThan(0);
      expect(s.surface.widthM).toBeGreaterThan(0);
      expect(s.landmarks.length).toBeGreaterThanOrEqual(2);
      expect(s.minFps).toBeGreaterThanOrEqual(25);
      expect(s.events.length).toBeGreaterThan(0);
    }
  });
  it("matches the padel pipeline from the source article", () => {
    const p = getSportProfile("padel")!;
    expect(p.surface).toMatchObject({ lengthM: 20, widthM: 10 });
    expect(p.players).toMatchObject({ total: 4, teams: 2, sideSwitch: true });
    expect(p.actions).toEqual(expect.arrayContaining(["serve", "forehand", "backhand", "volley", "overhead", "smash"]));
  });
  it("racket sports with a ball list a ball and a shot taxonomy", () => {
    for (const s of SPORT_PROFILES.filter((x) => x.category === "racket")) {
      expect(s.ball.present).toBe(true);
      expect(s.actions.length).toBeGreaterThan(2);
    }
  });
  it("american football profile uses NFL tracking-style event names and field extent", () => {
    const f = getSportProfile("american_football")!;
    expect(f.events).toEqual(expect.arrayContaining(["ball_snap", "pass_forward", "tackle"]));
    expect(f.surface.lengthM).toBeCloseTo(109.7, 1);
    expect(f.surface.widthM).toBeCloseTo(48.8, 1);
  });
  it("returns null for unknown sport", () => expect(getSportProfile("nope")).toBeNull());
});
