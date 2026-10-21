/**
 * Hydration & Water Tracker Router
 * Provides: log intake, get today's log, 7-day history, upsert settings, stats
 */
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { hydrationLog, hydrationSettings } from "../drizzle/schema";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Start of a UTC day (midnight) */
function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/** End of a UTC day (23:59:59.999) */
function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

/** N days ago from now */
function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Smart daily goal calculator:
 * Base: weight (lbs) × 0.5 oz
 * Activity bonus: sedentary +0, moderate +8, active +16, athlete +24
 */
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

/**
 * Hydration status label based on percentage of daily goal consumed.
 */
export function getHydrationStatus(pct: number): {
  label: string;
  color: string;
  emoji: string;
} {
  if (pct < 25) return { label: "Dehydrated", color: "#ef4444", emoji: "🔴" };
  if (pct < 50) return { label: "Low", color: "#f97316", emoji: "🟠" };
  if (pct < 75) return { label: "Getting There", color: "#eab308", emoji: "🟡" };
  if (pct < 100) return { label: "Good", color: "#22c55e", emoji: "🟢" };
  if (pct < 130) return { label: "Optimal", color: "#06b6d4", emoji: "💧" };
  return { label: "Over-hydrated", color: "#8b5cf6", emoji: "⚠️" };
}

// ─── Default settings ─────────────────────────────────────────────────────────

const DEFAULT_SETTINGS = {
  dailyGoalOz: 64,
  weightLbs: 150,
  activityLevel: "moderate" as const,
  reminderIntervalMin: 30,
  notificationsEnabled: "no" as const,
  unit: "oz" as const,
};

// ─── Router ───────────────────────────────────────────────────────────────────

export const hydrationRouter = router({
  /**
   * Get the current user's hydration settings (or defaults if none saved).
   */
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { ...DEFAULT_SETTINGS, smartGoalOz: calcSmartGoal(DEFAULT_SETTINGS.weightLbs, DEFAULT_SETTINGS.activityLevel), isDefault: true };
    const rows = await db
      .select()
      .from(hydrationSettings)
      .where(eq(hydrationSettings.userOpenId, ctx.user.openId))
      .limit(1);

    if (rows.length === 0) {
      return {
        ...DEFAULT_SETTINGS,
        smartGoalOz: calcSmartGoal(DEFAULT_SETTINGS.weightLbs, DEFAULT_SETTINGS.activityLevel),
        isDefault: true,
      };
    }

    const s = rows[0];
    return {
      ...s,
      smartGoalOz: calcSmartGoal(s.weightLbs, s.activityLevel),
      isDefault: false,
    };
  }),

  /**
   * Upsert hydration settings for the current user.
   */
  upsertSettings: protectedProcedure
    .input(
      z.object({
        dailyGoalOz: z.number().int().min(16).max(256).optional(),
        weightLbs: z.number().int().min(50).max(500).optional(),
        activityLevel: z.enum(["sedentary", "moderate", "active", "athlete"]).optional(),
        reminderIntervalMin: z.number().int().min(10).max(180).optional(),
        notificationsEnabled: z.enum(["yes", "no"]).optional(),
        unit: z.enum(["oz", "ml"]).optional(),
        useSmartGoal: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { success: false, smartGoalOz: 64 };
      const existing = await db
        .select()
        .from(hydrationSettings)
        .where(eq(hydrationSettings.userOpenId, ctx.user.openId))
        .limit(1);

      const weightLbs = input.weightLbs ?? DEFAULT_SETTINGS.weightLbs;
      const activityLevel = input.activityLevel ?? DEFAULT_SETTINGS.activityLevel;
      let dailyGoalOz = input.dailyGoalOz ?? DEFAULT_SETTINGS.dailyGoalOz;

      if (input.useSmartGoal) {
        dailyGoalOz = calcSmartGoal(weightLbs, activityLevel);
      }

      if (existing.length === 0) {
        await db.insert(hydrationSettings).values({
          userOpenId: ctx.user.openId,
          dailyGoalOz,
          weightLbs,
          activityLevel,
          reminderIntervalMin: input.reminderIntervalMin ?? DEFAULT_SETTINGS.reminderIntervalMin,
          notificationsEnabled: input.notificationsEnabled ?? DEFAULT_SETTINGS.notificationsEnabled,
          unit: input.unit ?? DEFAULT_SETTINGS.unit,
        });
      } else {
        await db
          .update(hydrationSettings)
          .set({
            dailyGoalOz,
            weightLbs,
            activityLevel,
            reminderIntervalMin: input.reminderIntervalMin ?? existing[0].reminderIntervalMin,
            notificationsEnabled: input.notificationsEnabled ?? existing[0].notificationsEnabled,
            unit: input.unit ?? existing[0].unit,
          })
          .where(eq(hydrationSettings.userOpenId, ctx.user.openId));
      }

      return { success: true, smartGoalOz: calcSmartGoal(weightLbs, activityLevel) };
    }),

  /**
   * Log a water intake event.
   */
  logIntake: protectedProcedure
    .input(
      z.object({
        amountOz: z.number().int().min(1).max(128),
        note: z.string().max(255).optional(),
        loggedAt: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { success: false };
      await db.insert(hydrationLog).values({
        userOpenId: ctx.user.openId,
        amountOz: input.amountOz,
        note: input.note,
        loggedAt: input.loggedAt ?? new Date(),
      });
      return { success: true };
    }),

  /**
   * Get today's intake log entries for the current user.
   */
  getTodayLog: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { entries: [], totalOz: 0, goalOz: 64, pct: 0, status: getHydrationStatus(0), remaining: 64 };
    const now = new Date();
    const rows = await db
      .select()
      .from(hydrationLog)
      .where(
        and(
          eq(hydrationLog.userOpenId, ctx.user.openId),
          gte(hydrationLog.loggedAt, startOfDay(now)),
          lte(hydrationLog.loggedAt, endOfDay(now))
        )
      )
      .orderBy(desc(hydrationLog.loggedAt));

    const totalOz = rows.reduce((sum, r) => sum + r.amountOz, 0);

    // Get settings for goal
    const settingsRows = await db
      .select()
      .from(hydrationSettings)
      .where(eq(hydrationSettings.userOpenId, ctx.user.openId))
      .limit(1);

    const goalOz = settingsRows.length > 0 ? settingsRows[0].dailyGoalOz : DEFAULT_SETTINGS.dailyGoalOz;
    const pct = Math.round((totalOz / goalOz) * 100);
    const status = getHydrationStatus(pct);

    return {
      entries: rows,
      totalOz,
      goalOz,
      pct,
      status,
      remaining: Math.max(0, goalOz - totalOz),
    };
  }),

  /**
   * Delete a specific log entry.
   */
  deleteEntry: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { success: false };
      await db
        .delete(hydrationLog)
        .where(
          and(
            eq(hydrationLog.id, input.id),
            eq(hydrationLog.userOpenId, ctx.user.openId)
          )
        );
      return { success: true };
    }),

  /**
   * Get 7-day hydration history (daily totals).
   */
  getHistory: protectedProcedure
    .input(z.object({ days: z.number().int().min(3).max(30).default(7) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];
      const since = daysAgo(input.days - 1);

      const rows = await db
        .select()
        .from(hydrationLog)
        .where(
          and(
            eq(hydrationLog.userOpenId, ctx.user.openId),
            gte(hydrationLog.loggedAt, since)
          )
        )
        .orderBy(hydrationLog.loggedAt);

      // Group by date (YYYY-MM-DD in UTC)
      const byDate: Record<string, number> = {};
      for (const row of rows) {
        const key = row.loggedAt.toISOString().split("T")[0];
        byDate[key] = (byDate[key] ?? 0) + row.amountOz;
      }

      // Fill in all days even if no data
      const result: { date: string; totalOz: number }[] = [];
      for (let i = input.days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split("T")[0];
        result.push({ date: key, totalOz: byDate[key] ?? 0 });
      }

      return result;
    }),

  /**
   * Get aggregate stats for the current user.
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { totalOzAllTime: 0, totalEntries: 0, weeklyOz: 0, weeklyAvgOz: 0, streak: 0 };

    // All-time total
    const allRows = await db
      .select()
      .from(hydrationLog)
      .where(eq(hydrationLog.userOpenId, ctx.user.openId));

    const totalOzAllTime = allRows.reduce((s, r) => s + r.amountOz, 0);
    const totalEntries = allRows.length;

    // This week
    const weekRows = allRows.filter(
      (r) => r.loggedAt >= daysAgo(6)
    );
    const weeklyOz = weekRows.reduce((s, r) => s + r.amountOz, 0);
    const weeklyAvgOz = weekRows.length > 0 ? Math.round(weeklyOz / 7) : 0;

    // Streak: consecutive days with at least 1 entry
    const daySet = new Set(
      allRows.map((r) => r.loggedAt.toISOString().split("T")[0])
    );
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      if (daySet.has(key)) streak++;
      else break;
    }

    return {
      totalOzAllTime,
      totalEntries,
      weeklyOz,
      weeklyAvgOz,
      streak,
    };
  }),

  /**
   * Public: get hydration tips (no auth required).
   */
  getTips: publicProcedure.query(() => {
    return HYDRATION_TIPS;
  }),
});

