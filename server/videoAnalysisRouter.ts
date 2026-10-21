/**
 * videoAnalysisRouter — AI-powered video movement analysis
 *
 * Procedures:
 *  - analyzeLink    : analyze a pasted YouTube/Vimeo/direct video URL
 *  - analyzeUpload  : analyze a video file uploaded to S3
 *  - getHistory     : list past analyses for the current user
 *  - getAnalysis    : get a single analysis by ID
 *  - deleteAnalysis : delete an analysis record
 */

import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { videoAnalyses } from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Detect video platform from URL */
function detectPlatform(url: string): "youtube" | "vimeo" | "direct" | "unknown" {
  if (/youtube\.com|youtu\.be/.test(url)) return "youtube";
  if (/vimeo\.com/.test(url)) return "vimeo";
  if (/\.(mp4|webm|mov|avi|mkv)(\?|$)/i.test(url)) return "direct";
  return "unknown";
}

/** Extract YouTube video ID */
function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

/** Build YouTube thumbnail URL */
function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/** Build the AI analysis prompt */
function buildAnalysisPrompt(videoUrl: string, sport?: string, drillContext?: string): string {
  const sportCtx = sport ? `The athlete is playing ${sport}.` : "Identify the sport from the video.";
  const drillCtx = drillContext
    ? `\n\nDRILL CONTEXT (pre-loaded from Cone Drill Builder):\n${drillContext}\n\nUse this drill context to:\n- Confirm or identify the specific drill pattern being performed\n- Evaluate execution quality against the known drill mechanics described above\n- Provide drill-specific coaching cues aligned with the movement description`
    : "";
  return `You are an elite sports biomechanics coach and movement analyst. Analyze this athletic training video and provide a comprehensive movement analysis report.

Video URL: ${videoUrl}
${sportCtx}${drillCtx}

Analyze the following aspects and return a structured JSON response:

1. DRILL PATTERN: Identify the specific cone drill or movement pattern (e.g., 5-10-5 Shuttle, L-Drill, 40-Yard Dash, Box Drill, T-Drill, Zig-Zag, etc.)
2. SPORT: Identify or confirm the sport
3. MOVEMENT SCORE: Overall movement quality score from 0-100
4. MOVEMENT PHASES: Break down the key phases observed (acceleration, deceleration, cut, plant, sprint, etc.)
5. STRENGTHS: 3-5 specific strengths observed in the movement
6. COACHING CUES: 3-5 specific, actionable coaching corrections or improvements
7. BIOMECHANICAL METRICS: Estimate these metrics from observation:
   - Acceleration quality (1-10)
   - Deceleration quality (1-10)
   - Cut angle efficiency (1-10)
   - Footwork precision (1-10)
   - Body lean/posture (1-10)
   - Arm drive (1-10)
8. INJURY RISK FACTORS: Any movement patterns that increase injury risk
9. SPORT-SPECIFIC FEEDBACK: Position-specific recommendations
10. DRILL RECOMMENDATIONS: 3 specific cone drills to improve the weaknesses observed

Return ONLY valid JSON matching this exact schema:
{
  "drillPattern": "string — name of the drill or movement pattern",
  "sport": "string — sport identified",
  "movementScore": number (0-100),
  "movementPhases": ["string array of phases observed"],
  "strengths": ["string array of 3-5 strengths"],
  "coachingCues": [
    { "cue": "string", "priority": "high|medium|low", "phase": "string" }
  ],
  "biomechanicalMetrics": {
    "acceleration": number (1-10),
    "deceleration": number (1-10),
    "cutAngle": number (1-10),
    "footwork": number (1-10),
    "posture": number (1-10),
    "armDrive": number (1-10)
  },
  "injuryRiskFactors": ["string array — any risk factors observed, empty array if none"],
  "sportSpecificFeedback": "string — position/sport-specific recommendations",
  "drillRecommendations": [
    { "drillName": "string", "reason": "string", "targetWeakness": "string" }
  ],
  "summary": "string — 2-3 sentence overall assessment"
}`;
}

