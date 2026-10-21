import { describe, expect, it } from "vitest";
import { DRILLS } from "./drillData";
import {
  DASH_SPLIT_MARKS,
  TIE_WINDOW_MS,
  buildTimeline,
  dashDistanceAt,
  dashProfile,
  dashSplits,
  dashTimeAt,
  finishMs,
  formatTime,
  isDashDrill,
  rankRace,
  runRace,
  sampleDrill,
  sampleRunner,
} from "./raceEngine";

const dash = DRILLS.find((d) => d.id === "dash-40")!;
const proAgility = DRILLS.find((d) => d.id === "pro-agility-5-10-5")!;

describe("40-yard dash drill", () => {
  it("is registered in the drill library as a single sprint segment with 10-yard markers", () => {
    expect(dash).toBeDefined();
    expect(isDashDrill(dash)).toBe(true);
    expect(dash.cones.length).toBe(5);
    expect(dash.path).toHaveLength(1);
    expect(dash.path[0].movement).toBe("Sprint");
    expect(dash.sports).toContain("Track & Field");
  });
});

describe("dash model", () => {
  it("reproduces the entered 40 time exactly", () => {
    for (const t of [4.3, 4.52, 5.0, 6.2]) {
      const p = dashProfile(t);
      expect(dashDistanceAt(p, t)).toBeCloseTo(40, 6);
      expect(dashTimeAt(p, 40)).toBeCloseTo(t, 6);
    }
  });

  it("accelerates: the first 10 yards take longer per yard than the last 10", () => {
    const p = dashProfile(4.5);
    const s = dashSplits(p);
    const first10 = s[0].seconds;
    const last10 = s[3].seconds - s[2].seconds;
    expect(first10).toBeGreaterThan(last10);
    expect(s.map((x) => x.yards)).toEqual([...DASH_SPLIT_MARKS]);
  });

  it("is monotonic and clamped", () => {
    const p = dashProfile(4.8);
    let prev = -1;
    for (let t = 0; t <= 6; t += 0.1) {
      const d = dashDistanceAt(p, t);
      expect(d).toBeGreaterThanOrEqual(prev);
      prev = d;
    }
    expect(dashDistanceAt(p, -1)).toBe(0);
    expect(dashDistanceAt(p, 99)).toBe(40);
  });

  it("clamps unrealistic input times", () => {
    expect(dashProfile(1).timeFor40S).toBe(3.5);
    expect(dashProfile(30).timeFor40S).toBe(9);
  });
});

describe("cone drill sampling", () => {
  it("starts on the first cone and ends on the last", () => {
    const tl = buildTimeline(proAgility);
    const start = sampleDrill(proAgility, tl, 0);
    const end = sampleDrill(proAgility, tl, tl.totalMs + 1);
    const firstCone = proAgility.cones.find((c) => c.id === proAgility.path[0].from)!;
    const lastCone = proAgility.cones.find((c) => c.id === proAgility.path[proAgility.path.length - 1].to)!;
    expect([start.x, start.y]).toEqual([firstCone.x, firstCone.y]);
    expect([end.x, end.y]).toEqual([lastCone.x, lastCone.y]);
    expect(end.done).toBe(true);
    expect(start.done).toBe(false);
  });

  it("a faster pace finishes sooner", () => {
    expect(buildTimeline(proAgility, 1.2).totalMs).toBeLessThan(buildTimeline(proAgility, 1).totalMs);
  });

  it("sampleRunner routes the dash through the acceleration model", () => {
    const mid = sampleRunner(dash, { id: "A", pace: 1, dashTimeS: 4.5 }, 2250);
    // still accelerating at half time, so less than half the distance is covered
    expect(mid.progress).toBeGreaterThan(0.3);
    expect(mid.progress).toBeLessThan(0.5);
    expect(mid.movement).toBe("Sprint");
    const end = sampleRunner(dash, { id: "A", pace: 1, dashTimeS: 4.5 }, 5000);
    expect(end.done).toBe(true);
  });
});

describe("race ranking", () => {
  it("picks the faster runner and reports the gap", () => {
    const r = runRace(dash, [
      { id: "A", pace: 1, dashTimeS: 4.6 },
      { id: "B", pace: 1, dashTimeS: 4.45 },
    ]);
    expect(r.winnerId).toBe("B");
    expect(r.tie).toBe(false);
    expect(r.order[0].id).toBe("B");
    expect(r.order[1].gapMs).toBeCloseTo(150, 3);
    expect(r.order[1].place).toBe(2);
  });

  it("calls a photo-finish tie inside the window", () => {
    const r = rankRace([
      { id: "A", ms: 4500 },
      { id: "B", ms: 4500 + TIE_WINDOW_MS - 1 },
    ]);
    expect(r.tie).toBe(true);
    expect(r.winnerId).toBeNull();
    expect(r.order.every((o) => o.place === 1)).toBe(true);
  });

  it("handles a single runner and an empty field", () => {
    expect(rankRace([{ id: "A", ms: 5000 }]).winnerId).toBe("A");
    expect(rankRace([]).winnerId).toBeNull();
  });

  it("cone-drill race uses pace", () => {
    const r = runRace(proAgility, [
      { id: "A", pace: 1.1, dashTimeS: 5 },
      { id: "B", pace: 0.9, dashTimeS: 5 },
    ]);
    expect(r.winnerId).toBe("A");
    expect(finishMs(proAgility, { id: "A", pace: 1.1, dashTimeS: 5 })).toBeLessThan(finishMs(proAgility, { id: "B", pace: 0.9, dashTimeS: 5 }));
  });
});

describe("formatTime", () => {
  it("formats ms as seconds with 2 decimals", () => {
    expect(formatTime(4520)).toBe("4.52");
    expect(formatTime(0)).toBe("0.00");
  });
});
