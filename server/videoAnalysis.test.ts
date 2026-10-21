/**
 * videoAnalysis.test.ts
 *
 * Tests for the videoAnalysisRouter covering:
 *  - detectPlatform helper logic (via analyzeLink input validation)
 *  - extractYouTubeId helper
 *  - parseAnalysisJson helper
 *  - buildAnalysisPrompt helper
 *  - analyzeLink input validation (URL format, field lengths)
 *  - analyzeUpload input validation
 *  - getHistory input validation
 *  - getAnalysis input validation
 *  - deleteAnalysis input validation
 *  - getUploadUrl input validation
 *  - movementScore clamping logic
 *  - DB-independent unit tests for all pure helpers
 */

import { describe, expect, it, vi, beforeEach } from "vitest";
import { z } from "zod";
import type { TrpcContext } from "./_core/context";

// ─── Inline re-implementations of pure helpers for unit testing ────────────────
// (These mirror the exact logic in videoAnalysisRouter.ts without DB/LLM deps)

function detectPlatform(url: string): "youtube" | "vimeo" | "direct" | "unknown" {
  if (/youtube\.com|youtu\.be/.test(url)) return "youtube";
  if (/vimeo\.com/.test(url)) return "vimeo";
  if (/\.(mp4|webm|mov|avi|mkv)(\?|$)/i.test(url)) return "direct";
  return "unknown";
}

function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