// ─── Static tips data ─────────────────────────────────────────────────────────

const HYDRATION_TIPS = [
  {
    category: "Pre-Workout",
    icon: "💪",
    color: "#AAFF00",
    tips: [
      "Drink 16–20 oz of water 2–3 hours before training.",
      "Add 8 oz 20–30 minutes before starting cone drills.",
      "Avoid caffeine-heavy drinks within 1 hour of intense drills.",
      "Check urine color — pale yellow means you're well hydrated.",
    ],
  },
  {
    category: "During Workout",
    icon: "⚡",
    color: "#06b6d4",
    tips: [
      "Drink 7–10 oz every 10–20 minutes during activity.",
      "For sessions over 60 minutes, add electrolytes (sodium, potassium).",
      "Don't wait until you're thirsty — thirst signals mild dehydration.",
      "Cool water (59°F/15°C) absorbs faster than warm water.",
    ],
  },
  {
    category: "Post-Workout",
    icon: "🔄",
    color: "#f97316",
    tips: [
      "Drink 24 oz for every pound of body weight lost during exercise.",
      "Rehydrate within 30 minutes of finishing drills.",
      "Chocolate milk or a recovery drink replaces glycogen and electrolytes.",
      "Avoid alcohol post-workout — it accelerates dehydration.",
    ],
  },
  {
    category: "Daily Habits",
    icon: "📅",
    color: "#8b5cf6",
    tips: [
      "Start every morning with 16 oz of water before coffee.",
      "Eat water-rich foods: cucumber, watermelon, oranges, celery.",
      "Set a phone reminder every 30 minutes during training days.",
      "Track your intake — athletes who track drink 20% more on average.",
    ],
  },
  {
    category: "Warning Signs",
    icon: "⚠️",
    color: "#ef4444",
    tips: [
      "Dark yellow or amber urine = dehydrated, drink immediately.",
      "Muscle cramps during drills often signal electrolyte depletion.",
      "Dizziness, headache, or fatigue mid-drill = stop and hydrate.",
      "Decreased reaction time and coordination are early dehydration signs.",
    ],
  },
];
