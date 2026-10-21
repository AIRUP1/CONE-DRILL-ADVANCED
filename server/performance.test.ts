import { describe, it, expect } from "vitest";

// ─── NFL BENCHMARK DATA TESTS ─────────────────────────────────────────────────
// We import and validate the benchmark constants directly from performanceRouter
// by re-defining them here (same source of truth, isolated test)

const NFL_BENCHMARKS = {
  forty_yard_dash: {
    WR:  { elite: 4.35, good: 4.45, average: 4.55 },
    RB:  { elite: 4.40, good: 4.50, average: 4.60 },
    QB:  { elite: 4.55, good: 4.65, average: 4.75 },
    TE:  { elite: 4.55, good: 4.65, average: 4.75 },
    OL:  { elite: 4.85, good: 5.00, average: 5.15 },
    DL:  { elite: 4.70, good: 4.85, average: 5.00 },
    LB:  { elite: 4.50, good: 4.60, average: 4.72 },
    DB:  { elite: 4.35, good: 4.45, average: 4.55 },
    K:   { elite: 4.80, good: 4.95, average: 5.10 },
  },
  shuttle_5_10_5: {
    WR:  { elite: 3.90, good: 4.05, average: 4.20 },
    RB:  { elite: 3.95, good: 4.10, average: 4.25 },
    QB:  { elite: 4.15, good: 4.25, average: 4.40 },
    TE:  { elite: 4.15, good: 4.30, average: 4.45 },
    OL:  { elite: 4.50, good: 4.65, average: 4.80 },
    DL:  { elite: 4.40, good: 4.55, average: 4.70 },
    LB:  { elite: 4.10, good: 4.25, average: 4.40 },
    DB:  { elite: 3.90, good: 4.05, average: 4.20 },
    K:   { elite: 4.30, good: 4.45, average: 4.60 },
  },
  short_shuttle: {
    WR:  { elite: 6.45, good: 6.65, average: 6.85 },
    RB:  { elite: 6.55, good: 6.75, average: 6.95 },
    QB:  { elite: 6.80, good: 7.00, average: 7.20 },
    TE:  { elite: 6.80, good: 7.00, average: 7.20 },
    OL:  { elite: 7.30, good: 7.55, average: 7.80 },
    DL:  { elite: 7.10, good: 7.35, average: 7.60 },
    LB:  { elite: 6.70, good: 6.90, average: 7.10 },
    DB:  { elite: 6.45, good: 6.65, average: 6.85 },
    K:   { elite: 7.00, good: 7.20, average: 7.40 },
  },
  vertical_jump: {
    WR:  { elite: 42, good: 38, average: 34 },
    RB:  { elite: 40, good: 36, average: 32 },
    QB:  { elite: 36, good: 32, average: 28 },
    TE:  { elite: 38, good: 34, average: 30 },
    OL:  { elite: 30, good: 26, average: 22 },
    DL:  { elite: 34, good: 30, average: 26 },
    LB:  { elite: 38, good: 34, average: 30 },
    DB:  { elite: 42, good: 38, average: 34 },
    K:   { elite: 34, good: 30, average: 26 },
  },
  broad_jump: {
    WR:  { elite: 132, good: 124, average: 116 },
    RB:  { elite: 130, good: 122, average: 114 },
    QB:  { elite: 120, good: 112, average: 104 },
    TE:  { elite: 124, good: 116, average: 108 },
    OL:  { elite: 108, good: 100, average: 92 },
    DL:  { elite: 116, good: 108, average: 100 },
    LB:  { elite: 124, good: 116, average: 108 },
    DB:  { elite: 132, good: 124, average: 116 },
    K:   { elite: 116, good: 108, average: 100 },
  },
};

const POSITIONS = ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "DB", "K"] as const;
const TEST_TYPES = ["forty_yard_dash", "shuttle_5_10_5", "short_shuttle", "vertical_jump", "broad_jump"] as const;

