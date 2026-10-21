/**
 * promoCodeRouter.ts
 * Handles promo code and admin bypass code operations.
 *
 * Public/Protected procedures:
 *   - validateCode : Check if a code is valid (without redeeming)
 *   - redeemCode   : Redeem a code to upgrade the user's plan
 *   - myRedemptions: Get current user's redemption history
 *
 * Admin-only procedures:
 *   - createCode   : Create a new promo/bypass code
 *   - listCodes    : List all codes with usage stats
 *   - revokeCode   : Deactivate a code
 *   - deleteCode   : Permanently delete a code
 *   - getStats     : Subscription metrics overview
 *   - getRedemptions: Redemption history for a specific code
 */

import { z } from "zod";
import { eq, desc, and, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import {
  promoCodes,
  promoCodeRedemptions,
  userSubscriptions,
  users,
  subscriptions,
} from "../drizzle/schema";
import { PLAN_ORDER, getPlan, type PlanId } from "./stripeProducts";

// ─── Helpers ────────────────────────────────────────────────────────────────

function generateCode(prefix = "PROMO"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  for (let i = 0; i < 8; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${rand}`;
}

function isCodeExpired(expiresAt: number | null): boolean {
  if (!expiresAt) return false;
  return Date.now() > expiresAt;
}

function isCodeExhausted(usedCount: number, maxUses: number | null): boolean {
  if (!maxUses) return false;
  return usedCount >= maxUses;
}

/** Access codes may raise access but must never downgrade a paid plan. */
export function shouldApplyAccessPlan(existingPlan: PlanId | undefined, grantedPlan: PlanId): boolean {
  const currentPlanIdx = existingPlan ? PLAN_ORDER.indexOf(existingPlan) : -1;
  return PLAN_ORDER.indexOf(grantedPlan) >= currentPlanIdx;
}

/** Admin guard middleware */
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// ─── Router ─────────────────────────────────────────────────────────────────

export const promoCodeRouter = router({
  /**
   * Validate a code without redeeming it.
   */
  validateCode: protectedProcedure
    .input(z.object({ code: z.string().min(1).max(64) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const normalized = input.code.trim().toUpperCase();
      const rows = await db
        .select()
        .from(promoCodes)
        .where(eq(promoCodes.code, normalized))
        .limit(1);
      const code = rows[0];

      if (!code || code.isActive !== "yes") {
        return { valid: false, reason: "Code not found or inactive", plan: null };
      }
      if (isCodeExpired(code.expiresAt)) {
        return { valid: false, reason: "Code has expired", plan: null };
      }
      if (isCodeExhausted(code.usedCount, code.maxUses)) {
        return { valid: false, reason: "Code has reached its maximum uses", plan: null };
      }

      return {
        valid: true,
        reason: null,
        plan: code.plan as PlanId,
        isAdminBypass: code.isAdminBypass === "yes",
        durationDays: code.durationDays,
        description: code.description,
      };
    }),

  /**
   * Redeem a promo or admin bypass code.
   * Upgrades the user's plan in userSubscriptions.
   */
  redeemCode: protectedProcedure
    .input(z.object({ code: z.string().min(1).max(64) }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const normalized = input.code.trim().toUpperCase();
      const userOpenId = ctx.user.openId;

      // Fetch code
      const codeRows = await db
        .select()
        .from(promoCodes)
        .where(eq(promoCodes.code, normalized))
        .limit(1);
      const code = codeRows[0];

      if (!code || code.isActive !== "yes") {
        throw new TRPCError({ code: "NOT_FOUND", message: "Invalid or inactive promo code" });
      }
      if (isCodeExpired(code.expiresAt)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This code has expired" });
      }
      if (isCodeExhausted(code.usedCount, code.maxUses)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This code has reached its maximum uses" });
      }

      // Check if this user already redeemed this code
      const alreadyRows = await db
        .select()
        .from(promoCodeRedemptions)
        .where(
          and(
            eq(promoCodeRedemptions.codeId, code.id),
            eq(promoCodeRedemptions.userOpenId, userOpenId)
          )
        )
        .limit(1);
      if (alreadyRows.length > 0) {
        throw new TRPCError({ code: "CONFLICT", message: "You have already redeemed this code" });
      }

      // Calculate access expiry
      const accessExpiresAt = code.durationDays
        ? Date.now() + code.durationDays * 24 * 60 * 60 * 1000
        : null;

      const planId = code.plan as PlanId;
      const planConfig = getPlan(planId);

      // Upsert userSubscriptions to grant the plan
      const existingRows = await db
        .select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userOpenId, userOpenId))
        .limit(1);
      const existing = existingRows[0];

      if (existing) {
        if (shouldApplyAccessPlan(existing.plan as PlanId, planId)) {
          await db
            .update(userSubscriptions)
            .set({
              plan: planId,
              status: "active",
              currentPeriodEnd: accessExpiresAt ?? undefined,
              updatedAt: new Date(),
            })
            .where(eq(userSubscriptions.userOpenId, userOpenId));
        }
      } else {
        await db.insert(userSubscriptions).values({
          userOpenId,
          plan: planId,
          status: "active",
          currentPeriodEnd: accessExpiresAt ?? undefined,
          hasUsedTrial: "yes",
        });
      }

      // Keep the legacy subscription projection in sync with access-code grants.
      // Stripe billing IDs are deliberately untouched: codes grant application
      // access only and must never alter an active paid subscription or its card.
      const legacyRows = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userOpenId, userOpenId))
        .limit(1);
      const legacySubscription = legacyRows[0];

      if (!legacySubscription) {
        await db.insert(subscriptions).values({
          userOpenId,
          plan: planId,
          status: "active",
          currentPeriodEnd: accessExpiresAt ?? undefined,
          videoCredits: planConfig.videoCredits,
        });
      } else if (shouldApplyAccessPlan(legacySubscription.plan as PlanId, planId)) {
        await db
          .update(subscriptions)
          .set({
            plan: planId,
            status: "active",
            currentPeriodEnd: accessExpiresAt ?? undefined,
            videoCredits: planConfig.videoCredits,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, legacySubscription.id));
      }

      // Record the redemption
      await db.insert(promoCodeRedemptions).values({
        codeId: code.id,
        userOpenId,
        planGranted: planId,
        accessExpiresAt,
      });

      // Increment usedCount
      await db
        .update(promoCodes)
        .set({ usedCount: sql`${promoCodes.usedCount} + 1` })
        .where(eq(promoCodes.id, code.id));

      return {
        success: true,
        plan: planId,
        isAdminBypass: code.isAdminBypass === "yes",
        accessExpiresAt,
        message: `🎉 Code redeemed! Your plan has been upgraded to ${planId.toUpperCase()}.`,
      };
    }),

  /**
   * Get the current user's promo code redemption history.
   */
  myRedemptions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    const redemptions = await db
      .select()
      .from(promoCodeRedemptions)
      .where(eq(promoCodeRedemptions.userOpenId, ctx.user.openId))
      .orderBy(desc(promoCodeRedemptions.redeemedAt));

    // Attach code names
    const enriched = await Promise.all(
      redemptions.map(async (r) => {
        const codeRows = await db
          .select({ code: promoCodes.code, isAdminBypass: promoCodes.isAdminBypass })
          .from(promoCodes)
          .where(eq(promoCodes.id, r.codeId))
          .limit(1);
        const codeRow = codeRows[0];
        return {
          ...r,
          codeName: codeRow?.code ?? "UNKNOWN",
          isAdminBypass: codeRow?.isAdminBypass === "yes",
          isExpired: r.accessExpiresAt ? Date.now() > r.accessExpiresAt : false,
        };
      })
    );

    return enriched;
  }),

  // ─── Admin Procedures ────────────────────────────────────────────────────

  /**
   * Create a new promo or admin bypass code.
   */
  createCode: adminProcedure
    .input(
      z.object({
        code: z.string().min(3).max(64).optional(),
        plan: z.enum(["free", "pro", "elite"]),
        maxUses: z.number().int().positive().optional(),
        expiresInDays: z.number().int().positive().optional(),
        durationDays: z.number().int().positive().optional(),
        isAdminBypass: z.boolean().default(false),
        description: z.string().max(500).optional(),
        prefix: z.string().max(16).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const codeStr = (
        input.code ?? generateCode(input.prefix ?? (input.isAdminBypass ? "ADMIN" : "PROMO"))
      )
        .trim()
        .toUpperCase();

      // Check uniqueness
      const existing = await db
        .select({ id: promoCodes.id })
        .from(promoCodes)
        .where(eq(promoCodes.code, codeStr))
        .limit(1);
      if (existing.length > 0) {
        throw new TRPCError({ code: "CONFLICT", message: `Code "${codeStr}" already exists` });
      }

      const expiresAt = input.expiresInDays
        ? Date.now() + input.expiresInDays * 24 * 60 * 60 * 1000
        : null;

      await db.insert(promoCodes).values({
        code: codeStr,
        plan: input.plan,
        maxUses: input.maxUses ?? null,
        expiresAt,
        durationDays: input.durationDays ?? null,
        isAdminBypass: input.isAdminBypass ? "yes" : "no",
        description: input.description ?? null,
        createdBy: ctx.user.openId,
        isActive: "yes",
      });

      return { success: true, code: codeStr };
    }),

  /**
   * List all promo codes with usage stats (admin only).
   */
  listCodes: adminProcedure
    .input(
      z.object({
        filter: z.enum(["all", "active", "expired", "exhausted", "bypass"]).default("all"),
        limit: z.number().int().min(1).max(200).default(50),
        offset: z.number().int().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const all = await db
        .select()
        .from(promoCodes)
        .orderBy(desc(promoCodes.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      const filtered = all.filter((c) => {
        if (input.filter === "active")
          return c.isActive === "yes" && !isCodeExpired(c.expiresAt) && !isCodeExhausted(c.usedCount, c.maxUses);
        if (input.filter === "expired") return isCodeExpired(c.expiresAt);
        if (input.filter === "exhausted") return isCodeExhausted(c.usedCount, c.maxUses);
        if (input.filter === "bypass") return c.isAdminBypass === "yes";
        return true;
      });

      return filtered.map((c) => ({
        ...c,
        isExpired: isCodeExpired(c.expiresAt),
        isExhausted: isCodeExhausted(c.usedCount, c.maxUses),
        usagePercent: c.maxUses ? Math.round((c.usedCount / c.maxUses) * 100) : null,
      }));
    }),

  /**
   * Revoke (deactivate) a code.
   */
  revokeCode: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await db
        .update(promoCodes)
        .set({ isActive: "no", updatedAt: new Date() })
        .where(eq(promoCodes.id, input.id));
      return { success: true };
    }),

  /**
   * Permanently delete a code and its redemption history.
   */
  deleteCode: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await db.delete(promoCodeRedemptions).where(eq(promoCodeRedemptions.codeId, input.id));
      await db.delete(promoCodes).where(eq(promoCodes.id, input.id));
      return { success: true };
    }),

  /**
   * Get redemption history for a specific code (admin only).
   */
  getRedemptions: adminProcedure
    .input(z.object({ codeId: z.number().int().positive() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      return db
        .select()
        .from(promoCodeRedemptions)
        .where(eq(promoCodeRedemptions.codeId, input.codeId))
        .orderBy(desc(promoCodeRedemptions.redeemedAt))
        .limit(100);
    }),

  /**
   * Subscription metrics dashboard for admin.
   */
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    const [allSubs, allUsers, allCodes, allRedemptions] = await Promise.all([
      db.select().from(userSubscriptions),
      db.select().from(users),
      db.select().from(promoCodes),
      db.select().from(promoCodeRedemptions),
    ]);

    const planCounts: Record<string, number> = { free: 0, pro: 0, elite: 0 };
    const statusCounts: Record<string, number> = {
      trialing: 0, active: 0, past_due: 0, canceled: 0,
      incomplete: 0, incomplete_expired: 0, unpaid: 0,
    };
    let trialCount = 0;
    let activePayingCount = 0;

    for (const sub of allSubs) {
      planCounts[sub.plan] = (planCounts[sub.plan] ?? 0) + 1;
      if (sub.status) statusCounts[sub.status] = (statusCounts[sub.status] ?? 0) + 1;
      if (sub.status === "trialing") trialCount++;
      if (sub.status === "active" && sub.plan !== "free") activePayingCount++;
    }

    const MRR_BY_PLAN: Record<string, number> = { pro: 2900, elite: 7900 };
    const mrrCents = allSubs
      .filter((s) => s.status === "active")
      .reduce((sum, s) => sum + (MRR_BY_PLAN[s.plan] ?? 0), 0);

    const bypassCodeIds = new Set(
      allCodes.filter((c) => c.isAdminBypass === "yes").map((c) => c.id)
    );

    return {
      totalUsers: allUsers.length,
      totalSubscriptions: allSubs.length,
      planCounts,
      statusCounts,
      trialCount,
      activePayingCount,
      mrrCents,
      mrrFormatted: `$${(mrrCents / 100).toFixed(0)}`,
      activeCodes: allCodes.filter((c) => c.isActive === "yes").length,
      totalRedemptions: allRedemptions.length,
      bypassRedemptions: allRedemptions.filter((r) => bypassCodeIds.has(r.codeId)).length,
    };
  }),
});
