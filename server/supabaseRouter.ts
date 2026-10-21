/**
 * Supabase Router -- unified tRPC procedures backed by Supabase.
 *
 * Exposes all app capabilities through Supabase:
 *   sb.drills.*       -- custom cone drill save/load/delete
 *   sb.media.*        -- photo/video metadata sync
 *   sb.documents.*    -- coach documents save/load/delete
 *   sb.notifications.*-- notification log
 *   sb.social.*       -- social media links
 *   sb.ai.*           -- AI chat session history
 *   sb.stats          -- aggregate stats across all features
 *
 * Existing MySQL routers continue to work unchanged (dual-write strategy).
 * These procedures are additive -- they don't replace existing endpoints.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  saveDrill, listDrills, deleteDrill,
  saveMediaItem, listMediaItems, deleteMediaItem, updateMediaItem,
  saveDocument, listDocuments, deleteDocument,
  saveNotification, listNotifications, markNotificationRead,
  saveSocialLink, listSocialLinks, deleteSocialLink,
  saveAIChatSession, listAIChatSessions, getAIChatSession, deleteAIChatSession,
  getAppStats,
  stableUUID,
} from "./supabaseService";
import { storagePut } from "./storage";

// -- Helpers -------------------------------------------------------------------

function randomSuffix() {
  return Math.random().toString(36).slice(2, 8);
}

/** Get a stable owner seed from context or fall back to "anonymous". */
function getOwnerSeed(ctx: any): string {
  return ctx?.user?.openId ?? "anonymous";
}

// -- Shared input schemas ------------------------------------------------------

const ConeSchema = z.object({
  id: z.string(), x: z.number(), y: z.number(), label: z.string(),
});
const PathSchema = z.object({
  from: z.string(), to: z.string(), type: z.string(),
});

// ===============================================================================
// DRILLS sub-router
// ===============================================================================

