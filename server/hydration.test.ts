/**
 * Hydration & Water Tracker — Unit Tests
 */
import { describe, it, expect } from "vitest";
import { getHydrationStatus } from "./hydrationRouter";

// ─── Helper functions (replicated for testing) ────────────────────────────────

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

function calcSmartGoal(weightLbs: number, activityLevel: string): number {
  const base = Math.round(weightLbs * 0.5);
  const bonus: Record<string, number> = {
    sedentary: 0,
    moderate: 8,
    active: 16,
    athlete: 24,
  };
  return base + (bonus[activityLevel] ?? 8);
}

function ozToMl(oz: number): number {
  return Math.round(oz * 29.5735);
}

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ─── Hydration Status Tests ───────────────────────────────────────────────────

describe("getHydrationStatus", () => {
  it("returns Dehydrated for pct < 25", () => {
    expect(getHydrationStatus(0).label).toBe("Dehydrated");
    expect(getHydrationStatus(10).label).toBe("Dehydrated");
    expect(getHydrationStatus(24).label).toBe("Dehydrated");
  });

  it("returns red color for Dehydrated", () => {
    expect(getHydrationStatus(0).color).toBe("#ef4444");
  });

  it("returns Low for pct 25–49", () => {
    expect(getHydrationStatus(25).label).toBe("Low");
    expect(getHydrationStatus(49).label).toBe("Low");
  });

  it("returns orange color for Low", () => {
    expect(getHydrationStatus(30).color).toBe("#f97316");
  });

  it("returns Getting There for pct 50–74", () => {
    expect(getHydrationStatus(50).label).toBe("Getting There");
    expect(getHydrationStatus(74).label).toBe("Getting There");
  });

  it("returns Good for pct 75–99", () => {
    expect(getHydrationStatus(75).label).toBe("Good");
    expect(getHydrationStatus(99).label).toBe("Good");
  });

  it("returns green color for Good", () => {
    expect(getHydrationStatus(80).color).toBe("#22c55e");
  });

  it("returns Optimal for pct 100–129", () => {
    expect(getHydrationStatus(100).label).toBe("Optimal");
    expect(getHydrationStatus(129).label).toBe("Optimal");
  });

  it("returns cyan color for Optimal", () => {
    expect(getHydrationStatus(100).color).toBe("#06b6d4");
  });

  it("returns Over-hydrated for pct >= 130", () => {
    expect(getHydrationStatus(130).label).toBe("Over-hydrated");
    expect(getHydrationStatus(200).label).toBe("Over-hydrated");
  });

  it("returns emoji for each status", () => {
    expect(getHydrationStatus(0).emoji).toBe("🔴");
    expect(getHydrationStatus(30).emoji).toBe("🟠");
    expect(getHydrationStatus(60).emoji).toBe("🟡");
    expect(getHydrationStatus(80).emoji).toBe("🟢");
    expect(getHydrationStatus(100).emoji).toBe("💧");
    expect(getHydrationStatus(150).emoji).toBe("⚠️");
  });
});

// ─── Smart Goal Calculator Tests ─────────────────────────────────────────────

describe("calcSmartGoal", () => {
  it("150 lbs sedentary = 75 oz", () => {
    expect(calcSmartGoal(150, "sedentary")).toBe(75);
  });

  it("150 lbs moderate = 83 oz", () => {
    expect(calcSmartGoal(150, "moderate")).toBe(83);
  });

  it("150 lbs active = 91 oz", () => {
    expect(calcSmartGoal(150, "active")).toBe(91);
  });

  it("150 lbs athlete = 99 oz", () => {
    expect(calcSmartGoal(150, "athlete")).toBe(99);
  });

  it("200 lbs athlete = 124 oz", () => {
    expect(calcSmartGoal(200, "athlete")).toBe(124);
  });

  it("100 lbs sedentary = 50 oz", () => {
    expect(calcSmartGoal(100, "sedentary")).toBe(50);
  });

  it("unknown activity level defaults to +8 oz bonus", () => {
    expect(calcSmartGoal(150, "unknown")).toBe(83);
  });

  it("base is always weight × 0.5 rounded", () => {
    expect(calcSmartGoal(175, "sedentary")).toBe(88); // 175 * 0.5 = 87.5 → 88
  });
});

// ─── Unit Conversion Tests ────────────────────────────────────────────────────

describe("ozToMl", () => {
  it("8 oz = 237 ml", () => {
    expect(ozToMl(8)).toBe(237);
  });

  it("16 oz = 473 ml", () => {
    expect(ozToMl(16)).toBe(473);
  });

  it("64 oz = 1893 ml", () => {
    expect(ozToMl(64)).toBe(1893);
  });

  it("1 oz = 30 ml", () => {
    expect(ozToMl(1)).toBe(30);
  });

  it("0 oz = 0 ml", () => {
    expect(ozToMl(0)).toBe(0);
  });
});

// ─── Timer Format Tests ───────────────────────────────────────────────────────

describe("formatTime", () => {
  it("formats 0 ms as 0:00", () => {
    expect(formatTime(0)).toBe("0:00");
  });

  it("formats 60000 ms as 1:00", () => {
    expect(formatTime(60_000)).toBe("1:00");
  });

  it("formats 90000 ms as 1:30", () => {
    expect(formatTime(90_000)).toBe("1:30");
  });

  it("formats 1800000 ms as 30:00", () => {
    expect(formatTime(1_800_000)).toBe("30:00");
  });

  it("formats 3600000 ms as 60:00", () => {
    expect(formatTime(3_600_000)).toBe("60:00");
  });

  it("clamps negative ms to 0:00", () => {
    expect(formatTime(-5000)).toBe("0:00");
  });

  it("pads seconds with leading zero", () => {
    expect(formatTime(65_000)).toBe("1:05");
  });
});