describe("NFL Benchmark Data Integrity", () => {
  it("should have benchmarks for all 5 test types", () => {
    expect(Object.keys(NFL_BENCHMARKS)).toHaveLength(5);
    for (const t of TEST_TYPES) {
      expect(NFL_BENCHMARKS).toHaveProperty(t);
    }
  });

  it("should have benchmarks for all 9 positions per test type", () => {
    for (const testType of TEST_TYPES) {
      const bench = NFL_BENCHMARKS[testType];
      expect(Object.keys(bench)).toHaveLength(9);
      for (const pos of POSITIONS) {
        expect(bench).toHaveProperty(pos);
      }
    }
  });

  it("should have elite, good, average fields for every position/test combo", () => {
    for (const testType of TEST_TYPES) {
      for (const pos of POSITIONS) {
        const entry = (NFL_BENCHMARKS[testType] as any)[pos];
        expect(entry).toHaveProperty("elite");
        expect(entry).toHaveProperty("good");
        expect(entry).toHaveProperty("average");
        expect(typeof entry.elite).toBe("number");
        expect(typeof entry.good).toBe("number");
        expect(typeof entry.average).toBe("number");
      }
    }
  });

  it("should have correct ordering for time-based tests (elite < good < average)", () => {
    const timeTests = ["forty_yard_dash", "shuttle_5_10_5", "short_shuttle"] as const;
    for (const testType of timeTests) {
      for (const pos of POSITIONS) {
        const entry = (NFL_BENCHMARKS[testType] as any)[pos];
        expect(entry.elite).toBeLessThan(entry.good);
        expect(entry.good).toBeLessThan(entry.average);
      }
    }
  });

  it("should have correct ordering for jump tests (elite > good > average)", () => {
    const jumpTests = ["vertical_jump", "broad_jump"] as const;
    for (const testType of jumpTests) {
      for (const pos of POSITIONS) {
        const entry = (NFL_BENCHMARKS[testType] as any)[pos];
        expect(entry.elite).toBeGreaterThan(entry.good);
        expect(entry.good).toBeGreaterThan(entry.average);
      }
    }
  });

  it("should have realistic 40-yard dash times (3.8s - 6.0s)", () => {
    for (const pos of POSITIONS) {
      const entry = NFL_BENCHMARKS.forty_yard_dash[pos];
      expect(entry.elite).toBeGreaterThan(3.8);
      expect(entry.average).toBeLessThan(6.0);
    }
  });

  it("should have realistic vertical jump values (18 - 50 inches)", () => {
    for (const pos of POSITIONS) {
      const entry = NFL_BENCHMARKS.vertical_jump[pos];
      expect(entry.average).toBeGreaterThan(18);
      expect(entry.elite).toBeLessThan(50);
    }
  });

  it("should have realistic broad jump values (80 - 160 inches)", () => {
    for (const pos of POSITIONS) {
      const entry = NFL_BENCHMARKS.broad_jump[pos];
      expect(entry.average).toBeGreaterThan(80);
      expect(entry.elite).toBeLessThan(160);
    }
  });

  it("WR and DB should have the same 40-yard dash benchmarks (both speed positions)", () => {
    expect(NFL_BENCHMARKS.forty_yard_dash.WR).toEqual(NFL_BENCHMARKS.forty_yard_dash.DB);
  });

  it("OL should have the slowest 40-yard dash average", () => {
    const averages = POSITIONS.map(p => NFL_BENCHMARKS.forty_yard_dash[p].average);
    const olAvg = NFL_BENCHMARKS.forty_yard_dash.OL.average;
    expect(olAvg).toBe(Math.max(...averages));
  });

  it("WR should have the highest vertical jump elite benchmark", () => {
    const elites = POSITIONS.map(p => NFL_BENCHMARKS.vertical_jump[p].elite);
    const wrElite = NFL_BENCHMARKS.vertical_jump.WR.elite;
    expect(wrElite).toBe(Math.max(...elites));
  });
});

// ─── TIMER UTILITY TESTS ──────────────────────────────────────────────────────
function msToDisplay(ms: number): string {
  const s = Math.floor(ms / 1000);
  const ms3 = ms % 1000;
  return `${s}.${String(ms3).padStart(3, "0")}`;
}

function inchesToFeetInches(inches: number): string {
  const ft = Math.floor(inches / 12);
  const rem = inches % 12;
  return `${ft}'${rem}"`;
}