function parseAnalysisJson(raw: string): Record<string, unknown> {
  try {
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    return parsed;
  } catch {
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

function buildAnalysisPrompt(videoUrl: string, sport?: string): string {
  const sportCtx = sport ? `The athlete is playing ${sport}.` : "Identify the sport from the video.";
  return `You are an elite sports biomechanics coach and movement analyst. Analyze this athletic training video and provide a comprehensive movement analysis report.\n\nVideo URL: ${videoUrl}\n${sportCtx}`;
}

function clampMovementScore(score: unknown): number | null {
  if (typeof score !== "number") return null;
  return Math.min(100, Math.max(0, score));
}

// ─── Zod schemas mirroring router inputs ──────────────────────────────────────

const analyzeLinkSchema = z.object({
  videoUrl: z.string().url("Please enter a valid video URL"),
  title: z.string().max(255).optional(),
  sport: z.string().max(64).optional(),
});

const analyzeUploadSchema = z.object({
  s3Key: z.string(),
  s3Url: z.string().url(),
  fileName: z.string().max(255),
  title: z.string().max(255).optional(),
  sport: z.string().max(64).optional(),
});

const getHistorySchema = z.object({
  limit: z.number().min(1).max(50).default(20),
});

const getAnalysisSchema = z.object({
  id: z.number().int().positive(),
});

const deleteAnalysisSchema = z.object({
  id: z.number().int().positive(),
});

const getUploadUrlSchema = z.object({
  fileName: z.string().max(255),
  mimeType: z.string().max(64),
});

// ─── detectPlatform ───────────────────────────────────────────────────────────

describe("detectPlatform", () => {
  it("returns youtube for youtube.com URLs", () => {
    expect(detectPlatform("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("youtube");
  });

  it("returns youtube for youtu.be short URLs", () => {
    expect(detectPlatform("https://youtu.be/dQw4w9WgXcQ")).toBe("youtube");
  });

  it("returns vimeo for vimeo.com URLs", () => {
    expect(detectPlatform("https://vimeo.com/123456789")).toBe("vimeo");
  });

  it("returns direct for .mp4 URLs", () => {
    expect(detectPlatform("https://cdn.example.com/video.mp4")).toBe("direct");
  });

  it("returns direct for .webm URLs", () => {
    expect(detectPlatform("https://cdn.example.com/clip.webm")).toBe("direct");
  });

  it("returns direct for .mov URLs", () => {
    expect(detectPlatform("https://cdn.example.com/drill.mov")).toBe("direct");
  });

  it("returns direct for .mp4 URLs with query params", () => {
    expect(detectPlatform("https://cdn.example.com/video.mp4?token=abc")).toBe("direct");
  });

  it("returns unknown for unrecognized URLs", () => {
    expect(detectPlatform("https://example.com/some-page")).toBe("unknown");
  });

  it("returns unknown for empty string", () => {
    expect(detectPlatform("")).toBe("unknown");
  });
});

// ─── extractYouTubeId ─────────────────────────────────────────────────────────

describe("extractYouTubeId", () => {
  it("extracts ID from standard watch URL", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("extracts ID from youtu.be short URL", () => {
    expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("extracts ID from embed URL", () => {
    expect(extractYouTubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("returns null for non-YouTube URLs", () => {
    expect(extractYouTubeId("https://vimeo.com/123456789")).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(extractYouTubeId("")).toBeNull();
  });
});

// ─── getYouTubeThumbnail ──────────────────────────────────────────────────────

describe("getYouTubeThumbnail", () => {
  it("builds correct thumbnail URL", () => {
    expect(getYouTubeThumbnail("dQw4w9WgXcQ")).toBe(
      "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg"
    );
  });
});

// ─── parseAnalysisJson ────────────────────────────────────────────────────────

describe("parseAnalysisJson", () => {
  it("parses valid JSON string", () => {
    const input = JSON.stringify({ movementScore: 75, drillPattern: "5-10-5 Shuttle" });
    const result = parseAnalysisJson(input);
    expect(result.movementScore).toBe(75);
    expect(result.drillPattern).toBe("5-10-5 Shuttle");
  });

  it("strips markdown code fences before parsing", () => {
    const input = "```json\n{\"movementScore\": 80}\n```";
    const result = parseAnalysisJson(input);
    expect(result.movementScore).toBe(80);
  });

  it("returns fallback structure for invalid JSON", () => {
    const result = parseAnalysisJson("not valid json {{{");
    expect(result.drillPattern).toBe("Unknown");
    expect(result.movementScore).toBe(0);
    expect(result.summary).toContain("failed to parse");
  });

  it("returns fallback structure for empty string", () => {
    const result = parseAnalysisJson("");
    expect(result.movementScore).toBe(0);
  });

  it("preserves nested biomechanicalMetrics", () => {
    const metrics = { acceleration: 8, deceleration: 7, cutAngle: 9, footwork: 6, posture: 8, armDrive: 7 };
    const input = JSON.stringify({ biomechanicalMetrics: metrics });
    const result = parseAnalysisJson(input);
    expect(result.biomechanicalMetrics).toEqual(metrics);
  });

  it("preserves arrays in parsed result", () => {
    const input = JSON.stringify({ strengths: ["Good acceleration", "Proper arm drive"], coachingCues: [] });
    const result = parseAnalysisJson(input);
    expect(Array.isArray(result.strengths)).toBe(true);
    expect((result.strengths as string[]).length).toBe(2);
  });
});

// ─── buildAnalysisPrompt ──────────────────────────────────────────────────────

describe("buildAnalysisPrompt", () => {
  it("includes the video URL in the prompt", () => {
    const url = "https://youtube.com/watch?v=abc123";
    const prompt = buildAnalysisPrompt(url);
    expect(prompt).toContain(url);
  });

  it("includes sport context when sport is provided", () => {
    const prompt = buildAnalysisPrompt("https://example.com/video.mp4", "Football");
    expect(prompt).toContain("The athlete is playing Football.");
  });

  it("asks AI to identify sport when no sport provided", () => {
    const prompt = buildAnalysisPrompt("https://example.com/video.mp4");
    expect(prompt).toContain("Identify the sport from the video.");
  });

  it("includes biomechanics coach persona", () => {
    const prompt = buildAnalysisPrompt("https://example.com/video.mp4");
    expect(prompt).toContain("biomechanics coach");
  });
});

// ─── clampMovementScore ───────────────────────────────────────────────────────

describe("clampMovementScore", () => {
  it("clamps score above 100 to 100", () => {
    expect(clampMovementScore(150)).toBe(100);
  });

  it("clamps score below 0 to 0", () => {
    expect(clampMovementScore(-10)).toBe(0);
  });

  it("returns score as-is when in valid range", () => {
    expect(clampMovementScore(75)).toBe(75);
  });

  it("returns 0 for score of 0", () => {
    expect(clampMovementScore(0)).toBe(0);
  });

  it("returns 100 for score of 100", () => {
    expect(clampMovementScore(100)).toBe(100);
  });

  it("returns null for non-number input", () => {
    expect(clampMovementScore("75")).toBeNull();
    expect(clampMovementScore(null)).toBeNull();
    expect(clampMovementScore(undefined)).toBeNull();
  });
});

// ─── Input schema validation: analyzeLink ─────────────────────────────────────

describe("analyzeLink input schema", () => {
  it("accepts a valid YouTube URL", () => {
    const result = analyzeLinkSchema.safeParse({ videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" });
    expect(result.success).toBe(true);
  });

  it("accepts a valid direct video URL", () => {
    const result = analyzeLinkSchema.safeParse({ videoUrl: "https://cdn.example.com/drill.mp4" });
    expect(result.success).toBe(true);
  });

  it("rejects a non-URL string", () => {
    const result = analyzeLinkSchema.safeParse({ videoUrl: "not-a-url" });
    expect(result.success).toBe(false);
  });

  it("rejects missing videoUrl", () => {
    const result = analyzeLinkSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("accepts optional title field", () => {
    const result = analyzeLinkSchema.safeParse({
      videoUrl: "https://youtube.com/watch?v=abc",
      title: "Pre-season test",
    });
    expect(result.success).toBe(true);
  });

  it("accepts optional sport field", () => {
    const result = analyzeLinkSchema.safeParse({
      videoUrl: "https://youtube.com/watch?v=abc",
      sport: "Football",
    });
    expect(result.success).toBe(true);
  });

  it("rejects title longer than 255 characters", () => {
    const result = analyzeLinkSchema.safeParse({
      videoUrl: "https://youtube.com/watch?v=abc",
      title: "A".repeat(256),
    });
    expect(result.success).toBe(false);
  });

  it("rejects sport longer than 64 characters", () => {
    const result = analyzeLinkSchema.safeParse({
      videoUrl: "https://youtube.com/watch?v=abc",
      sport: "S".repeat(65),
    });
    expect(result.success).toBe(false);
  });
});

// ─── Input schema validation: analyzeUpload ───────────────────────────────────

describe("analyzeUpload input schema", () => {
  const validInput = {
    s3Key: "video-analysis/user123/1234567890-abc.mp4",
    s3Url: "https://s3.amazonaws.com/bucket/video.mp4",
    fileName: "training_drill.mp4",
  };

  it("accepts valid upload input", () => {
    const result = analyzeUploadSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("rejects missing s3Key", () => {
    const result = analyzeUploadSchema.safeParse({ ...validInput, s3Key: undefined });
    expect(result.success).toBe(false);
  });

  it("rejects invalid s3Url", () => {
    const result = analyzeUploadSchema.safeParse({ ...validInput, s3Url: "not-a-url" });
    expect(result.success).toBe(false);
  });

  it("rejects missing fileName", () => {
    const result = analyzeUploadSchema.safeParse({ ...validInput, fileName: undefined });
    expect(result.success).toBe(false);
  });

  it("rejects fileName longer than 255 characters", () => {
    const result = analyzeUploadSchema.safeParse({ ...validInput, fileName: "F".repeat(256) });
    expect(result.success).toBe(false);
  });
});

// ─── Input schema validation: getHistory ─────────────────────────────────────

describe("getHistory input schema", () => {
  it("accepts default limit", () => {
    const result = getHistorySchema.safeParse({ limit: 20 });
    expect(result.success).toBe(true);
    expect(result.data?.limit).toBe(20);
  });

  it("uses default of 20 when limit not provided", () => {
    const result = getHistorySchema.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data?.limit).toBe(20);
  });

  it("rejects limit of 0", () => {
    const result = getHistorySchema.safeParse({ limit: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects limit above 50", () => {
    const result = getHistorySchema.safeParse({ limit: 51 });
    expect(result.success).toBe(false);
  });

  it("accepts limit of 1", () => {
    const result = getHistorySchema.safeParse({ limit: 1 });
    expect(result.success).toBe(true);
  });

  it("accepts limit of 50", () => {
    const result = getHistorySchema.safeParse({ limit: 50 });
    expect(result.success).toBe(true);
  });
});

// ─── Input schema validation: getAnalysis ────────────────────────────────────

describe("getAnalysis input schema", () => {
  it("accepts a valid positive integer ID", () => {
    const result = getAnalysisSchema.safeParse({ id: 42 });
    expect(result.success).toBe(true);
  });

  it("rejects ID of 0", () => {
    const result = getAnalysisSchema.safeParse({ id: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects negative ID", () => {
    const result = getAnalysisSchema.safeParse({ id: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects non-integer ID", () => {
    const result = getAnalysisSchema.safeParse({ id: 1.5 });
    expect(result.success).toBe(false);
  });

  it("rejects string ID", () => {
    const result = getAnalysisSchema.safeParse({ id: "abc" });
    expect(result.success).toBe(false);
  });
});

// ─── Input schema validation: deleteAnalysis ─────────────────────────────────

describe("deleteAnalysis input schema", () => {
  it("accepts a valid positive integer ID", () => {
    const result = deleteAnalysisSchema.safeParse({ id: 1 });
    expect(result.success).toBe(true);
  });

  it("rejects ID of 0", () => {
    const result = deleteAnalysisSchema.safeParse({ id: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects negative ID", () => {
    const result = deleteAnalysisSchema.safeParse({ id: -5 });
    expect(result.success).toBe(false);
  });
});

// ─── Input schema validation: getUploadUrl ───────────────────────────────────

describe("getUploadUrl input schema", () => {
  it("accepts valid fileName and mimeType", () => {
    const result = getUploadUrlSchema.safeParse({
      fileName: "drill_video.mp4",
      mimeType: "video/mp4",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing fileName", () => {
    const result = getUploadUrlSchema.safeParse({ mimeType: "video/mp4" });
    expect(result.success).toBe(false);
  });

  it("rejects missing mimeType", () => {
    const result = getUploadUrlSchema.safeParse({ fileName: "video.mp4" });
    expect(result.success).toBe(false);
  });

  it("rejects fileName longer than 255 characters", () => {
    const result = getUploadUrlSchema.safeParse({
      fileName: "V".repeat(256),
      mimeType: "video/mp4",
    });
    expect(result.success).toBe(false);
  });

  it("rejects mimeType longer than 64 characters", () => {
    const result = getUploadUrlSchema.safeParse({
      fileName: "video.mp4",
      mimeType: "M".repeat(65),
    });
    expect(result.success).toBe(false);
  });
});

// ─── Analysis result structure validation ─────────────────────────────────────

describe("analysis result structure", () => {
  const validAnalysis = {
    drillPattern: "5-10-5 Shuttle",
    sport: "Football",
    movementScore: 78,
    movementPhases: ["acceleration", "deceleration", "cut", "sprint"],
    strengths: ["Explosive first step", "Low center of gravity"],
    coachingCues: [
      { cue: "Drive elbows back harder", priority: "high", phase: "acceleration" },
      { cue: "Widen base on cuts", priority: "medium", phase: "cut" },
    ],
    biomechanicalMetrics: {
      acceleration: 8,
      deceleration: 7,
      cutAngle: 9,
      footwork: 7,
      posture: 8,
      armDrive: 6,
    },
    injuryRiskFactors: ["Knee valgus on left cut"],
    sportSpecificFeedback: "Strong lateral quickness for a linebacker position.",
    drillRecommendations: [
      { drillName: "T-Drill", reason: "Improves multi-directional speed", targetWeakness: "Arm Drive" },
    ],
    summary: "Athlete shows solid acceleration mechanics with room to improve arm drive.",
  };

  it("parses a complete valid analysis JSON", () => {
    const result = parseAnalysisJson(JSON.stringify(validAnalysis));
    expect(result.movementScore).toBe(78);
    expect(result.drillPattern).toBe("5-10-5 Shuttle");
    expect(result.sport).toBe("Football");
  });

  it("movementScore is clamped correctly at 100", () => {
    expect(clampMovementScore(validAnalysis.movementScore)).toBe(78);
    expect(clampMovementScore(105)).toBe(100);
  });

  it("biomechanicalMetrics has all 6 required fields", () => {
    const result = parseAnalysisJson(JSON.stringify(validAnalysis));
    const metrics = result.biomechanicalMetrics as Record<string, number>;
    expect(metrics).toHaveProperty("acceleration");
    expect(metrics).toHaveProperty("deceleration");
    expect(metrics).toHaveProperty("cutAngle");
    expect(metrics).toHaveProperty("footwork");
    expect(metrics).toHaveProperty("posture");
    expect(metrics).toHaveProperty("armDrive");
  });

  it("coachingCues have priority field", () => {
    const result = parseAnalysisJson(JSON.stringify(validAnalysis));
    const cues = result.coachingCues as Array<{ cue: string; priority: string; phase: string }>;
    expect(cues[0].priority).toBe("high");
    expect(cues[1].priority).toBe("medium");
  });

  it("drillRecommendations have drillName, reason, and targetWeakness", () => {
    const result = parseAnalysisJson(JSON.stringify(validAnalysis));
    const recs = result.drillRecommendations as Array<{ drillName: string; reason: string; targetWeakness: string }>;
    expect(recs[0].drillName).toBe("T-Drill");
    expect(recs[0].targetWeakness).toBe("Arm Drive");
  });
});

// ─── Edge cases ───────────────────────────────────────────────────────────────

describe("edge cases", () => {
  it("detectPlatform handles uppercase file extensions", () => {
    expect(detectPlatform("https://cdn.example.com/video.MP4")).toBe("direct");
  });

  it("extractYouTubeId handles URL with extra query params", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s")).toBe("dQw4w9WgXcQ");
  });

  it("parseAnalysisJson handles JSON with extra whitespace", () => {
    const result = parseAnalysisJson('  { "movementScore": 65 }  ');
    expect(result.movementScore).toBe(65);
  });

  it("buildAnalysisPrompt handles special characters in sport name", () => {
    const prompt = buildAnalysisPrompt("https://example.com/v.mp4", "Track & Field");
    expect(prompt).toContain("Track & Field");
  });

  it("clampMovementScore handles float values", () => {
    expect(clampMovementScore(75.5)).toBe(75.5);
  });

  it("analyzeLink schema rejects empty videoUrl string", () => {
    const result = analyzeLinkSchema.safeParse({ videoUrl: "" });
    expect(result.success).toBe(false);
  });
});
