/**
 * Notifications Router
 * Handles in-app notifications: list, unread count, create, mark-read, delete.
 * Supports both user-specific and broadcast notifications.
 */
import { z } from "zod";
import { eq, or, isNull, and, desc, sql } from "drizzle-orm";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { notifications } from "../drizzle/schema";

const NOTIFICATION_TYPES = [
  "drill_reminder",
  "training_alert",
  "team_announcement",
  "video_ready",
  "document_shared",
  "achievement",
  "system",
  "assessment_reminder",
] as const;

export const notificationsRouter = router({
  /**
   * List notifications for the current user (personal + broadcasts).
   * Returns newest first, limited to 50.
   */
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        unreadOnly: z.boolean().default(false),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const limit = input?.limit ?? 50;
      const unreadOnly = input?.unreadOnly ?? false;

      const userOpenId = ctx.user.openId;

      // Fetch notifications for this user OR broadcasts
      const rows = await db
        .select()
        .from(notifications)
        .where(
          and(
            or(
              eq(notifications.recipientOpenId, userOpenId),
              isNull(notifications.recipientOpenId)
            ),
            unreadOnly ? eq(notifications.isRead, 0) : undefined
          )
        )
        .orderBy(desc(notifications.createdAt))
        .limit(limit);

      return rows;
    }),

  /**
   * Get the unread notification count for the current user.
   */
  unreadCount: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
      if (!db) throw new Error("Database unavailable");
    const userOpenId = ctx.user.openId;

    const result = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(notifications)
      .where(
        and(
          or(
            eq(notifications.recipientOpenId, userOpenId),
            isNull(notifications.recipientOpenId)
          ),
          eq(notifications.isRead, 0)
        )
      );

    return { count: Number(result[0]?.count ?? 0) };
  }),

  /**
   * Create a new notification. Only authenticated users can create.
   * Admins can create broadcasts; regular users create personal notifications.
   */
  create: protectedProcedure
    .input(
      z.object({
        type: z.enum(NOTIFICATION_TYPES).default("system"),
        title: z.string().min(1).max(255),
        message: z.string().min(1),
        linkUrl: z.string().max(512).optional(),
        linkLabel: z.string().max(128).optional(),
        /** If null, sends to self. If provided, sends to a specific user (admin only). */
        recipientOpenId: z.string().max(64).optional(),
        /** Broadcast to all users (admin only) */
        isBroadcast: z.boolean().default(false),
        /** Schedule for future delivery (optional) */
        scheduledAt: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const senderOpenId = ctx.user.openId;

      // Only admins can broadcast or send to other users
      const isAdmin = ctx.user.role === "admin";
      const recipientOpenId =
        input.isBroadcast
          ? null
          : (input.recipientOpenId && isAdmin ? input.recipientOpenId : senderOpenId);

      const [result] = await db.insert(notifications).values({
        recipientOpenId,
        senderOpenId,
        type: input.type,
        title: input.title,
        message: input.message,
        linkUrl: input.linkUrl ?? null,
        linkLabel: input.linkLabel ?? null,
        isRead: 0,
        isBroadcast: input.isBroadcast && isAdmin ? 1 : 0,
        scheduledAt: input.scheduledAt ?? null,
      });

      return { id: (result as any).insertId as number, success: true };
    }),

  /**
   * Mark one or all notifications as read for the current user.
   */
  markRead: protectedProcedure
    .input(
      z.object({
        /** Specific notification ID, or null to mark all as read */
        id: z.number().int().positive().optional(),
      }).optional()
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const userOpenId = ctx.user.openId;

      if (input?.id) {
        // Mark a single notification as read
        await db
          .update(notifications)
          .set({ isRead: 1 })
          .where(
            and(
              eq(notifications.id, input.id),
              or(
                eq(notifications.recipientOpenId, userOpenId),
                isNull(notifications.recipientOpenId)
              )
            )
          );
      } else {
        // Mark all as read for this user
        await db
          .update(notifications)
          .set({ isRead: 1 })
          .where(
            or(
              eq(notifications.recipientOpenId, userOpenId),
              isNull(notifications.recipientOpenId)
            )
          );
      }

      return { success: true };
    }),

  /**
   * Delete a notification (only the recipient or sender can delete).
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const userOpenId = ctx.user.openId;

      await db
        .delete(notifications)
        .where(
          and(
            eq(notifications.id, input.id),
            or(
              eq(notifications.recipientOpenId, userOpenId),
              eq(notifications.senderOpenId, userOpenId)
            )
          )
        );

      return { success: true };
    }),

  /**
   * Create a system notification (self-notification for testing / quick alerts).
   * Public procedure so the landing page can trigger a "Welcome" notification.
   */
  createWelcome: publicProcedure
    .input(z.object({ recipientOpenId: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      await db.insert(notifications).values({
        recipientOpenId: input.recipientOpenId,
        senderOpenId: null,
        type: "system",
        title: "Welcome to Cone Drill Builder! 🏈",
        message:
          "Your elite training platform is ready. Explore 40+ drills, 10 field surfaces, and AI-powered video analysis.",
        linkUrl: "/simulator",
        linkLabel: "Launch Simulator",
        isRead: 0,
        isBroadcast: 0,
        scheduledAt: null,
      });

      return { success: true };
    }),
});