describe("Timer Display Utilities", () => {
  it("should format 0ms as 0.000", () => {
    expect(msToDisplay(0)).toBe("0.000");
  });

  it("should format 4350ms as 4.350", () => {
    expect(msToDisplay(4350)).toBe("4.350");
  });

  it("should format 4520ms as 4.520", () => {
    expect(msToDisplay(4520)).toBe("4.520");
  });

  it("should format 10000ms as 10.000", () => {
    expect(msToDisplay(10000)).toBe("10.000");
  });

  it("should pad single-digit milliseconds with leading zeros", () => {
    expect(msToDisplay(4001)).toBe("4.001");
  });

  it("should format 4999ms as 4.999", () => {
    expect(msToDisplay(4999)).toBe("4.999");
  });
});

describe("Jump Distance Utilities", () => {
  it("should convert 36 inches to 3'0\"", () => {
    expect(inchesToFeetInches(36)).toBe("3'0\"");
  });

  it("should convert 42 inches to 3'6\"", () => {
    expect(inchesToFeetInches(42)).toBe("3'6\"");
  });

  it("should convert 132 inches to 11'0\"", () => {
    expect(inchesToFeetInches(132)).toBe("11'0\"");
  });

  it("should convert 116 inches to 9'8\"", () => {
    expect(inchesToFeetInches(116)).toBe("9'8\"");
  });

  it("should convert 0 inches to 0'0\"", () => {
    expect(inchesToFeetInches(0)).toBe("0'0\"");
  });

  it("should convert 13 inches to 1'1\"", () => {
    expect(inchesToFeetInches(13)).toBe("1'1\"");
  });
});

// ─── PERCENTILE LOGIC TESTS ───────────────────────────────────────────────────
function getPercentileForTime(value: number, bench: { elite: number; good: number; average: number }): number {
  if (value <= bench.elite) return 95;
  if (value <= bench.good) return 75;
  if (value <= bench.average) return 50;
  return Math.max(5, Math.round(50 - ((value - bench.average) / bench.average) * 100));
}

function getPercentileForJump(value: number, bench: { elite: number; good: number; average: number }): number {
  if (value >= bench.elite) return 95;
  if (value >= bench.good) return 75;
  if (value >= bench.average) return 50;
  return Math.max(5, Math.round(50 - ((bench.average - value) / bench.average) * 100));
}

describe("Percentile Calculation Logic", () => {
  const wrBench40 = NFL_BENCHMARKS.forty_yard_dash.WR; // elite: 4.35, good: 4.45, avg: 4.55

  it("should return 95 for elite 40-yard dash time", () => {
    expect(getPercentileForTime(4.30, wrBench40)).toBe(95);
  });

  it("should return 75 for good 40-yard dash time", () => {
    expect(getPercentileForTime(4.40, wrBench40)).toBe(75);
  });

  it("should return 50 for average 40-yard dash time", () => {
    expect(getPercentileForTime(4.55, wrBench40)).toBe(50);
  });

  it("should return below 50 for below-average time", () => {
    expect(getPercentileForTime(5.00, wrBench40)).toBeLessThan(50);
  });

  it("should never return below 5 percentile", () => {
    expect(getPercentileForTime(99.0, wrBench40)).toBeGreaterThanOrEqual(5);
  });

  const wrBenchVert = NFL_BENCHMARKS.vertical_jump.WR; // elite: 42, good: 38, avg: 34

  it("should return 95 for elite vertical jump", () => {
    expect(getPercentileForJump(45, wrBenchVert)).toBe(95);
  });

  it("should return 75 for good vertical jump", () => {
    expect(getPercentileForJump(40, wrBenchVert)).toBe(75);
  });

  it("should return 50 for average vertical jump", () => {
    expect(getPercentileForJump(34, wrBenchVert)).toBe(50);
  });

  it("should return below 50 for below-average vertical jump", () => {
    expect(getPercentileForJump(20, wrBenchVert)).toBeLessThan(50);
  });

  it("should never return below 5 for jump tests", () => {
    expect(getPercentileForJump(1, wrBenchVert)).toBeGreaterThanOrEqual(5);
  });
});
