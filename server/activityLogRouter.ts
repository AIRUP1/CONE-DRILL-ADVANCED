/**
 * Activity Log & Auth Log Router
 *
 * Procedures:
 *   logActivity        – protected, log a user action
 *   listMyActivity     – protected, paginated list of caller's activity
 *   getMyStats         – protected, summary stats for caller
 *   exportMyActivity   – protected, returns all activity as JSON for CSV export
 *
 *   listAllActivity    – admin, paginated list of all users' activity
 *   getGlobalStats     – admin, platform-wide activity stats
 *   getAuthLogs        – admin, paginated auth log with filters
 *   getAuthStats       – admin, auth event counts and suspicious activity
 *   clearOldLogs       – admin, delete logs older than N days
 *
 *   logAuthEvent       – internal helper (called from googleOAuth.ts)
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { desc, eq, and, gte, like, sql } from "drizzle-orm";
import { protectedProcedure, publicProcedure } from "./_core/trpc";
import { router } from "./_core/trpc";
import { getDb } from "./db";
import { activityLog, authLog, users } from "../drizzle/schema";

// ─── Category / Action Enums ──────────────────────────────────────────────────

export const ACTIVITY_CATEGORIES = [
  "auth", "drills", "workouts", "programs", "exercises",
  "media", "courses", "store", "video", "other",
] as const;

export type ActivityCategory = typeof ACTIVITY_CATEGORIES[number];

// ─── Helper: log activity (callable from other routers) ───────────────────────

export async function logActivity(opts: {
  userOpenId: string;
  category: ActivityCategory;
  action: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}) {
  try {
    const db = await getDb();
    if (!db) return;
    await db.insert(activityLog).values({
      userOpenId: opts.userOpenId,
      category: opts.category,
      action: opts.action,
      metadata: opts.metadata ? JSON.stringify(opts.metadata) : null,
      ipAddress: opts.ipAddress || null,
      userAgent: opts.userAgent || null,
    } as any);
  } catch {
    // Non-fatal — never block the main request
  }
}

// ─── Helper: log auth event (callable from googleOAuth.ts) ───────────────────

export async function logAuthEvent(opts: {
  userOpenId?: string;
  userEmail?: string;
  event: "login" | "logout" | "login_failed" | "token_refresh" | "account_linked" | "signup";
  provider: "google" | "manus" | "email" | "unknown";
  success: "yes" | "no";
  errorMessage?: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  try {
    const db = await getDb();
    if (!db) return;
    await db.insert(authLog).values({
      userOpenId: opts.userOpenId || null,
      userEmail: opts.userEmail || null,
      event: opts.event,
      provider: opts.provider,
      success: opts.success,
      errorMessage: opts.errorMessage || null,
      ipAddress: opts.ipAddress || null,
      userAgent: opts.userAgent || null,
    } as any);
  } catch {
    // Non-fatal
  }
}

// ─── Admin middleware ─────────────────────────────────────────────────────────

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Admin only" });
  return next({ ctx });
});

// ─── Router ───────────────────────────────────────────────────────────────────

export const activityLogRouter = router({

  // ── Log an activity (called from frontend on key user actions) ──────────────
  logActivity: protectedProcedure
    .input(z.object({
      category: z.enum(ACTIVITY_CATEGORIES),
      action: z.string().min(1).max(128),
      metadata: z.record(z.string(), z.unknown()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const ip = (ctx.req as any)?.ip || (ctx.req as any)?.headers?.["x-forwarded-for"] || null;
      const ua = (ctx.req as any)?.headers?.["user-agent"] || null;
      await db.insert(activityLog).values({
        userOpenId: ctx.user.openId,
        category: input.category,
        action: input.action,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
        ipAddress: ip,
        userAgent: ua,
      } as any);
      return { success: true };
    }),

  // ── List caller's own activity ───────────────────────────────────────────────
  listMyActivity: protectedProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(100).default(20),
      category: z.enum(ACTIVITY_CATEGORIES).optional(),
      search: z.string().optional(),
      fromDate: z.string().optional(), // ISO date string
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const offset = (input.page - 1) * input.limit;

      const conditions: any[] = [eq(activityLog.userOpenId, ctx.user.openId)];
      if (input.category) conditions.push(eq(activityLog.category, input.category));
      if (input.search) conditions.push(like(activityLog.action, `%${input.search}%`));
      if (input.fromDate) conditions.push(gte(activityLog.createdAt, new Date(input.fromDate)));

      const rows = await db.select()
        .from(activityLog)
        .where(and(...conditions))
        .orderBy(desc(activityLog.createdAt))
        .limit(input.limit)
        .offset(offset);

      const [{ total }] = await db.select({ total: sql<number>`count(*)` })
        .from(activityLog)
        .where(and(...conditions));

      return {
        logs: rows.map(r => ({ ...r, metadata: r.metadata ? JSON.parse(r.metadata) : {} })),
        total,
        page: input.page,
        limit: input.limit,
      };
    }),

  // ── Caller's activity stats ──────────────────────────────────────────────────
  getMyStats: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [{ total }] = await db.select({ total: sql<number>`count(*)` })
        .from(activityLog)
        .where(eq(activityLog.userOpenId, ctx.user.openId));

      // Category breakdown
      const categoryBreakdown = await db.select({
        category: activityLog.category,
        count: sql<number>`count(*)`,
      })
        .from(activityLog)
        .where(eq(activityLog.userOpenId, ctx.user.openId))
        .groupBy(activityLog.category);

      // Most recent activity
      const [latest] = await db.select()
        .from(activityLog)
        .where(eq(activityLog.userOpenId, ctx.user.openId))
        .orderBy(desc(activityLog.createdAt))
        .limit(1);

      // Activity last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const [{ recentCount }] = await db.select({ recentCount: sql<number>`count(*)` })
        .from(activityLog)
        .where(and(
          eq(activityLog.userOpenId, ctx.user.openId),
          gte(activityLog.createdAt, sevenDaysAgo)
        ));

      // Daily counts for last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const dailyCounts = await db.select({
        date: sql<string>`DATE(createdAt)`,
        count: sql<number>`count(*)`,
      })
        .from(activityLog)
        .where(and(
          eq(activityLog.userOpenId, ctx.user.openId),
          gte(activityLog.createdAt, thirtyDaysAgo)
        ))
        .groupBy(sql`DATE(createdAt)`)
        .orderBy(sql`DATE(createdAt)`);

      return {
        total,
        recentCount,
        categoryBreakdown,
        latestAction: latest || null,
        dailyCounts,
      };
    }),

  // ── Export all activity as JSON ──────────────────────────────────────────────
  exportMyActivity: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const rows = await db.select()
        .from(activityLog)
        .where(eq(activityLog.userOpenId, ctx.user.openId))
        .orderBy(desc(activityLog.createdAt))
        .limit(5000);
      return rows.map(r => ({ ...r, metadata: r.metadata ? JSON.parse(r.metadata) : {} }));
    }),

  // ── ADMIN: list all activity ─────────────────────────────────────────────────
  listAllActivity: adminProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(100).default(50),
      category: z.enum(ACTIVITY_CATEGORIES).optional(),
      userOpenId: z.string().optional(),
      search: z.string().optional(),
      fromDate: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const offset = (input.page - 1) * input.limit;

      const conditions: any[] = [];
      if (input.category) conditions.push(eq(activityLog.category, input.category));
      if (input.userOpenId) conditions.push(eq(activityLog.userOpenId, input.userOpenId));
      if (input.search) conditions.push(like(activityLog.action, `%${input.search}%`));
      if (input.fromDate) conditions.push(gte(activityLog.createdAt, new Date(input.fromDate)));

      const whereClause = conditions.length > 1 ? and(...conditions) : conditions.length === 1 ? conditions[0] : undefined;

      const rows = await db.select({
        log: activityLog,
        userName: users.name,
        userEmail: users.email,
      })
        .from(activityLog)
        .leftJoin(users, eq(users.openId, activityLog.userOpenId))
        .where(whereClause)
        .orderBy(desc(activityLog.createdAt))
        .limit(input.limit)
        .offset(offset);

      const [{ total }] = await db.select({ total: sql<number>`count(*)` })
        .from(activityLog)
        .where(whereClause);

      return {
        logs: rows.map(r => ({
          ...r.log,
          metadata: r.log.metadata ? JSON.parse(r.log.metadata) : {},
          userName: r.userName,
          userEmail: r.userEmail,
        })),
        total,
        page: input.page,
        limit: input.limit,
      };
    }),

  // ── ADMIN: global stats ──────────────────────────────────────────────────────
  getGlobalStats: adminProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [{ total }] = await db.select({ total: sql<number>`count(*)` }).from(activityLog);

      const categoryBreakdown = await db.select({
        category: activityLog.category,
        count: sql<number>`count(*)`,
      })
        .from(activityLog)
        .groupBy(activityLog.category);

      // Active users last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const [{ activeUsers }] = await db.select({
        activeUsers: sql<number>`count(DISTINCT userOpenId)`,
      })
        .from(activityLog)
        .where(gte(activityLog.createdAt, sevenDaysAgo));

      // Daily counts last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const dailyCounts = await db.select({
        date: sql<string>`DATE(createdAt)`,
        count: sql<number>`count(*)`,
        uniqueUsers: sql<number>`count(DISTINCT userOpenId)`,
      })
        .from(activityLog)
        .where(gte(activityLog.createdAt, thirtyDaysAgo))
        .groupBy(sql`DATE(createdAt)`)
        .orderBy(sql`DATE(createdAt)`);

      // Top actions
      const topActions = await db.select({
        action: activityLog.action,
        count: sql<number>`count(*)`,
      })
        .from(activityLog)
        .groupBy(activityLog.action)
        .orderBy(desc(sql`count(*)`))
        .limit(10);

      return { total, categoryBreakdown, activeUsers, dailyCounts, topActions };
    }),

  // ── ADMIN: auth logs ─────────────────────────────────────────────────────────
  getAuthLogs: adminProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(100).default(50),
      event: z.enum(["login", "logout", "login_failed", "token_refresh", "account_linked", "signup"]).optional(),
      provider: z.enum(["google", "manus", "email", "unknown"]).optional(),
      success: z.enum(["yes", "no"]).optional(),
      userEmail: z.string().optional(),
      fromDate: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const offset = (input.page - 1) * input.limit;

      const conditions: any[] = [];
      if (input.event) conditions.push(eq(authLog.event, input.event));
      if (input.provider) conditions.push(eq(authLog.provider, input.provider));
      if (input.success) conditions.push(eq(authLog.success, input.success));
      if (input.userEmail) conditions.push(like(authLog.userEmail, `%${input.userEmail}%`));
      if (input.fromDate) conditions.push(gte(authLog.createdAt, new Date(input.fromDate)));

      const whereClause = conditions.length > 1 ? and(...conditions) : conditions.length === 1 ? conditions[0] : undefined;

      const rows = await db.select()
        .from(authLog)
        .where(whereClause)
        .orderBy(desc(authLog.createdAt))
        .limit(input.limit)
        .offset(offset);

      const [{ total }] = await db.select({ total: sql<number>`count(*)` })
        .from(authLog)
        .where(whereClause);

      return { logs: rows, total, page: input.page, limit: input.limit };
    }),

  // ── ADMIN: auth stats + suspicious activity ──────────────────────────────────
  getAuthStats: adminProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const eventCounts = await db.select({
        event: authLog.event,
        count: sql<number>`count(*)`,
      })
        .from(authLog)
        .groupBy(authLog.event);

      const providerCounts = await db.select({
        provider: authLog.provider,
        count: sql<number>`count(*)`,
      })
        .from(authLog)
        .groupBy(authLog.provider);

      // Failed logins last 24h
      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);
      const recentFailures = await db.select({
        userEmail: authLog.userEmail,
        ipAddress: authLog.ipAddress,
        count: sql<number>`count(*)`,
      })
        .from(authLog)
        .where(and(
          eq(authLog.event, "login_failed"),
          gte(authLog.createdAt, oneDayAgo)
        ))
        .groupBy(authLog.userEmail, authLog.ipAddress)
        .orderBy(desc(sql`count(*)`))
        .limit(20);

      // Suspicious IPs (5+ failures in 24h)
      const suspiciousIps = recentFailures.filter(r => r.count >= 5);

      // Daily login counts last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const dailyLogins = await db.select({
        date: sql<string>`DATE(createdAt)`,
        logins: sql<number>`SUM(CASE WHEN event = 'login' THEN 1 ELSE 0 END)`,
        signups: sql<number>`SUM(CASE WHEN event = 'signup' THEN 1 ELSE 0 END)`,
        failures: sql<number>`SUM(CASE WHEN event = 'login_failed' THEN 1 ELSE 0 END)`,
      })
        .from(authLog)
        .where(gte(authLog.createdAt, thirtyDaysAgo))
        .groupBy(sql`DATE(createdAt)`)
        .orderBy(sql`DATE(createdAt)`);

      return { eventCounts, providerCounts, recentFailures, suspiciousIps, dailyLogins };
    }),

  // ── ADMIN: clear old logs ────────────────────────────────────────────────────
  clearOldLogs: adminProcedure
    .input(z.object({ olderThanDays: z.number().min(7).max(365).default(90) }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - input.olderThanDays);
      await db.delete(activityLog).where(sql`createdAt < ${cutoff}`);
      await db.delete(authLog).where(sql`createdAt < ${cutoff}`);
      return { success: true, cutoffDate: cutoff.toISOString() };
    }),
});
