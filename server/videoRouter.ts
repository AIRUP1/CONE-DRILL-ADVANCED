// ============================================================
// Video Router -- Upload, Storage & AI Analysis
// Handles:
//   1. uploadAndSave  -- upload video to S3 + save metadata to SQL
//   2. listVideos     -- fetch all stored videos from SQL
//   3. updateVideo    -- update title/notes/sport/drill metadata
//   4. deleteVideo    -- remove from S3 + SQL
//   5. analyzeVideo   -- send stored video URL to LLM for drill analysis
//   6. analyzeFrame   -- analyze a single image frame
// ============================================================

import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import { getDb } from "./db";
import { videoUploads } from "../drizzle/schema";
import { nanoid } from "nanoid";

// -- AI Analysis JSON Schema ----------------------------------
const ANALYSIS_SCHEMA = {
  name: "video_drill_analysis",
  strict: true,
  schema: {
    type: "object",
    properties: {
      athleteSummary: {
        type: "string",
        description: "2-3 sentence summary of the athlete's movement patterns",
      },
      movementBreakdown: {
        type: "array",
        items: {
          type: "object",
          properties: {
            phase: { type: "string" },
            movement: {
              type: "string",
              enum: ["Sprint", "Backpedal", "Shuffle", "Crossover", "Carioca", "Drop Step", "Cut", "Deceleration", "Acceleration"],
            },
            description: { type: "string" },
            timestamp: { type: "string" },
          },
          required: ["phase", "movement", "description", "timestamp"],
          additionalProperties: false,
        },
      },
      detectedDrillType: { type: "string" },
      detectedSport: { type: "string" },
      conePositions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            label: { type: "string" },
            x: { type: "number" },
            y: { type: "number" },
            order: { type: "number" },
          },
          required: ["label", "x", "y", "order"],
          additionalProperties: false,
        },
      },
      keyMoments: {
        type: "array",
        items: {
          type: "object",
          properties: {
            timestamp: { type: "string" },
            event: { type: "string" },
            importance: { type: "string", enum: ["high", "medium", "low"] },
          },
          required: ["timestamp", "event", "importance"],
          additionalProperties: false,
        },
      },
      coachingCues: { type: "array", items: { type: "string" } },
      performanceMetrics: {
        type: "object",
        properties: {
          estimatedDistance: { type: "string" },
          directionChanges: { type: "number" },
          dominantMovement: { type: "string" },
          intensityLevel: { type: "string", enum: ["Low", "Moderate", "High", "Maximum"] },
        },
        required: ["estimatedDistance", "directionChanges", "dominantMovement", "intensityLevel"],
        additionalProperties: false,
      },
    },
    required: [
      "athleteSummary", "movementBreakdown", "detectedDrillType", "detectedSport",
      "conePositions", "keyMoments", "coachingCues", "performanceMetrics",
    ],
    additionalProperties: false,
  },
};