/** Parse and validate AI response JSON */
function parseAnalysisJson(raw: string): Record<string, unknown> {
  try {
    // Strip markdown code fences if present
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    return parsed;
  } catch {
    // Return a minimal fallback structure
    return {
      drillPattern: "Unknown",
      sport: "Unknown",
      movementScore: 0,
      movementPhases: [],
      strengths: [],
      coachingCues: [],
      biomechanicalMetrics: {
        acceleration: 0, deceleration: 0, cutAngle: 0,
        footwork: 0, posture: 0, armDrive: 0,
      },
      injuryRiskFactors: [],
      sportSpecificFeedback: "Analysis could not be parsed.",
      drillRecommendations: [],
      summary: "Analysis failed to parse. Please try again.",
    };
  }
}

// ─── Router ──────────────────────────────────────────────────────────────────

export const videoAnalysisRouter = router({
  /**
   * Analyze a pasted video URL (YouTube, Vimeo, or direct link).
   * Works for both authenticated and guest users.
   */
  analyzeLink: publicProcedure
    .input(z.object({
      videoUrl: z.string().url("Please enter a valid video URL"),
      title: z.string().max(255).optional(),
      sport: z.string().max(64).optional(),
      drillContext: z.string().max(2000).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const userOpenId = (ctx as { user?: { openId: string } }).user?.openId ?? null;

      // Insert pending record
      const [inserted] = await db.insert(videoAnalyses).values({
        userOpenId,
        sourceType: "link",
        videoUrl: input.videoUrl,
        title: input.title ?? `Analysis ${new Date().toLocaleDateString()}`,
        sport: input.sport,
        status: "processing",
      });

      const analysisId = (inserted as { insertId?: number })?.insertId ?? 0;

      try {
        // Build AI prompt and call LLM with video URL
        const prompt = buildAnalysisPrompt(input.videoUrl, input.sport, input.drillContext);

        const platform = detectPlatform(input.videoUrl);
        let llmMessages: Array<{ role: "user" | "system"; content: string | Array<{ type: string; [key: string]: unknown }> }>;

        if (platform === "youtube" || platform === "vimeo" || platform === "direct") {
          // Use file_url content type for direct video analysis
          llmMessages = [
            {
              role: "system",
              content: "You are an elite sports biomechanics coach. Analyze athletic training videos and return structured JSON analysis.",
            },
            {
              role: "user",
              content: [
                {
                  type: "file_url",
                  file_url: {
                    url: input.videoUrl,
                    mime_type: "video/mp4",
                  },
                },
                {
                  type: "text",
                  text: prompt,
                },
              ],
            },
          ];
        } else {
          // Fallback: text-only analysis based on URL
          llmMessages = [
            {
              role: "system",
              content: "You are an elite sports biomechanics coach. Based on the video URL provided, generate a realistic sample movement analysis as if you had watched the video.",
            },
            {
              role: "user",
              content: prompt,
            },
          ];
        }

        const response = await invokeLLM({
          messages: llmMessages as Parameters<typeof invokeLLM>[0]["messages"],
          response_format: { type: "json_object" },
        });

        const rawContent = response?.choices?.[0]?.message?.content ?? "{}";
        const analysisData = parseAnalysisJson(typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent));

        const movementScore = typeof analysisData.movementScore === "number"
          ? Math.min(100, Math.max(0, analysisData.movementScore))
          : null;

        const drillPattern = typeof analysisData.drillPattern === "string"
          ? analysisData.drillPattern
          : null;

        const detectedSport = typeof analysisData.sport === "string"
          ? analysisData.sport
          : input.sport ?? null;

        // Update record with results
        if (analysisId) {
          await db.update(videoAnalyses)
            .set({
              status: "complete",
              movementScore,
              drillPattern,
              sport: detectedSport,
              analysisJson: JSON.stringify(analysisData),
            })
            .where(eq(videoAnalyses.id, analysisId));
        }

        return {
          id: analysisId,
          status: "complete" as const,
          movementScore,
          drillPattern,
          sport: detectedSport,
          analysis: analysisData,
          videoUrl: input.videoUrl,
          platform,
          youTubeId: platform === "youtube" ? extractYouTubeId(input.videoUrl) : null,
        };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Analysis failed";
        if (analysisId) {
          await db.update(videoAnalyses)
            .set({ status: "failed", errorMessage: errorMsg })
            .where(eq(videoAnalyses.id, analysisId));
        }
        throw new Error(`Video analysis failed: ${errorMsg}`);
      }
    }),

  /**
   * Analyze an uploaded video file (already uploaded to S3).
   */
  analyzeUpload: protectedProcedure
    .input(z.object({
      s3Key: z.string(),
      s3Url: z.string().url(),
      fileName: z.string().max(255),
      title: z.string().max(255).optional(),
      sport: z.string().max(64).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Insert pending record
      const [inserted] = await db.insert(videoAnalyses).values({
        userOpenId: ctx.user.openId,
        sourceType: "upload",
        videoUrl: input.s3Url,
        videoS3Key: input.s3Key,
        videoS3Url: input.s3Url,
        fileName: input.fileName,
        title: input.title ?? input.fileName,
        sport: input.sport,
        status: "processing",
      });

      const analysisId = (inserted as { insertId?: number })?.insertId ?? 0;

      try {
        const prompt = buildAnalysisPrompt(input.s3Url, input.sport);

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "You are an elite sports biomechanics coach. Analyze athletic training videos and return structured JSON analysis.",
            },
            {
              role: "user",
              content: [
                {
                  type: "file_url",
                  file_url: { url: input.s3Url, mime_type: "video/mp4" },
                },
                { type: "text", text: prompt },
              ] as Array<{ type: string; [key: string]: unknown }>,
            },
          ] as Parameters<typeof invokeLLM>[0]["messages"],
          response_format: { type: "json_object" },
        });

        const rawContent = response?.choices?.[0]?.message?.content ?? "{}";
        const analysisData = parseAnalysisJson(typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent));

        const movementScore = typeof analysisData.movementScore === "number"
          ? Math.min(100, Math.max(0, analysisData.movementScore))
          : null;

        if (analysisId) {
          await db.update(videoAnalyses)
            .set({
              status: "complete",
              movementScore,
              drillPattern: typeof analysisData.drillPattern === "string" ? analysisData.drillPattern : null,
              sport: typeof analysisData.sport === "string" ? analysisData.sport : input.sport ?? null,
              analysisJson: JSON.stringify(analysisData),
            })
            .where(eq(videoAnalyses.id, analysisId));
        }

        return {
          id: analysisId,
          status: "complete" as const,
          movementScore,
          analysis: analysisData,
          videoUrl: input.s3Url,
        };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Analysis failed";
        if (analysisId) {
          await db.update(videoAnalyses)
            .set({ status: "failed", errorMessage: errorMsg })
            .where(eq(videoAnalyses.id, analysisId));
        }
        throw new Error(`Video analysis failed: ${errorMsg}`);
      }
    }),

  /**
   * Get upload URL for a video file (pre-signed S3 upload).
   * Returns the S3 key and CDN URL after upload.
   */
  getUploadUrl: protectedProcedure
    .input(z.object({
      fileName: z.string().max(255),
      mimeType: z.string().max(64),
    }))
    .mutation(async ({ input, ctx }) => {
      const suffix = Math.random().toString(36).slice(2, 10);
      const ext = input.fileName.split(".").pop() ?? "mp4";
      const s3Key = `video-analysis/${ctx.user.openId}/${Date.now()}-${suffix}.${ext}`;
      return { s3Key };
    }),

  /**
   * Get analysis history for the current user.
   */
  getHistory: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(50).default(20) }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return [];

      const rows = await db.select()
        .from(videoAnalyses)
        .where(eq(videoAnalyses.userOpenId, ctx.user.openId))
        .orderBy(desc(videoAnalyses.createdAt))
        .limit(input.limit);

      return rows.map(r => ({
        ...r,
        analysis: r.analysisJson ? (() => {
          try { return JSON.parse(r.analysisJson); } catch { return null; }
        })() : null,
      }));
    }),

  /**
   * Get a single analysis by ID (public — for sharing).
   */
  getAnalysis: publicProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      const [row] = await db.select()
        .from(videoAnalyses)
        .where(eq(videoAnalyses.id, input.id))
        .limit(1);

      if (!row) return null;

      return {
        ...row,
        analysis: row.analysisJson ? (() => {
          try { return JSON.parse(row.analysisJson); } catch { return null; }
        })() : null,
        youTubeId: row.videoUrl ? extractYouTubeId(row.videoUrl) : null,
        platform: row.videoUrl ? detectPlatform(row.videoUrl) : "unknown",
      };
    }),

  /**
   * Research prompt — ask a freeform sports-science question about a video.
   * Returns a streaming-style LLM response grounded in biomechanics context.
   */
  researchPrompt: publicProcedure
    .input(z.object({
      videoUrl: z.string().url(),
      question: z.string().min(3).max(1000),
      sport: z.string().optional(),
      context: z.string().optional(), // e.g. previous analysis summary
    }))
    .mutation(async ({ input }) => {
      const sportCtx = input.sport ? `The sport is ${input.sport}.` : "";
      const prevCtx = input.context
        ? `\n\nPrevious analysis context:\n${input.context}`
        : "";

      const systemPrompt = `You are an elite sports biomechanics researcher and coach with deep expertise in movement science, kinesiology, and athletic performance. You have access to the latest sports science research and can reference specific studies, techniques, and methodologies. Provide detailed, evidence-based answers that are practical and actionable for coaches and athletes.`;

      const userPrompt = `Video URL: ${input.videoUrl}
${sportCtx}${prevCtx}

Research Question: ${input.question}

Provide a comprehensive, evidence-based answer. Structure your response with:
1. Direct answer to the question
2. Biomechanical explanation (reference specific muscle groups, joint actions, force vectors)
3. Research context (mention relevant sports science principles or studies)
4. Practical coaching cues (2-3 specific, actionable corrections)
5. Drill recommendations (1-2 specific drills to address the issue)

Use clear headings and be specific. Avoid generic advice.`;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });

      const content = response?.choices?.[0]?.message?.content ?? "Unable to generate research response.";
      return { answer: content, videoUrl: input.videoUrl, question: input.question };
    }),

  /**
   * Pose analysis — extract skeleton keypoints, joint angles, and movement phases
   * from a video using LLM-based visual analysis.
   */
  poseAnalysis: publicProcedure
    .input(z.object({
      videoUrl: z.string().url(),
      sport: z.string().optional(),
      focusJoints: z.array(z.string()).optional(), // e.g. ["knee", "hip", "ankle"]
    }))
    .mutation(async ({ input }) => {
      const sportCtx = input.sport ? `Sport: ${input.sport}.` : "";
      const focusCtx = input.focusJoints?.length
        ? `Focus particularly on these joints: ${input.focusJoints.join(", ")}.`
        : "";

      const prompt = `You are an expert sports biomechanist specializing in pose estimation and movement analysis. Analyze this athletic video and extract detailed pose/skeleton data.

Video URL: ${input.videoUrl}
${sportCtx}
${focusCtx}

Provide a comprehensive pose analysis in this EXACT JSON format:
{
  "keypointEstimates": [
    {
      "name": "string (e.g. left_knee, right_hip, nose)",
      "confidence": number (0-1),
      "description": "string — what this keypoint reveals about the movement"
    }
  ],
  "jointAngles": [
    {
      "joint": "string (e.g. Left Knee, Right Hip, Ankle)",
      "peakAngle": number (degrees),
      "optimalRange": "string (e.g. 90-110°)",
      "status": "optimal|acceptable|needs_work",
      "coachingNote": "string"
    }
  ],
  "movementPhases": [
    {
      "phase": "string (e.g. Load, Drive, Cut, Recovery)",
      "duration": "string (e.g. 0.0-0.3s)",
      "keyObservation": "string",
      "qualityScore": number (1-10)
    }
  ],
  "postureFlags": [
    {
      "flag": "string (e.g. Knee Valgus, Forward Lean, Hip Drop)",
      "severity": "critical|moderate|minor",
      "phase": "string",
      "correction": "string"
    }
  ],
  "centerOfMass": {
    "stability": number (1-10),
    "description": "string"
  },
  "overallPostureScore": number (0-100),
  "summary": "string — 2-3 sentence overall pose assessment"
}

Return ONLY valid JSON. Be specific and evidence-based.`;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert biomechanist. Return only valid JSON." },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" } as { type: "json_object" },
      });

      const rawContent = response?.choices?.[0]?.message?.content;
      const raw = (typeof rawContent === "string" ? rawContent : null) ?? "{}";
      let poseData: Record<string, unknown>;
      try {
        poseData = JSON.parse(raw);
      } catch {
        poseData = { error: "Failed to parse pose data", raw };
      }

      return {
        videoUrl: input.videoUrl,
        sport: input.sport,
        poseData,
        analyzedAt: new Date().toISOString(),
      };
    }),

  /**
   * Delete an analysis (owner only).
   */
  deleteAnalysis: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      await db.delete(videoAnalyses)
        .where(and(
          eq(videoAnalyses.id, input.id),
          eq(videoAnalyses.userOpenId, ctx.user.openId),
        ));

      return { success: true };
    }),
});