const drillsRouter = router({
  /** Save a custom drill to Supabase. */
  save: publicProcedure
    .input(z.object({
      id: z.string().optional(),
      name: z.string().min(1).max(200),
      sport: z.string().default(""),
      description: z.string().default(""),
      cones: z.array(ConeSchema).default([]),
      paths: z.array(PathSchema).default([]),
      tags: z.array(z.string()).default([]),
      difficulty: z.string().default("beginner"),
      duration: z.number().default(0),
      ownerSeed: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      const id = await saveDrill(
        { name: input.name, sport: input.sport, description: input.description, cones: input.cones, paths: input.paths, tags: input.tags, difficulty: input.difficulty, duration: input.duration },
        seed,
        input.id
      );
      return { id, success: true };
    }),

  /** List all saved drills for the current user. */
  list: publicProcedure
    .input(z.object({ ownerSeed: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const seed = input?.ownerSeed ?? getOwnerSeed(ctx);
      return listDrills(seed);
    }),

  /** Delete a saved drill. */
  delete: publicProcedure
    .input(z.object({ id: z.string(), ownerSeed: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      await deleteDrill(input.id, seed);
      return { success: true };
    }),
});

// ===============================================================================
// MEDIA sub-router
// ===============================================================================

const mediaRouter = router({
  /** Upload a photo/video to S3 and sync metadata to Supabase. */
  upload: publicProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      fileBase64: z.string(),
      originalFilename: z.string().min(1).max(255),
      mimeType: z.string().min(1).max(128),
      fileType: z.enum(["photo", "video"]).default("photo"),
      fileSizeBytes: z.number().optional(),
      durationSeconds: z.number().optional(),
      sport: z.string().optional(),
      drillName: z.string().optional(),
      tags: z.array(z.string()).default([]),
      ownerSeed: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const buffer = Buffer.from(input.fileBase64, "base64");
      const MAX_BYTES = input.fileType === "video" ? 120 * 1024 * 1024 : 50 * 1024 * 1024;
      if (buffer.byteLength > MAX_BYTES) {
        throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: `File exceeds ${input.fileType === "video" ? "120MB" : "50MB"} limit` });
      }
      const safeName = input.originalFilename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
      const folder = input.fileType === "video" ? "sb-media/videos" : "sb-media/photos";
      const s3Key = `${folder}/${Date.now()}-${randomSuffix()}-${safeName}`;
      const { key, url } = await storagePut(s3Key, buffer, input.mimeType);
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      const id = await saveMediaItem({
        fileName: input.originalFilename, fileType: input.fileType, url, storagePath: key,
        title: input.title, sport: input.sport ?? "", drillName: input.drillName ?? "",
        tags: input.tags, fileSize: input.fileSizeBytes ?? buffer.byteLength,
        duration: input.durationSeconds,
      }, seed);
      return { id, url, success: true };
    }),

  /** List media items from Supabase. */
  list: publicProcedure
    .input(z.object({
      sport: z.string().optional(),
      fileType: z.enum(["photo", "video"]).optional(),
      ownerSeed: z.string().optional(),
    }).optional())
    .query(async ({ input, ctx }) => {
      const seed = input?.ownerSeed ?? getOwnerSeed(ctx);
      return listMediaItems(seed, { sport: input?.sport, fileType: input?.fileType });
    }),

  /** Update media metadata. */
  update: publicProcedure
    .input(z.object({
      id: z.string(),
      title: z.string().optional(),
      sport: z.string().optional(),
      drillName: z.string().optional(),
      tags: z.array(z.string()).optional(),
      ownerSeed: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      await updateMediaItem(input.id, { title: input.title, sport: input.sport, drillName: input.drillName, tags: input.tags }, seed);
      return { success: true };
    }),

  /** Delete a media item. */
  delete: publicProcedure
    .input(z.object({ id: z.string(), ownerSeed: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      await deleteMediaItem(input.id, seed);
      return { success: true };
    }),
});

// ===============================================================================
// DOCUMENTS sub-router
// ===============================================================================

const documentsRouter = router({
  /** Save a coach document to Supabase. */
  save: publicProcedure
    .input(z.object({
      id: z.string().optional(),
      title: z.string().min(1).max(255),
      content: z.string().default(""),
      category: z.string().default("general"),
      tags: z.array(z.string()).default([]),
      fileUrl: z.string().optional(),
      fileType: z.string().optional(),
      ownerSeed: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      const id = await saveDocument(
        { title: input.title, content: input.content, category: input.category, tags: input.tags, fileUrl: input.fileUrl, fileType: input.fileType },
        seed, input.id
      );
      return { id, success: true };
    }),

  /** List coach documents. */
  list: publicProcedure
    .input(z.object({ category: z.string().optional(), ownerSeed: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const seed = input?.ownerSeed ?? getOwnerSeed(ctx);
      return listDocuments(seed, input?.category);
    }),

  /** Delete a document. */
  delete: publicProcedure
    .input(z.object({ id: z.string(), ownerSeed: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      await deleteDocument(input.id, seed);
      return { success: true };
    }),
});

// ===============================================================================
// NOTIFICATIONS sub-router
// ===============================================================================

const notificationsRouter = router({
  /** Log a notification to Supabase. */
  log: publicProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      body: z.string().min(1),
      type: z.string().default("system"),
      data: z.record(z.string(), z.unknown()).optional(),
      ownerSeed: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      const id = await saveNotification({ title: input.title, body: input.body, type: input.type, read: false, data: input.data }, seed);
      return { id, success: true };
    }),

  /** List notifications from Supabase. */
  list: publicProcedure
    .input(z.object({ ownerSeed: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const seed = input?.ownerSeed ?? getOwnerSeed(ctx);
      return listNotifications(seed);
    }),

  /** Mark a notification as read. */
  markRead: publicProcedure
    .input(z.object({ id: z.string(), ownerSeed: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      await markNotificationRead(input.id, seed);
      return { success: true };
    }),
});

// ===============================================================================
// SOCIAL LINKS sub-router
// ===============================================================================

const socialRouter = router({
  /** Save a social link. */
  save: publicProcedure
    .input(z.object({
      id: z.string().optional(),
      platform: z.string().min(1).max(64),
      url: z.string().url(),
      label: z.string().default(""),
      icon: z.string().optional(),
      active: z.boolean().default(true),
      ownerSeed: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      const id = await saveSocialLink(
        { platform: input.platform, url: input.url, label: input.label, icon: input.icon, active: input.active },
        seed, input.id
      );
      return { id, success: true };
    }),

  /** List social links. */
  list: publicProcedure
    .input(z.object({ ownerSeed: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const seed = input?.ownerSeed ?? getOwnerSeed(ctx);
      return listSocialLinks(seed);
    }),

  /** Delete a social link. */
  delete: publicProcedure
    .input(z.object({ id: z.string(), ownerSeed: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      await deleteSocialLink(input.id, seed);
      return { success: true };
    }),
});

// ===============================================================================
// AI CHAT sub-router
// ===============================================================================

const aiRouter = router({
  /** Save an AI chat session. */
  saveSession: publicProcedure
    .input(z.object({
      id: z.string().nullable().optional(),
      title: z.string().min(1).max(200).default("New Session"),
      messages: z.array(z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
        toolCalls: z.array(z.object({
          tool: z.string(),
          input: z.record(z.string(), z.unknown()).transform(r => r as Record<string, string>),
          result: z.string(),
        })).optional(),
        timestamp: z.string(),
      })),
      ownerSeed: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      const id = await saveAIChatSession({ title: input.title, messages: input.messages as any }, seed, input.id ?? null);
      return { id, success: true };
    }),

  /** List AI chat sessions. */
  listSessions: publicProcedure
    .input(z.object({ ownerSeed: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const seed = input?.ownerSeed ?? getOwnerSeed(ctx);
      return listAIChatSessions(seed);
    }),

  /** Get a specific AI chat session with messages. */
  getSession: publicProcedure
    .input(z.object({ id: z.string(), ownerSeed: z.string().optional() }))
    .query(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      const session = await getAIChatSession(input.id, seed);
      if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" });
      return session;
    }),

  /** Delete an AI chat session. */
  deleteSession: publicProcedure
    .input(z.object({ id: z.string(), ownerSeed: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const seed = input.ownerSeed ?? getOwnerSeed(ctx);
      await deleteAIChatSession(input.id, seed);
      return { success: true };
    }),
});

// ===============================================================================
// ROOT Supabase router
// ===============================================================================

export const supabaseRouter = router({
  drills: drillsRouter,
  media: mediaRouter,
  documents: documentsRouter,
  notifications: notificationsRouter,
  social: socialRouter,
  ai: aiRouter,

  /** Get aggregate stats across all Supabase-backed features. */
  stats: publicProcedure
    .input(z.object({ ownerSeed: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const seed = input?.ownerSeed ?? getOwnerSeed(ctx);
      return getAppStats(seed);
    }),

  /** Health check -- verifies Supabase connection. */
  ping: publicProcedure.query(async () => {
    try {
      const { getSupabase } = await import("./supabaseService");
      const sb = getSupabase() as any;
      const { error } = await sb.from("documents").select("id").limit(1);
      return { ok: !error, error: error?.message ?? null };
    } catch (e: any) {
      return { ok: false, error: e.message };
    }
  }),
});