// ─── Date Helper Tests ────────────────────────────────────────────────────────

describe("startOfDay / endOfDay", () => {
  it("startOfDay sets hours to 00:00:00.000 UTC", () => {
    const d = new Date("2026-05-18T15:30:00Z");
    const start = startOfDay(d);
    expect(start.getUTCHours()).toBe(0);
    expect(start.getUTCMinutes()).toBe(0);
    expect(start.getUTCSeconds()).toBe(0);
    expect(start.getUTCMilliseconds()).toBe(0);
  });

  it("endOfDay sets hours to 23:59:59.999 UTC", () => {
    const d = new Date("2026-05-18T08:00:00Z");
    const end = endOfDay(d);
    expect(end.getUTCHours()).toBe(23);
    expect(end.getUTCMinutes()).toBe(59);
    expect(end.getUTCSeconds()).toBe(59);
    expect(end.getUTCMilliseconds()).toBe(999);
  });

  it("startOfDay does not mutate the original date", () => {
    const d = new Date("2026-05-18T12:00:00Z");
    const original = d.getTime();
    startOfDay(d);
    expect(d.getTime()).toBe(original);
  });

  it("endOfDay does not mutate the original date", () => {
    const d = new Date("2026-05-18T12:00:00Z");
    const original = d.getTime();
    endOfDay(d);
    expect(d.getTime()).toBe(original);
  });

  it("startOfDay is before endOfDay for same date", () => {
    const d = new Date();
    expect(startOfDay(d).getTime()).toBeLessThan(endOfDay(d).getTime());
  });
});

// ─── Intake Validation Tests ──────────────────────────────────────────────────

describe("Intake validation rules", () => {
  const validateAmount = (oz: number) => oz >= 1 && oz <= 128;

  it("1 oz is valid minimum", () => {
    expect(validateAmount(1)).toBe(true);
  });

  it("128 oz is valid maximum", () => {
    expect(validateAmount(128)).toBe(true);
  });

  it("0 oz is invalid", () => {
    expect(validateAmount(0)).toBe(false);
  });

  it("129 oz is invalid", () => {
    expect(validateAmount(129)).toBe(false);
  });

  it("typical 8 oz glass is valid", () => {
    expect(validateAmount(8)).toBe(true);
  });

  it("typical 24 oz bottle is valid", () => {
    expect(validateAmount(24)).toBe(true);
  });
});

// ─── Settings Validation Tests ────────────────────────────────────────────────

describe("Settings validation rules", () => {
  const validateGoal = (oz: number) => oz >= 16 && oz <= 256;
  const validateWeight = (lbs: number) => lbs >= 50 && lbs <= 500;
  const validateInterval = (min: number) => min >= 10 && min <= 180;

  it("daily goal 16 oz is valid minimum", () => {
    expect(validateGoal(16)).toBe(true);
  });

  it("daily goal 256 oz is valid maximum", () => {
    expect(validateGoal(256)).toBe(true);
  });

  it("daily goal 64 oz (default) is valid", () => {
    expect(validateGoal(64)).toBe(true);
  });

  it("weight 50 lbs is valid minimum", () => {
    expect(validateWeight(50)).toBe(true);
  });

  it("weight 500 lbs is valid maximum", () => {
    expect(validateWeight(500)).toBe(true);
  });

  it("reminder interval 10 min is valid minimum", () => {
    expect(validateInterval(10)).toBe(true);
  });

  it("reminder interval 180 min is valid maximum", () => {
    expect(validateInterval(180)).toBe(true);
  });

  it("reminder interval 30 min (default) is valid", () => {
    expect(validateInterval(30)).toBe(true);
  });
});

// ─── History Aggregation Tests ────────────────────────────────────────────────

describe("History aggregation logic", () => {
  const mockEntries = [
    { loggedAt: new Date("2026-05-12T10:00:00Z"), amountOz: 8 },
    { loggedAt: new Date("2026-05-12T14:00:00Z"), amountOz: 16 },
    { loggedAt: new Date("2026-05-13T09:00:00Z"), amountOz: 12 },
    { loggedAt: new Date("2026-05-14T11:00:00Z"), amountOz: 24 },
    { loggedAt: new Date("2026-05-14T16:00:00Z"), amountOz: 8 },
  ];

  it("groups entries by date correctly", () => {
    const byDate: Record<string, number> = {};
    for (const row of mockEntries) {
      const key = row.loggedAt.toISOString().split("T")[0];
      byDate[key] = (byDate[key] ?? 0) + row.amountOz;
    }
    expect(byDate["2026-05-12"]).toBe(24);
    expect(byDate["2026-05-13"]).toBe(12);
    expect(byDate["2026-05-14"]).toBe(32);
  });

  it("calculates total oz correctly", () => {
    const total = mockEntries.reduce((s, r) => s + r.amountOz, 0);
    expect(total).toBe(68);
  });

  it("calculates pct of goal correctly", () => {
    const total = 68;
    const goal = 64;
    const pct = Math.round((total / goal) * 100);
    expect(pct).toBe(106);
  });

  it("remaining is 0 when goal is exceeded", () => {
    const remaining = Math.max(0, 64 - 68);
    expect(remaining).toBe(0);
  });

  it("remaining is correct when below goal", () => {
    const remaining = Math.max(0, 64 - 40);
    expect(remaining).toBe(24);
  });
});
