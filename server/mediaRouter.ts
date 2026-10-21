/**
 * Media Router — photo and video upload/management for coaches.
 * Files (photos up to 50MB, videos up to 120MB) are stored in S3.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { mediaItems, type MediaItem } from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { storagePut } from "./storage";

function randomSuffix() {
  return Math.random().toString(36).slice(2, 8);
}

const MAX_PHOTO_BYTES = 50 * 1024 * 1024;   // 50 MB
const MAX_VIDEO_BYTES = 120 * 1024 * 1024;  // 120 MB

export const mediaRouter = router({
  /** Upload a photo or video (base64-encoded) to S3 and save metadata */
  upload: publicProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      description: z.string().optional(),
      fileBase64: z.string(),
      originalFilename: z.string().min(1).max(255),
      mimeType: z.string().min(1).max(128),
      mediaType: z.enum(["photo", "video"]).default("photo"),
      fileSizeBytes: z.number().optional(),
      durationSeconds: z.number().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      sport: z.string().optional(),
      drillName: z.string().optional(),
      positionGroup: z.string().optional(),
      tags: z.string().optional(),
      captureSource: z.enum(["upload", "camera"]).default("upload"),
      isPublic: z.boolean().default(true),
    }))
    .mutation(async ({ input, ctx }) => {
      const buffer = Buffer.from(input.fileBase64, "base64");

      // Enforce size limits per media type
      const maxBytes = input.mediaType === "video" ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
      const limitLabel = input.mediaType === "video" ? "120MB" : "50MB";
      if (buffer.byteLength > maxBytes) {
        throw new TRPCError({
          code: "PAYLOAD_TOO_LARGE",
          message: `File exceeds the ${limitLabel} ${input.mediaType} upload limit (${(buffer.byteLength / 1024 / 1024).toFixed(1)} MB received).`,
        });
      }

      const safeName = input.originalFilename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
      const folder = input.mediaType === "video" ? "media/videos" : "media/photos";
      const s3Key = `${folder}/${Date.now()}-${randomSuffix()}-${safeName}`;

      const { key, url } = await storagePut(s3Key, buffer, input.mimeType);

      const uploaderOpenId = (ctx as any)?.user?.openId ?? null;

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [inserted] = await db.insert(mediaItems).values({
        uploaderOpenId,
        title: input.title,
        description: input.description ?? null,
        mediaType: input.mediaType,
        s3Key: key,
        fileUrl: url,
        thumbnailUrl: null,
        originalFilename: input.originalFilename,
        mimeType: input.mimeType,
        fileSizeBytes: input.fileSizeBytes ?? buffer.byteLength,
        durationSeconds: input.durationSeconds ?? null,
        width: input.width ?? null,
        height: input.height ?? null,
        sport: input.sport ?? null,
        drillName: input.drillName ?? null,
        positionGroup: input.positionGroup ?? null,
        tags: input.tags ?? null,
        captureSource: input.captureSource,
        isPublic: input.isPublic ? 1 : 0,
      });

      const id = (inserted as any).insertId as number;
      const db2 = await getDb();
      if (!db2) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [item] = await db2.select().from(mediaItems).where(eq(mediaItems.id, id)).limit(1);
      return item;
    }),

  /** List media items with optional type/sport filter */
  list: publicProcedure
    .input(z.object({
      mediaType: z.enum(["photo", "video", "all"]).default("all"),
      sport: z.string().optional(),
      drillName: z.string().optional(),
      limit: z.number().min(1).max(200).default(100),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { items: [], total: 0 };

      let rows: MediaItem[];
      if (input.mediaType === "all") {
        rows = await db.select().from(mediaItems).orderBy(desc(mediaItems.createdAt)).limit(input.limit).offset(input.offset);
      } else {
        rows = await db.select().from(mediaItems).where(eq(mediaItems.mediaType, input.mediaType)).orderBy(desc(mediaItems.createdAt)).limit(input.limit).offset(input.offset);
      }
      return { items: rows, total: rows.length };
    }),

  /** Get a single media item by ID */
  get: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [item] = await db.select().from(mediaItems).where(eq(mediaItems.id, input.id)).limit(1);
      if (!item) throw new TRPCError({ code: "NOT_FOUND", message: "Media item not found" });
      return item;
    }),

  /** Update metadata for a media item */
  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).max(255).optional(),
      description: z.string().optional(),
      sport: z.string().optional(),
      drillName: z.string().optional(),
      positionGroup: z.string().optional(),
      tags: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const { id, ...updates } = input;
      await db.update(mediaItems).set(updates).where(eq(mediaItems.id, id));
      const [item] = await db.select().from(mediaItems).where(eq(mediaItems.id, id)).limit(1);
      return item;
    }),

  /** Delete a media item */
  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await db.delete(mediaItems).where(eq(mediaItems.id, input.id));
      return { success: true };
    }),

  /** Get stats: total photos, total videos, total size */
  stats: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return { totalPhotos: 0, totalVideos: 0, totalSizeBytes: 0 };
    const all = await db.select().from(mediaItems);
    const photos = all.filter((m: MediaItem) => m.mediaType === "photo");
    const videos = all.filter((m: MediaItem) => m.mediaType === "video");
    const totalSizeBytes = all.reduce((s: number, m: MediaItem) => s + (m.fileSizeBytes ?? 0), 0);
    return {
      totalPhotos: photos.length,
      totalVideos: videos.length,
      totalSizeBytes,
    };
  }),
});
