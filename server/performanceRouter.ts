import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { performanceTests, type PerformanceTest } from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";

// ─── NFL COMBINE BENCHMARKS ───────────────────────────────────────────────────
// Source: NFL Combine historical averages by position group
export const NFL_BENCHMARKS = {
  forty_yard_dash: {
    QB:  { elite: 4.50, good: 4.65, average: 4.80, unit: "s", label: "40-Yard Dash" },
    RB:  { elite: 4.38, good: 4.50, average: 4.60, unit: "s", label: "40-Yard Dash" },
    WR:  { elite: 4.35, good: 4.45, average: 4.55, unit: "s", label: "40-Yard Dash" },
    TE:  { elite: 4.50, good: 4.65, average: 4.75, unit: "s", label: "40-Yard Dash" },
    OL:  { elite: 4.90, good: 5.05, average: 5.20, unit: "s", label: "40-Yard Dash" },
    DL:  { elite: 4.65, good: 4.80, average: 4.95, unit: "s", label: "40-Yard Dash" },
    LB:  { elite: 4.45, good: 4.58, average: 4.70, unit: "s", label: "40-Yard Dash" },
    DB:  { elite: 4.35, good: 4.45, average: 4.55, unit: "s", label: "40-Yard Dash" },
    K:   { elite: 4.70, good: 4.85, average: 5.00, unit: "s", label: "40-Yard Dash" },
  },
  shuttle_5_10_5: {
    QB:  { elite: 4.10, good: 4.25, average: 4.40, unit: "s", label: "5-10-5 Shuttle" },
    RB:  { elite: 3.95, good: 4.10, average: 4.25, unit: "s", label: "5-10-5 Shuttle" },
    WR:  { elite: 3.95, good: 4.10, average: 4.25, unit: "s", label: "5-10-5 Shuttle" },
    TE:  { elite: 4.10, good: 4.25, average: 4.40, unit: "s", label: "5-10-5 Shuttle" },
    OL:  { elite: 4.50, good: 4.70, average: 4.90, unit: "s", label: "5-10-5 Shuttle" },
    DL:  { elite: 4.30, good: 4.50, average: 4.70, unit: "s", label: "5-10-5 Shuttle" },
    LB:  { elite: 4.05, good: 4.20, average: 4.35, unit: "s", label: "5-10-5 Shuttle" },
    DB:  { elite: 3.95, good: 4.10, average: 4.25, unit: "s", label: "5-10-5 Shuttle" },
    K:   { elite: 4.30, good: 4.50, average: 4.70, unit: "s", label: "5-10-5 Shuttle" },
  },
  short_shuttle: {
    QB:  { elite: 6.80, good: 7.00, average: 7.20, unit: "s", label: "L-Drill (3-Cone)" },
    RB:  { elite: 6.55, good: 6.75, average: 6.95, unit: "s", label: "L-Drill (3-Cone)" },
    WR:  { elite: 6.55, good: 6.75, average: 6.95, unit: "s", label: "L-Drill (3-Cone)" },
    TE:  { elite: 6.80, good: 7.00, average: 7.20, unit: "s", label: "L-Drill (3-Cone)" },
    OL:  { elite: 7.50, good: 7.80, average: 8.10, unit: "s", label: "L-Drill (3-Cone)" },
    DL:  { elite: 7.00, good: 7.25, average: 7.50, unit: "s", label: "L-Drill (3-Cone)" },
    LB:  { elite: 6.70, good: 6.90, average: 7.10, unit: "s", label: "L-Drill (3-Cone)" },
    DB:  { elite: 6.55, good: 6.75, average: 6.95, unit: "s", label: "L-Drill (3-Cone)" },
    K:   { elite: 7.00, good: 7.25, average: 7.50, unit: "s", label: "L-Drill (3-Cone)" },
  },
  vertical_jump: {
    QB:  { elite: 36, good: 32, average: 28, unit: "in", label: "Vertical Jump" },
    RB:  { elite: 40, good: 36, average: 32, unit: "in", label: "Vertical Jump" },
    WR:  { elite: 42, good: 38, average: 34, unit: "in", label: "Vertical Jump" },
    TE:  { elite: 38, good: 34, average: 30, unit: "in", label: "Vertical Jump" },
    OL:  { elite: 30, good: 26, average: 22, unit: "in", label: "Vertical Jump" },
    DL:  { elite: 34, good: 30, average: 26, unit: "in", label: "Vertical Jump" },
    LB:  { elite: 38, good: 34, average: 30, unit: "in", label: "Vertical Jump" },
    DB:  { elite: 40, good: 36, average: 32, unit: "in", label: "Vertical Jump" },
    K:   { elite: 34, good: 30, average: 26, unit: "in", label: "Vertical Jump" },
  },
  broad_jump: {
    QB:  { elite: 122, good: 114, average: 106, unit: "in", label: "Broad Jump" },
    RB:  { elite: 130, good: 122, average: 114, unit: "in", label: "Broad Jump" },
    WR:  { elite: 132, good: 124, average: 116, unit: "in", label: "Broad Jump" },
    TE:  { elite: 124, good: 116, average: 108, unit: "in", label: "Broad Jump" },
    OL:  { elite: 106, good: 98,  average: 90,  unit: "in", label: "Broad Jump" },
    DL:  { elite: 114, good: 106, average: 98,  unit: "in", label: "Broad Jump" },
    LB:  { elite: 124, good: 116, average: 108, unit: "in", label: "Broad Jump" },
    DB:  { elite: 130, good: 122, average: 114, unit: "in", label: "Broad Jump" },
    K:   { elite: 114, good: 106, average: 98,  unit: "in", label: "Broad Jump" },
  },
} as const;

