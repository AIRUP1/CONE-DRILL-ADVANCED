// ============================================================
// socialLinksRouter -- tRPC procedures for social video links
// Handles: save, list, delete, update for YouTube/TikTok/Instagram links
// ============================================================
import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { socialVideoLinks } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const socialLinksRouter = router({
  // -- 1. Save a new social video link --------------------------
  saveLink: publicProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        url: z.string().url(),
        platform: z.string().max(32).default("unknown"),
        platformVideoId: z.string().max(256).optional(),
        embedUrl: z.string().url().optional().nullable(),
        thumbnailUrl: z.string().url().optional().nullable(),
        sport: z.string().max(64).optional().nullable(),
        drillName: z.string().max(128).optional().nullable(),
        notes: z.string().optional().nullable(),
        trainerName: z.string().max(128).optional().nullable(),
        saverOpenId: z.string().max(64).optional().nullable(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const [result] = await db.insert(socialVideoLinks).values({
        title: input.title,
        url: input.url,
        platform: input.platform,
        platformVideoId: input.platformVideoId ?? null,
        embedUrl: input.embedUrl ?? null,
        thumbnailUrl: input.thumbnailUrl ?? null,
        sport: input.sport ?? null,
        drillName: input.drillName ?? null,
        notes: input.notes ?? null,
        trainerName: input.trainerName ?? null,
        saverOpenId: input.saverOpenId ?? null,
      });

      return { success: true, id: (result as { insertId?: number })?.insertId };
    }),

  // -- 2. List all saved links (with optional filters) ----------
  listLinks: publicProcedure
    .input(
      z.object({
        platform: z.string().optional(),
        sport: z.string().optional(),
        drillName: z.string().optional(),
        limit: z.number().min(1).max(200).default(100),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { links: [] };

      const rows = await db
        .select()
        .from(socialVideoLinks)
        .orderBy(desc(socialVideoLinks.createdAt))
        .limit(input?.limit ?? 100);

      const filtered = rows.filter((r) => {
        if (input?.platform && r.platform !== input.platform) return false;
        if (input?.sport && r.sport !== input.sport) return false;
        if (input?.drillName && r.drillName !== input.drillName) return false;
        return true;
      });

      return { links: filtered };
    }),

  // -- 3. Update a saved link's metadata ------------------------
  updateLink: publicProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        sport: z.string().optional().nullable(),
        drillName: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
        trainerName: z.string().optional().nullable(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updateData: Record<string, string | null | undefined> = {};
      if (updates.title !== undefined) updateData.title = updates.title;
      if (updates.sport !== undefined) updateData.sport = updates.sport;
      if (updates.drillName !== undefined) updateData.drillName = updates.drillName;
      if (updates.notes !== undefined) updateData.notes = updates.notes;
      if (updates.trainerName !== undefined) updateData.trainerName = updates.trainerName;

      await db.update(socialVideoLinks).set(updateData).where(eq(socialVideoLinks.id, id));
      return { success: true };
    }),

  // -- 4. Delete a saved link ------------------------------------
  deleteLink: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db.delete(socialVideoLinks).where(eq(socialVideoLinks.id, input.id));
      return { success: true };
    }),
});