export const videoRouter = router({

  // -- 1. Upload video to S3 + save record to SQL -------------
  uploadAndSave: publicProcedure
    .input(
      z.object({
        base64Data: z.string(),
        mimeType: z.string(),
        fileName: z.string(),
        title: z.string().min(1).max(255),
        sport: z.string().optional(),
        drillName: z.string().optional(),
        notes: z.string().optional(),
        durationSeconds: z.number().optional(),
        fileSizeBytes: z.number().optional(),
        uploaderOpenId: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const {
        base64Data, mimeType, fileName, title,
        sport, drillName, notes, durationSeconds,
        fileSizeBytes, uploaderOpenId,
      } = input;

      // 1. Upload to S3
      const buffer = Buffer.from(base64Data, "base64");
      const ext = fileName.split(".").pop() ?? "mp4";
      const s3Key = `video-uploads/${nanoid()}.${ext}`;
      const { url: videoUrl } = await storagePut(s3Key, buffer, mimeType);

      // 2. Save metadata to SQL
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(videoUploads).values({
        uploaderOpenId: uploaderOpenId ?? null,
        title,
        s3Key,
        videoUrl,
        sport: sport ?? null,
        drillName: drillName ?? null,
        notes: notes ?? null,
        durationSeconds: durationSeconds ?? null,
        fileSizeBytes: fileSizeBytes ?? null,
        mimeType,
        status: "ready",
      });

      // 3. Return the newly created record
      const rows = await db
        .select()
        .from(videoUploads)
        .where(eq(videoUploads.s3Key, s3Key))
        .limit(1);

      return { success: true, video: rows[0] };
    }),

  // -- 2. List all stored videos -------------------------------
  listVideos: publicProcedure
    .input(
      z.object({
        sport: z.string().optional(),
        drillName: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { videos: [] };

      const rows = await db
        .select()
        .from(videoUploads)
        .orderBy(desc(videoUploads.createdAt))
        .limit(input?.limit ?? 50);

      // Filter client-side for sport/drill if provided
      const filtered = rows.filter((v) => {
        if (input?.sport && v.sport !== input.sport) return false;
        if (input?.drillName && v.drillName !== input.drillName) return false;
        return true;
      });

      return { videos: filtered };
    }),

  // -- 3. Update video metadata --------------------------------
  updateVideo: publicProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        sport: z.string().optional(),
        drillName: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updateData: Record<string, string | null> = {};
      if (updates.title !== undefined) updateData.title = updates.title;
      if (updates.sport !== undefined) updateData.sport = updates.sport ?? null;
      if (updates.drillName !== undefined) updateData.drillName = updates.drillName ?? null;
      if (updates.notes !== undefined) updateData.notes = updates.notes ?? null;

      await db.update(videoUploads).set(updateData).where(eq(videoUploads.id, id));
      return { success: true };
    }),

  // -- 4. Delete video from SQL (S3 key retained for safety) --
  deleteVideo: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(videoUploads).where(eq(videoUploads.id, input.id));
      return { success: true };
    }),

  // -- 5. AI analysis of a stored video URL -------------------
  analyzeVideo: publicProcedure
    .input(
      z.object({
        videoUrl: z.string().url(),
        mimeType: z.enum(["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"]).default("video/mp4"),
        context: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { videoUrl, mimeType, context } = input;

      const systemPrompt = `You are an elite sports performance analyst and certified strength & conditioning specialist. 
Analyze athlete training videos to identify movement patterns, cone drill configurations, and provide actionable coaching feedback.
Focus on: exact movement types, direction change mechanics, cone placement patterns, and performance indicators.`;

      const userMessage = context
        ? `Analyze this athlete training video. Coach's context: "${context}". Identify all movement patterns, drill type, and cone positions as percentage coordinates on a 100x100 field grid.`
        : `Analyze this athlete training video. Identify all movement patterns, drill type, suggest cone positions as percentage coordinates on a 100x100 field grid, and provide coaching cues.`;

      const result = await invokeLLM({
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "file_url", file_url: { url: videoUrl, mime_type: mimeType as "video/mp4" } },
              { type: "text", text: userMessage },
            ],
          },
        ],
        response_format: { type: "json_schema", json_schema: ANALYSIS_SCHEMA },
        max_tokens: 4096,
      });

      const raw = result.choices[0]?.message?.content;
      if (!raw || typeof raw !== "string") throw new Error("No analysis result returned from AI");

      const analysis = JSON.parse(raw);
      return { success: true, analysis };
    }),

  // -- 6. Analyze a single image frame ------------------------
  analyzeFrame: publicProcedure
    .input(z.object({ imageUrl: z.string(), context: z.string().optional() }))
    .mutation(async ({ input }) => {
      const { imageUrl, context } = input;

      const result = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are a sports movement analyst. Analyze this training image and describe the athlete's body position, movement type, and any visible training equipment or cones.",
          },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: imageUrl, detail: "high" } },
              {
                type: "text",
                text: context
                  ? `Analyze this training frame. Context: ${context}. Describe movement type, body mechanics, and any visible cones or equipment.`
                  : "Analyze this training frame. Describe movement type, body mechanics, and any visible cones or equipment.",
              },
            ],
          },
        ],
        max_tokens: 1024,
      });

      const content = result.choices[0]?.message?.content;
      const text = typeof content === "string" ? content : "";
      return { analysis: text };
    }),
});