export type TestType = "forty_yard_dash" | "shuttle_5_10_5" | "short_shuttle" | "vertical_jump" | "broad_jump";
export type NFLPosition = "QB" | "RB" | "WR" | "TE" | "OL" | "DL" | "LB" | "DB" | "K";

/** Calculate percentile rank vs NFL Combine average for a given test + position */
export function calcPercentile(testType: TestType, position: NFLPosition, value: number): number {
  const bench = NFL_BENCHMARKS[testType]?.[position];
  if (!bench) return 50;
  const isTimeBased = testType !== "vertical_jump" && testType !== "broad_jump";
  if (isTimeBased) {
    // Lower is better for time-based tests
    if (value <= bench.elite) return 95;
    if (value <= bench.good) return 75;
    if (value <= bench.average) return 50;
    return Math.max(5, 50 - ((value - bench.average) / bench.average) * 100);
  } else {
    // Higher is better for jump tests
    if (value >= bench.elite) return 95;
    if (value >= bench.good) return 75;
    if (value >= bench.average) return 50;
    return Math.max(5, 50 - ((bench.average - value) / bench.average) * 100);
  }
}

/** Format ms to seconds string e.g. 4567 → "4.567" */
export function msToSeconds(ms: number): string {
  return (ms / 1000).toFixed(3);
}

/** Format inches to feet+inches string e.g. 122 → "10'2\"" */
export function inchesToFeetInches(inches: number): string {
  const ft = Math.floor(inches / 12);
  const rem = inches % 12;
  return `${ft}'${rem}"`;
}

