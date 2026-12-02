import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  json,
  float,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Analyses ────────────────────────────────────────────────────────────────

export const analyses = mysqlTable("analyses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sport: mysqlEnum("sport", ["running", "catching", "cone_drills", "sprint", "combine"]).notNull(),
  movementType: varchar("movementType", { length: 128 }).notNull(),
  videoKey: varchar("videoKey", { length: 512 }),
  videoUrl: varchar("videoUrl", { length: 1024 }),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"])
    .default("pending")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = typeof analyses.$inferInsert;

// ─── Analysis Results ─────────────────────────────────────────────────────────

export const analysisResults = mysqlTable("analysisResults", {
  id: int("id").autoincrement().primaryKey(),
  analysisId: int("analysisId").notNull(),
  formScore: float("formScore"),
  overallGrade: varchar("overallGrade", { length: 4 }),
  phaseBreakdown: json("phaseBreakdown"),
  jointAngles: json("jointAngles"),
  muscleActivation: json("muscleActivation"),
  coachingTips: json("coachingTips"),
  keyMetrics: json("keyMetrics"),
  technicalAnalysis: json("technicalAnalysis"), // evidence-labelled technical biomechanics report
  summary: text("summary"),
  symmetryAnalysis: json("symmetryAnalysis"),
  poseKeypoints: json("poseKeypoints"),       // YOLO11 17-pt + MediaPipe 33-pt keypoints
  poseVideoInfo: json("poseVideoInfo"),         // video metadata (fps, frames, duration)
  annotatedFrameUrl: varchar("annotatedFrameUrl", { length: 1024 }), // S3 URL of skeleton overlay
  mediapipeFrameUrl: varchar("mediapipeFrameUrl", { length: 1024 }), // S3 URL of MediaPipe overlay
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AnalysisResult = typeof analysisResults.$inferSelect;
export type InsertAnalysisResult = typeof analysisResults.$inferInsert;

// ─── Cone Drill Sessions ──────────────────────────────────────────────────────

export const coneDrillSessions = mysqlTable("coneDrillSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  drillType: varchar("drillType", { length: 128 }).notNull(),
  completionTime: float("completionTime").notNull(),
  splitTimes: json("splitTimes"),
  agilityScore: float("agilityScore"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ConeDrillSession = typeof coneDrillSessions.$inferSelect;
export type InsertConeDrillSession = typeof coneDrillSessions.$inferInsert;

// ─── Media Assets (4K video/photo uploads) ───────────────────────────────────

export const mediaAssets = mysqlTable("mediaAssets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  analysisId: int("analysisId"),                          // optional link to analysis
  type: mysqlEnum("type", ["video", "photo"]).notNull(),
  resolution: mysqlEnum("resolution", ["720p", "1080p", "4k"]).default("1080p").notNull(),
  width: int("width"),                                    // pixel width
  height: int("height"),                                  // pixel height
  fps: float("fps"),                                      // frames per second
  durationMs: int("durationMs"),                          // duration in milliseconds
  fileSizeBytes: int("fileSizeBytes"),
  mimeType: varchar("mimeType", { length: 64 }),
  s3Key: varchar("s3Key", { length: 512 }).notNull(),
  s3Url: varchar("s3Url", { length: 1024 }).notNull(),
  thumbnailUrl: varchar("thumbnailUrl", { length: 1024 }), // first-frame thumbnail
  status: mysqlEnum("status", ["uploading", "ready", "processing", "error"]).default("uploading").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type InsertMediaAsset = typeof mediaAssets.$inferInsert;

// ─── Edit Sessions (CapCut-style editor state) ────────────────────────────────

export const editSessions = mysqlTable("editSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  analysisId: int("analysisId"),
  mediaAssetId: int("mediaAssetId"),
  trimStartMs: int("trimStartMs").default(0).notNull(),   // trim in-point (ms)
  trimEndMs: int("trimEndMs"),                            // trim out-point (ms), null = end of clip
  playbackSpeed: float("playbackSpeed").default(1.0).notNull(), // 0.25 / 0.5 / 1.0 / 2.0
  overlayType: mysqlEnum("overlayType", ["none", "yolo", "mediapipe", "both"]).default("both").notNull(),
  annotations: json("annotations"),                       // [{type, x, y, text, color, frameMs}]
  exportResolution: mysqlEnum("exportResolution", ["720p", "1080p", "4k"]).default("1080p").notNull(),
  exportUrl: varchar("exportUrl", { length: 1024 }),      // S3 URL of exported clip
  exportStatus: mysqlEnum("exportStatus", ["pending", "processing", "ready", "failed"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EditSession = typeof editSessions.$inferSelect;
export type InsertEditSession = typeof editSessions.$inferInsert;