// ─── ROUTER ───────────────────────────────────────────────────────────────────
export const performanceRouter = router({
  /** Get NFL Combine benchmarks for all positions */
  getBenchmarks: publicProcedure.query(() => {
    return NFL_BENCHMARKS;
  }),

  /** Save a performance test result */
  saveTest: publicProcedure
    .input(z.object({
      testType: z.enum(["forty_yard_dash", "shuttle_5_10_5", "short_shuttle", "vertical_jump", "broad_jump"]),
      primaryValue: z.number().int().positive(),
      split1Ms: z.number().int().positive().optional(),
      split2Ms: z.number().int().positive().optional(),
      reactionTimeMs: z.number().int().positive().optional(),
      position: z.string().max(32).optional(),
      unit: z.enum(["inches", "cm", "ms"]).default("ms"),
      notes: z.string().max(500).optional(),
      userOpenId: z.string().max(64).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Check if this is a personal record for this user + test type
      let isPR: "yes" | "no" = "yes";
      if (input.userOpenId) {
        const existing = await db
          .select()
          .from(performanceTests)
          .where(
            and(
              eq(performanceTests.userOpenId, input.userOpenId),
              eq(performanceTests.testType, input.testType)
            )
          )
          .orderBy(desc(performanceTests.createdAt));

        if (existing.length > 0) {
          const isTimeBased = input.testType !== "vertical_jump" && input.testType !== "broad_jump";
          const bestPrevious = isTimeBased
            ? Math.min(...existing.map((t: PerformanceTest) => t.primaryValue))
            : Math.max(...existing.map((t: PerformanceTest) => t.primaryValue));
          isPR = isTimeBased
            ? (input.primaryValue < bestPrevious ? "yes" : "no")
            : (input.primaryValue > bestPrevious ? "yes" : "no");
        }
      }

      const [result] = await db.insert(performanceTests).values({
        ...input,
        isPR,
      }).$returningId();

      return { id: result.id, isPR };
    }),

  /** Get test history for a user or session */
  getHistory: publicProcedure
    .input(z.object({
      userOpenId: z.string().max(64).optional(),
      testType: z.enum(["forty_yard_dash", "shuttle_5_10_5", "short_shuttle", "vertical_jump", "broad_jump"]).optional(),
      limit: z.number().int().min(1).max(100).default(20),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const conditions = [];
      if (input.userOpenId) conditions.push(eq(performanceTests.userOpenId, input.userOpenId));
      if (input.testType) conditions.push(eq(performanceTests.testType, input.testType));

      const rows = await db
        .select()
        .from(performanceTests)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(performanceTests.createdAt))
        .limit(input.limit);

      return rows;
    }),

  /** Get personal records for a user (best result per test type) */
  getPersonalRecords: publicProcedure
    .input(z.object({
      userOpenId: z.string().max(64),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return {};

      const all = await db
        .select()
        .from(performanceTests)
        .where(eq(performanceTests.userOpenId, input.userOpenId))
        .orderBy(desc(performanceTests.createdAt));

      const testTypes: TestType[] = ["forty_yard_dash", "shuttle_5_10_5", "short_shuttle", "vertical_jump", "broad_jump"];
      const prs: Record<string, PerformanceTest | null> = {};

      for (const testType of testTypes) {
        const tests = all.filter((t: PerformanceTest) => t.testType === testType);
        if (tests.length === 0) { prs[testType] = null; continue; }
        const isTimeBased = testType !== "vertical_jump" && testType !== "broad_jump";
        prs[testType] = isTimeBased
          ? tests.reduce((best: PerformanceTest, t: PerformanceTest) => t.primaryValue < best.primaryValue ? t : best)
          : tests.reduce((best: PerformanceTest, t: PerformanceTest) => t.primaryValue > best.primaryValue ? t : best);
      }

      return prs;
    }),

  /** Delete a test result */
  deleteTest: publicProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(performanceTests).where(eq(performanceTests.id, input.id));
      return { success: true };
    }),

  /** Get stats summary for a user */
  getStats: publicProcedure
    .input(z.object({ userOpenId: z.string().max(64) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { totalTests: 0, prCount: 0, testTypes: [] as string[] };

      const all = await db
        .select()
        .from(performanceTests)
        .where(eq(performanceTests.userOpenId, input.userOpenId));

      const prCount = all.filter((t: PerformanceTest) => t.isPR === "yes").length;
      const testTypeSet = new Set(all.map((t: PerformanceTest) => t.testType));
      const testTypes = Array.from(testTypeSet);

      return {
        totalTests: all.length,
        prCount,
        testTypes,
      };
    }),
});
