import { bigint, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  /** Google OAuth subject ID — set when user signs in with Google */
  googleId: varchar("googleId", { length: 128 }),
  /** Profile picture URL from Google OAuth */
  avatarUrl: text("avatarUrl"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// TODO: Add your tables here

/**
 * Training video uploads — stores S3 metadata for each uploaded video.
 * File bytes live in S3; this table holds the reference and coaching metadata.
 */
export const videoUploads = mysqlTable("video_uploads", {
  id: int("id").autoincrement().primaryKey(),
  /** Uploader's openId (nullable for anonymous uploads) */
  uploaderOpenId: varchar("uploaderOpenId", { length: 64 }),
  /** Human-readable title given by the uploader */
  title: varchar("title", { length: 255 }).notNull(),
  /** S3 object key for the video file */
  s3Key: varchar("s3Key", { length: 512 }).notNull(),
  /** Public CDN URL for the video */
  videoUrl: text("videoUrl").notNull(),
  /** S3 key for the thumbnail image (optional) */
  thumbnailKey: varchar("thumbnailKey", { length: 512 }),
  /** Public CDN URL for the thumbnail */
  thumbnailUrl: text("thumbnailUrl"),
  /** Sport category e.g. Football, Soccer */
  sport: varchar("sport", { length: 64 }),
  /** Drill name or ID this video demonstrates */
  drillName: varchar("drillName", { length: 128 }),
  /** Optional coaching notes */
  notes: text("notes"),
  /** Video duration in seconds */
  durationSeconds: int("durationSeconds"),
  /** File size in bytes */
  fileSizeBytes: bigint("fileSizeBytes", { mode: "number" }),
  /** MIME type e.g. video/mp4 */
  mimeType: varchar("mimeType", { length: 64 }),
  /** Processing status */
  status: mysqlEnum("status", ["uploading", "ready", "error"]).default("uploading").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VideoUpload = typeof videoUploads.$inferSelect;
export type InsertVideoUpload = typeof videoUploads.$inferInsert;

/**
 * Subscriptions — tracks active Stripe subscriptions per user.
 * Only essential Stripe IDs are stored; status is cached for fast gating.
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId from Manus OAuth */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Stripe Customer ID */
  stripeCustomerId: varchar("stripeCustomerId", { length: 64 }),
  /** Stripe Subscription ID (null for one-time purchases) */
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 64 }),
  /** Stripe Price ID for the subscribed plan */
  stripePriceId: varchar("stripePriceId", { length: 64 }),
  /** Plan tier: free | pro | elite */
  plan: mysqlEnum("plan", ["free", "pro", "elite"]).default("free").notNull(),
  /** Cached subscription status from Stripe */
  status: mysqlEnum("status", ["active", "canceled", "past_due", "trialing", "incomplete"]).default("active").notNull(),
  /** Subscription period end timestamp (UTC ms) */
  currentPeriodEnd: bigint("currentPeriodEnd", { mode: "number" }),
  /** Video analysis credits remaining (Pro=20/mo, Elite=unlimited=-1) */
  videoCredits: int("videoCredits").default(3).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Payment history — minimal log of completed payments for the user dashboard.
 */
export const paymentHistory = mysqlTable("payment_history", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Stripe Payment Intent or Invoice ID */
  stripePaymentId: varchar("stripePaymentId", { length: 128 }).notNull(),
  /** Plan purchased */
  plan: varchar("plan", { length: 32 }).notNull(),
  /** Amount in cents */
  amountCents: int("amountCents").notNull(),
  /** Currency code e.g. usd */
  currency: varchar("currency", { length: 8 }).default("usd").notNull(),
  /** Payment status */
  status: mysqlEnum("status", ["succeeded", "failed", "refunded"]).default("succeeded").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PaymentHistory = typeof paymentHistory.$inferSelect;
export type InsertPaymentHistory = typeof paymentHistory.$inferInsert;

/**
 * Social video links — stores YouTube, TikTok, Instagram, Google Drive links
 * saved by coaches for drills. No file bytes stored here — just the URL + metadata.
 */
export const socialVideoLinks = mysqlTable("social_video_links", {
  id: int("id").autoincrement().primaryKey(),
  /** Saver's openId (nullable for anonymous) */
  saverOpenId: varchar("saverOpenId", { length: 64 }),
  /** Human-readable title */
  title: varchar("title", { length: 255 }).notNull(),
  /** Original URL as pasted by the user */
  url: text("url").notNull(),
  /** Detected platform: youtube | tiktok | instagram | google_drive | vimeo | direct | unknown */
  platform: varchar("platform", { length: 32 }).notNull().default("unknown"),
  /** Platform-specific video/post ID */
  platformVideoId: varchar("platformVideoId", { length: 256 }),
  /** Computed embed URL (null if not embeddable) */
  embedUrl: text("embedUrl"),
  /** Thumbnail URL if available */
  thumbnailUrl: text("thumbnailUrl"),
  /** Sport category e.g. Football, Basketball */
  sport: varchar("sport", { length: 64 }),
  /** Drill name or ID this video demonstrates */
  drillName: varchar("drillName", { length: 128 }),
  /** Optional coaching notes */
  notes: text("notes"),
  /** Trainer/coach name (e.g. Footwork King) */
  trainerName: varchar("trainerName", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SocialVideoLink = typeof socialVideoLinks.$inferSelect;
export type InsertSocialVideoLink = typeof socialVideoLinks.$inferInsert;

/**
 * Documents — stores uploaded PDFs, playbooks, drill sheets, images, and other files.
 * File bytes live in S3; this table holds metadata and organizational info.
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  /** Uploader's openId (nullable for anonymous) */
  uploaderOpenId: varchar("uploaderOpenId", { length: 64 }),
  /** Human-readable document title */
  title: varchar("title", { length: 255 }).notNull(),
  /** Optional description or summary */
  description: text("description"),
  /** S3 object key for the file */
  s3Key: varchar("s3Key", { length: 512 }).notNull(),
  /** Public CDN URL for the file */
  fileUrl: text("fileUrl").notNull(),
  /** Original filename as uploaded */
  originalFilename: varchar("originalFilename", { length: 255 }).notNull(),
  /** MIME type e.g. application/pdf, image/png */
  mimeType: varchar("mimeType", { length: 128 }).notNull(),
  /** File size in bytes */
  fileSizeBytes: bigint("fileSizeBytes", { mode: "number" }),
  /** Document category */
  category: mysqlEnum("category", [
    "playbook",
    "drill_sheet",
    "training_plan",
    "scouting_report",
    "technique_guide",
    "image",
    "other"
  ]).default("other").notNull(),
  /** Sport this document relates to */
  sport: varchar("sport", { length: 64 }),
  /** Drill name or ID this document relates to */
  drillName: varchar("drillName", { length: 128 }),
  /** Position group e.g. WR, DB, QB */
  positionGroup: varchar("positionGroup", { length: 64 }),
  /** Coach or source name */
  sourceName: varchar("sourceName", { length: 128 }),
  /** University or organization */
  organization: varchar("organization", { length: 128 }),
  /** Tags as comma-separated string */
  tags: text("tags"),
  /** Whether this document is publicly visible */
  isPublic: int("isPublic").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * In-app notifications — custom alerts, reminders, and announcements.
 * Supports user-specific and broadcast (null recipientOpenId) notifications.
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  /** Recipient's openId — null means broadcast to all users */
  recipientOpenId: varchar("recipientOpenId", { length: 64 }),
  /** Sender's openId — null means system-generated */
  senderOpenId: varchar("senderOpenId", { length: 64 }),
  /** Notification type for icon/color theming */
  type: mysqlEnum("type", [
    "drill_reminder",
    "training_alert",
    "team_announcement",
    "video_ready",
    "document_shared",
    "achievement",
    "system",
    "assessment_reminder",
  ]).default("system").notNull(),
  /** Short notification title */
  title: varchar("title", { length: 255 }).notNull(),
  /** Full notification message body */
  message: text("message").notNull(),
  /** Optional deep-link URL within the app */
  linkUrl: varchar("linkUrl", { length: 512 }),
  /** Optional link label text */
  linkLabel: varchar("linkLabel", { length: 128 }),
  /** Whether the recipient has read this notification */
  isRead: int("isRead").default(0).notNull(),
  /** Whether this is a broadcast (shown to all users) */
  isBroadcast: int("isBroadcast").default(0).notNull(),
  /** Scheduled delivery time (null = immediate) */
  scheduledAt: timestamp("scheduledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Media Gallery — photos and videos uploaded by coaches.
 * Supports device upload and camera capture; bytes live in S3.
 */
export const mediaItems = mysqlTable("media_items", {
  id: int("id").autoincrement().primaryKey(),
  uploaderOpenId: varchar("uploaderOpenId", { length: 64 }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  /** 'photo' | 'video' */
  mediaType: varchar("mediaType", { length: 16 }).notNull().default("photo"),
  s3Key: varchar("s3Key", { length: 512 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  thumbnailUrl: text("thumbnailUrl"),
  originalFilename: varchar("originalFilename", { length: 255 }).notNull(),
  mimeType: varchar("mimeType", { length: 128 }).notNull(),
  fileSizeBytes: bigint("fileSizeBytes", { mode: "number" }),
  durationSeconds: int("durationSeconds"),
  width: int("width"),
  height: int("height"),
  sport: varchar("sport", { length: 64 }),
  drillName: varchar("drillName", { length: 128 }),
  positionGroup: varchar("positionGroup", { length: 64 }),
  tags: text("tags"),
  /** 'upload' | 'camera' */
  captureSource: varchar("captureSource", { length: 32 }).default("upload"),
  isPublic: int("isPublic").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MediaItem = typeof mediaItems.$inferSelect;
export type InsertMediaItem = typeof mediaItems.$inferInsert;

/**
 * Coaches Courses -- structured learning content for coaches.
 * Supports three media types: video streams, audio streams, and books/reading materials.
 * File bytes (audio/video) live in S3 or external URLs; book content can be inline text or S3 PDF.
 */
export const courses = mysqlTable("courses", {
  id: int("id").autoincrement().primaryKey(),
  /** Author/instructor openId (null = system/admin content) */
  authorOpenId: varchar("authorOpenId", { length: 64 }),
  /** Course title */
  title: varchar("title", { length: 255 }).notNull(),
  /** Short description shown on card */
  description: text("description"),
  /** Full course content / chapter text (for books) */
  content: text("content"),
  /** Media type: video | audio | book */
  mediaType: mysqlEnum("mediaType", ["video", "audio", "book"]).notNull().default("video"),
  /** Instructor/author display name */
  instructorName: varchar("instructorName", { length: 128 }),
  /** Instructor title or credential */
  instructorTitle: varchar("instructorTitle", { length: 128 }),
  /** Thumbnail/cover image URL */
  thumbnailUrl: text("thumbnailUrl"),
  /** Primary media URL (stream URL, S3 URL, or external link) */
  mediaUrl: text("mediaUrl"),
  /** S3 key if media is stored internally */
  s3Key: varchar("s3Key", { length: 512 }),
  /** Duration in seconds (for audio/video) */
  durationSeconds: int("durationSeconds"),
  /** Number of pages (for books) */
  pageCount: int("pageCount"),
  /** Sport category */
  sport: varchar("sport", { length: 64 }),
  /** Skill level */
  level: mysqlEnum("level", ["beginner", "intermediate", "advanced", "elite"]).default("beginner").notNull(),
  /** Subject category */
  category: varchar("category", { length: 64 }).default("general").notNull(),
  /** Tags as comma-separated string */
  tags: text("tags"),
  /** Whether this course is featured/highlighted */
  isFeatured: int("isFeatured").default(0).notNull(),
  /** Whether this course is publicly visible */
  isPublic: int("isPublic").default(1).notNull(),
  /** Sort order for display */
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Course = typeof courses.$inferSelect;
export type InsertCourse = typeof courses.$inferInsert;

/**
 * Course progress -- tracks each user's progress through each course.
 */
export const courseProgress = mysqlTable("course_progress", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Course ID */
  courseId: int("courseId").notNull(),
  /** Progress status */
  status: mysqlEnum("status", ["not_started", "in_progress", "completed"]).default("not_started").notNull(),
  /** Playback position in seconds (for audio/video) */
  positionSeconds: int("positionSeconds").default(0).notNull(),
  /** Last page read (for books) */
  lastPage: int("lastPage").default(0).notNull(),
  /** Completion percentage 0-100 */
  progressPercent: int("progressPercent").default(0).notNull(),
  /** Timestamp when course was completed */
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CourseProgress = typeof courseProgress.$inferSelect;
export type InsertCourseProgress = typeof courseProgress.$inferInsert;
// ─── Injury Prevention ────────────────────────────────────────────────────────

/**
 * Injury prevention protocols — body-part-specific exercise programs
 * covering warm-up, strengthening, mobility, and drill safety guidelines.
 */
export const injuryProtocols = mysqlTable("injury_protocols", {
  id: int("id").autoincrement().primaryKey(),
  /** Protocol title */
  title: varchar("title", { length: 255 }).notNull(),
  /** Short summary */
  description: text("description"),
  /** Primary body part: ankle, knee, hip, hamstring, groin, lower_back, shoulder, acl, general */
  bodyPart: varchar("bodyPart", { length: 64 }).notNull(),
  /** Risk level: low, moderate, high, critical */
  riskLevel: mysqlEnum("riskLevel", ["low", "moderate", "high", "critical"]).default("moderate").notNull(),
  /** Phase: prevention, prehab, rehab, return_to_play */
  phase: mysqlEnum("phase", ["prevention", "prehab", "rehab", "return_to_play"]).default("prevention").notNull(),
  /** Sport specificity: All Sports, Football, Soccer, Basketball, etc. */
  sport: varchar("sport", { length: 64 }).default("All Sports"),
  /** JSON array of exercises [{name, sets, reps, duration, cue, videoUrl}] */
  exercises: text("exercises").notNull(),
  /** Drill safety tips related to this body part */
  drillSafetyTips: text("drillSafetyTips"),
  /** Warning signs to watch for */
  warningSigns: text("warningSigns"),
  /** Estimated protocol duration in minutes */
  durationMinutes: int("durationMinutes"),
  /** Frequency recommendation e.g. "3x per week" */
  frequency: varchar("frequency", { length: 64 }),
  /** Equipment needed */
  equipment: varchar("equipment", { length: 255 }),
  /** Author openId (null = system seed) */
  authorOpenId: varchar("authorOpenId", { length: 64 }),
  /** Whether to show in public library */
  isPublic: int("isPublic").default(1).notNull(),
  /** Sort order */
  sortOrder: int("sortOrder").default(99).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type InjuryProtocol = typeof injuryProtocols.$inferSelect;
export type InsertInjuryProtocol = typeof injuryProtocols.$inferInsert;

/**
 * User injury log — tracks past and current injuries for authenticated users.
 */
export const injuryLog = mysqlTable("injury_log", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Body part affected */
  bodyPart: varchar("bodyPart", { length: 64 }).notNull(),
  /** Injury type / description */
  injuryType: varchar("injuryType", { length: 255 }).notNull(),
  /** Severity: mild, moderate, severe */
  severity: mysqlEnum("severity", ["mild", "moderate", "severe"]).default("mild").notNull(),
  /** Current status: active, recovering, resolved */
  status: mysqlEnum("status", ["active", "recovering", "resolved"]).default("active").notNull(),
  /** Date of injury (stored as UTC timestamp) */
  injuryDate: timestamp("injuryDate").notNull(),
  /** Date resolved (nullable) */
  resolvedDate: timestamp("resolvedDate"),
  /** Notes from the athlete */
  notes: text("notes"),
  /** Linked protocol ID (optional) */
  protocolId: int("protocolId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type InjuryLog = typeof injuryLog.$inferSelect;
export type InsertInjuryLog = typeof injuryLog.$inferInsert;

// ─── Hydration Tracker ────────────────────────────────────────────────────────

/**
 * Hydration log — each row is one drink/intake event for a user.
 */
export const hydrationLog = mysqlTable("hydration_log", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Amount consumed in fluid ounces */
  amountOz: int("amountOz").notNull(),
  /** Optional note (e.g. "sports drink", "coffee") */
  note: varchar("note", { length: 255 }),
  /** UTC timestamp of when the drink was logged */
  loggedAt: timestamp("loggedAt").defaultNow().notNull(),
});
export type HydrationLog = typeof hydrationLog.$inferSelect;
export type InsertHydrationLog = typeof hydrationLog.$inferInsert;

/**
 * Per-user hydration settings — daily goal, reminder interval, weight, activity level.
 */
export const hydrationSettings = mysqlTable("hydration_settings", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId — one row per user */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull().unique(),
  /** Daily water goal in fluid ounces (default 64 oz / 8 cups) */
  dailyGoalOz: int("dailyGoalOz").default(64).notNull(),
  /** Body weight in lbs (used for smart goal calculation) */
  weightLbs: int("weightLbs").default(150).notNull(),
  /** Activity level: sedentary, moderate, active, athlete */
  activityLevel: mysqlEnum("activityLevel", ["sedentary", "moderate", "active", "athlete"]).default("moderate").notNull(),
  /** Reminder interval in minutes (20, 30, 45, 60, 90) */
  reminderIntervalMin: int("reminderIntervalMin").default(30).notNull(),
  /** Whether browser notifications are enabled */
  notificationsEnabled: mysqlEnum("notificationsEnabled", ["yes", "no"]).default("no").notNull(),
  /** Preferred unit: oz or ml */
  unit: mysqlEnum("unit", ["oz", "ml"]).default("oz").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type HydrationSettings = typeof hydrationSettings.$inferSelect;
export type InsertHydrationSettings = typeof hydrationSettings.$inferInsert;

// ─── PERFORMANCE TESTS ────────────────────────────────────────────────────────
/**
 * Stores individual athletic performance test results.
 * Covers: 40-yard dash, 5-10-5 shuttle, short shuttle (L-drill), vertical jump, broad jump.
 */
export const performanceTests = mysqlTable("performance_tests", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId — nullable for guest/anonymous tests */
  userOpenId: varchar("userOpenId", { length: 64 }),
  /** Test type */
  testType: mysqlEnum("testType", [
    "forty_yard_dash",
    "shuttle_5_10_5",
    "short_shuttle",
    "vertical_jump",
    "broad_jump",
  ]).notNull(),
  /** Primary result value: time in milliseconds for timed tests, distance in inches for jumps */
  primaryValue: int("primaryValue").notNull(),
  /** Split 1 time in ms (e.g., 10yd split for 40yd dash, 5yd split for shuttle) */
  split1Ms: int("split1Ms"),
  /** Split 2 time in ms (e.g., 20yd split for 40yd dash, 10yd split for shuttle) */
  split2Ms: int("split2Ms"),
  /** Reaction time in ms (time from ready signal to first movement) */
  reactionTimeMs: int("reactionTimeMs"),
  /** Sport position context: QB, RB, WR, LB, DB, OL, DL, etc. */
  position: varchar("position", { length: 32 }),
  /** Unit for jump tests: inches or cm */
  unit: mysqlEnum("unit", ["inches", "cm", "ms"]).default("ms").notNull(),
  /** Optional notes from the athlete/coach */
  notes: text("notes"),
  /** Whether this is a personal record at time of saving */
  isPR: mysqlEnum("isPR", ["yes", "no"]).default("no").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PerformanceTest = typeof performanceTests.$inferSelect;
export type InsertPerformanceTest = typeof performanceTests.$inferInsert;

/**
 * Sport assessment snapshots — scored, repeatable five-metric assessments that
 * connect existing timer results to an athlete's sport-specific progression.
 * Values are stored as JSON so the one assessment record remains atomic.
 */
export const progressionAssessments = mysqlTable("progression_assessments", {
  id: int("id").autoincrement().primaryKey(),
  /** Owner's Manus OAuth identifier */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Sport profile selected for this assessment */
  sport: varchar("sport", { length: 64 }).notNull(),
  /** Position or athlete role selected within the sport */
  position: varchar("position", { length: 64 }).notNull(),
  /** Chosen age band used to calibrate training targets */
  ageBand: varchar("ageBand", { length: 16 }),
  /** Chosen benchmark group used to calibrate training targets */
  benchmarkGender: varchar("benchmarkGender", { length: 16 }),
  /** Composite 0–100 progression score */
  score: int("score").notNull(),
  /** Foundation | Build | Compete | Perform */
  stage: mysqlEnum("stage", ["foundation", "build", "compete", "perform"]).notNull(),
  /** JSON record of five normalized test values */
  metricValuesJson: text("metricValuesJson").notNull(),
  /** JSON list of the two lowest-scoring movement qualities */
  focusAreasJson: text("focusAreasJson").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ProgressionAssessment = typeof progressionAssessments.$inferSelect;
export type InsertProgressionAssessment = typeof progressionAssessments.$inferInsert;

/** Athlete-owned demographic benchmark and team-sharing preferences. */
export const athleteProfiles = mysqlTable("athlete_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull().unique(),
  preferredSport: varchar("preferredSport", { length: 64 }).notNull().default("Football"),
  ageBand: varchar("ageBand", { length: 16 }).notNull().default("18-22"),
  benchmarkGender: varchar("benchmarkGender", { length: 16 }).notNull().default("male"),
  /** Athletes explicitly decide whether joined-team coaches can compare results. */
  teamShareOptIn: int("teamShareOptIn").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type AthleteProfile = typeof athleteProfiles.$inferSelect;
export type InsertAthleteProfile = typeof athleteProfiles.$inferInsert;

/** Coach-owned team workspace. Athletes join only with the displayed invitation code. */
export const assessmentTeams = mysqlTable("assessment_teams", {
  id: int("id").autoincrement().primaryKey(),
  ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(),
  name: varchar("name", { length: 128 }).notNull(),
  sport: varchar("sport", { length: 64 }).notNull(),
  inviteCode: varchar("inviteCode", { length: 16 }).notNull().unique(),
  description: varchar("description", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type AssessmentTeam = typeof assessmentTeams.$inferSelect;
export type InsertAssessmentTeam = typeof assessmentTeams.$inferInsert;

/** Explicit team roster membership; no athlete data is surfaced without opt-in. */
export const assessmentTeamMembers = mysqlTable("assessment_team_members", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  role: mysqlEnum("role", ["coach", "athlete"]).notNull().default("athlete"),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("assessment_team_member_unique").on(table.teamId, table.userOpenId),
]);
export type AssessmentTeamMember = typeof assessmentTeamMembers.$inferSelect;
export type InsertAssessmentTeamMember = typeof assessmentTeamMembers.$inferInsert;

/** Per-athlete retest cadence. The durable heartbeat task is referenced by task UID. */
export const assessmentReminderSettings = mysqlTable("assessment_reminder_settings", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull().unique(),
  sport: varchar("sport", { length: 64 }).notNull().default("Football"),
  intervalWeeks: int("intervalWeeks").notNull().default(4),
  enabled: int("enabled").notNull().default(0),
  progressNotifications: int("progressNotifications").notNull().default(1),
  nextReminderAt: timestamp("nextReminderAt"),
  lastNotifiedAt: timestamp("lastNotifiedAt"),
  scheduleCronTaskUid: varchar("scheduleCronTaskUid", { length: 65 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("assessment_reminder_task_uid_idx").on(table.scheduleCronTaskUid),
]);
export type AssessmentReminderSetting = typeof assessmentReminderSettings.$inferSelect;
export type InsertAssessmentReminderSetting = typeof assessmentReminderSettings.$inferInsert;

// ─── VIDEO ANALYSES ───────────────────────────────────────────────────────────
/**
 * Stores AI-powered video movement analysis results.
 * Supports YouTube links, Vimeo links, direct video URLs, and uploaded video files.
 */
export const videoAnalyses = mysqlTable("video_analyses", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId — nullable for guest analyses */
  userOpenId: varchar("userOpenId", { length: 64 }),
  /** Source type: link (pasted URL) or upload (S3 file) */
  sourceType: mysqlEnum("sourceType", ["link", "upload"]).notNull(),
  /** Original URL pasted by user (YouTube, Vimeo, direct) */
  videoUrl: text("videoUrl"),
  /** S3 key for uploaded video file */
  videoS3Key: varchar("videoS3Key", { length: 512 }),
  /** CDN URL for uploaded video */
  videoS3Url: text("videoS3Url"),
  /** Original filename for uploads */
  fileName: varchar("fileName", { length: 255 }),
  /** User-provided title/label for this analysis */
  title: varchar("title", { length: 255 }),
  /** Sport detected or selected */
  sport: varchar("sport", { length: 64 }),
  /** Drill pattern detected by AI */
  drillPattern: varchar("drillPattern", { length: 128 }),
  /** Overall movement quality score 0-100 */
  movementScore: int("movementScore"),
  /** Full JSON blob of AI analysis results */
  analysisJson: text("analysisJson"),
  /** Status: pending, processing, complete, failed */
  status: mysqlEnum("status", ["pending", "processing", "complete", "failed"]).default("pending").notNull(),
  /** Error message if status=failed */
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type VideoAnalysis = typeof videoAnalyses.$inferSelect;
export type InsertVideoAnalysis = typeof videoAnalyses.$inferInsert;

// ─── SHOE STORE ───────────────────────────────────────────────────────────────
/**
 * Product catalog for the shoe store.
 * Covers football cleats, basketball shoes, Jordan cleats, Nike Battle, etc.
 */
export const shoeProducts = mysqlTable("shoe_products", {
  id: int("id").autoincrement().primaryKey(),
  /** Product slug — URL-friendly unique identifier */
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  brand: varchar("brand", { length: 64 }).notNull(),
  /** Category: football_cleats | basketball | jordan | nike_battle | soccer_cleats | training */
  category: mysqlEnum("category", [
    "football_cleats",
    "basketball",
    "jordan",
    "nike_battle",
    "soccer_cleats",
    "training",
  ]).notNull(),
  /** Short tagline */
  tagline: varchar("tagline", { length: 255 }),
  /** Full product description */
  description: text("description"),
  /** Price in cents (USD) */
  priceCents: int("priceCents").notNull(),
  /** Original/MSRP price in cents for showing discount */
  originalPriceCents: int("originalPriceCents"),
  /** Primary product image URL (CDN) */
  imageUrl: text("imageUrl").notNull(),
  /** Additional image URLs as JSON array string */
  imageUrls: text("imageUrls"),
  /** Available colorways as JSON array string */
  colorways: text("colorways"),
  /** Available US sizes as JSON array string e.g. "[7,7.5,8,...,15]" */
  availableSizes: text("availableSizes"),
  /** Key tech features as JSON array string */
  techFeatures: text("techFeatures"),
  /** Surface type: grass | turf | indoor | multi */
  surface: mysqlEnum("surface", ["grass", "turf", "indoor", "multi"]).default("multi"),
  /** Sport: football | basketball | soccer | multi */
  sport: mysqlEnum("sport", ["football", "basketball", "soccer", "multi"]).default("multi"),
  /** Average rating 0-50 (stored as integer, divide by 10 for display) */
  ratingTen: int("ratingTen").default(45),
  /** Number of reviews */
  reviewCount: int("reviewCount").default(0),
  /** Whether this is a featured/hero product */
  featured: mysqlEnum("featured", ["yes", "no"]).default("no"),
  /** Whether product is active/visible */
  active: mysqlEnum("active", ["yes", "no"]).default("yes"),
  /** Sort order for display */
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ShoeProduct = typeof shoeProducts.$inferSelect;
export type InsertShoeProduct = typeof shoeProducts.$inferInsert;

/**
 * Shopping cart items (per-user session).
 */
export const shoeCartItems = mysqlTable("shoe_cart_items", {
  id: int("id").autoincrement().primaryKey(),
  /** User's openId */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  productId: int("productId").notNull(),
  /** Selected size (US) */
  size: varchar("size", { length: 8 }).notNull(),
  /** Selected colorway */
  colorway: varchar("colorway", { length: 64 }),
  quantity: int("quantity").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ShoeCartItem = typeof shoeCartItems.$inferSelect;
export type InsertShoeCartItem = typeof shoeCartItems.$inferInsert;

/**
 * Shoe store orders.
 */
export const shoeOrders = mysqlTable("shoe_orders", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Stripe payment intent or checkout session ID */
  stripeSessionId: varchar("stripeSessionId", { length: 255 }),
  /** Order status */
  status: mysqlEnum("status", ["pending", "paid", "shipped", "delivered", "cancelled"]).default("pending").notNull(),
  /** Total amount in cents */
  totalCents: int("totalCents").notNull(),
  /** Shipping address as JSON string */
  shippingAddress: text("shippingAddress"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ShoeOrder = typeof shoeOrders.$inferSelect;
export type InsertShoeOrder = typeof shoeOrders.$inferInsert;

/**
 * Line items for each shoe order.
 */
export const shoeOrderItems = mysqlTable("shoe_order_items", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  productName: varchar("productName", { length: 255 }).notNull(),
  brand: varchar("brand", { length: 64 }).notNull(),
  imageUrl: text("imageUrl"),
  size: varchar("size", { length: 8 }).notNull(),
  colorway: varchar("colorway", { length: 64 }),
  quantity: int("quantity").notNull(),
  unitPriceCents: int("unitPriceCents").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ShoeOrderItem = typeof shoeOrderItems.$inferSelect;
export type InsertShoeOrderItem = typeof shoeOrderItems.$inferInsert;

/**
 * User subscriptions — tracks Stripe subscription state per user.
 * Plan tiers: free | coach_pro | elite
 * Status mirrors Stripe: trialing | active | past_due | canceled | incomplete
 */
export const userSubscriptions = mysqlTable("user_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth openId — links to users.openId */
  userOpenId: varchar("userOpenId", { length: 64 }).notNull().unique(),
  /** Stripe Customer ID */
  stripeCustomerId: varchar("stripeCustomerId", { length: 64 }),
  /** Stripe Subscription ID */
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 64 }),
  /** Stripe Price ID currently active */
  stripePriceId: varchar("stripePriceId", { length: 64 }),
  /** Plan tier */
  plan: mysqlEnum("plan", ["free", "pro", "elite"]).default("free").notNull(),
  /** Billing interval */
  interval: mysqlEnum("interval", ["monthly", "annual"]).default("monthly"),
  /** Stripe subscription status */
  status: mysqlEnum("status", ["trialing", "active", "past_due", "canceled", "incomplete", "incomplete_expired", "unpaid"]).default("trialing"),
  /** Trial end timestamp (UTC ms) */
  trialEndsAt: bigint("trialEndsAt", { mode: "number" }),
  /** Current period end timestamp (UTC ms) */
  currentPeriodEnd: bigint("currentPeriodEnd", { mode: "number" }),
  /** Whether user has ever started a trial (prevents double-trial) */
  hasUsedTrial: mysqlEnum("hasUsedTrial", ["yes", "no"]).default("no").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;

/**
 * Promo / Admin Bypass Codes
 * Allows granting plan access without Stripe payment.
 * isAdminBypass = "yes" means the code grants permanent/long-term access (no Stripe required).
 */
export const promoCodes = mysqlTable("promo_codes", {
  id: int("id").autoincrement().primaryKey(),
  /** The code string users enter (e.g., "COACH2026", "ADMINBYPASS-XYZ") */
  code: varchar("code", { length: 64 }).notNull().unique(),
  /** Plan granted when redeemed */
  plan: mysqlEnum("plan", ["free", "pro", "elite"]).notNull(),
  /** How many times this code has been used */
  usedCount: int("usedCount").default(0).notNull(),
  /** Max uses (null = unlimited) */
  maxUses: int("maxUses"),
  /** Expiry timestamp in UTC ms (null = never expires) */
  expiresAt: bigint("expiresAt", { mode: "number" }),
  /** Duration in days the plan is granted (null = permanent) */
  durationDays: int("durationDays"),
  /** Whether this is an admin bypass (skips Stripe entirely) */
  isAdminBypass: mysqlEnum("isAdminBypass", ["yes", "no"]).default("no").notNull(),
  /** Description / internal note */
  description: text("description"),
  /** Who created this code (admin openId) */
  createdBy: varchar("createdBy", { length: 64 }),
  /** Whether the code is active */
  isActive: mysqlEnum("isActive", ["yes", "no"]).default("yes").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PromoCode = typeof promoCodes.$inferSelect;
export type InsertPromoCode = typeof promoCodes.$inferInsert;

/**
 * Tracks which users have redeemed which promo codes.
 */
export const promoCodeRedemptions = mysqlTable("promo_code_redemptions", {
  id: int("id").autoincrement().primaryKey(),
  codeId: int("codeId").notNull(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  /** Plan granted at time of redemption */
  planGranted: mysqlEnum("planGranted", ["free", "pro", "elite"]).notNull(),
  /** When the granted access expires (UTC ms, null = permanent) */
  accessExpiresAt: bigint("accessExpiresAt", { mode: "number" }),
  redeemedAt: timestamp("redeemedAt").defaultNow().notNull(),
});
export type PromoCodeRedemption = typeof promoCodeRedemptions.$inferSelect;
export type InsertPromoCodeRedemption = typeof promoCodeRedemptions.$inferInsert;

// ─────────────────────────────────────────────────────────────────────────────
// Strength & Conditioning Content Platform
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Exercise library — individual movements posted by coaches/trainers.
 *
 * Classification follows the ExRx.net system:
 *   Utility:   basic | auxiliary | power | cardio | stretch | dynamic_stretch
 *   Mechanics: compound | isolated
 *   Force:     push | pull | static
 *   Lateral:   bilateral | unilateral | isolateral | contralateral
 *
 * Muscle roles (comma-separated lists):
 *   targetMuscles, synergists, dynamicStabilizers, stabilizers, antagonistStabilizers
 *
 * Joint articulations (comma-separated list of joint:action pairs, e.g. "hip:extension,knee:extension")
 */
export const exercises = mysqlTable("exercises", {
  id: int("id").autoincrement().primaryKey(),
  /** Creator's openId (null = seeded/system exercise) */
  userOpenId: varchar("userOpenId", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),

  // ── ExRx Classification ──────────────────────────────────────────────────
  /** Overall category: weight_training | plyometrics | cardio | stretch | kettlebell */
  overallCategory: varchar("overallCategory", { length: 64 }).default("weight_training").notNull(),
  /**
   * Utility (ExRx): basic | auxiliary | basic_or_auxiliary | power | cardio | stretch | dynamic_stretch
   * Basic = principal compound movement; Auxiliary = supplemental/isolation
   */
  utility: varchar("utility", { length: 32 }).default("auxiliary").notNull(),
  /**
   * Mechanics (ExRx): compound | isolated
   * Compound = 2+ joint movements; Isolated = 1 joint movement
   */
  mechanics: varchar("mechanics", { length: 16 }).default("compound").notNull(),
  /**
   * Force (ExRx): push | pull | static
   * Push = movement away from center; Pull = toward center; Static = isometric
   */
  force: varchar("force", { length: 16 }).default("push").notNull(),
  /**
   * Lateral pattern: bilateral | unilateral | isolateral | contralateral | asymmetrical | reciprocal
   */
  lateralPattern: varchar("lateralPattern", { length: 32 }).default("bilateral").notNull(),

  // ── Muscle Roles (ExRx) ──────────────────────────────────────────────────
  /** Primary muscle(s) intended for exercise — comma-separated */
  targetMuscles: text("targetMuscles").notNull().default(""),
  /** Muscles that assist the target — comma-separated */
  synergists: text("synergists").notNull().default(""),
  /**
   * Biarticulate muscles that simultaneously stabilize two joints — comma-separated
   * (e.g. Hamstrings during squat)
   */
  dynamicStabilizers: text("dynamicStabilizers").notNull().default(""),
  /** Muscles contracting isometrically to maintain posture — comma-separated */
  stabilizers: text("stabilizers").notNull().default(""),
  /**
   * Muscles countering biarticulate tension at adjacent joint — comma-separated
   * (e.g. Rectus Abdominis during deadlift)
   */
  antagonistStabilizers: text("antagonistStabilizers").notNull().default(""),

  // ── Joint Articulations ──────────────────────────────────────────────────
  /**
   * Comma-separated joint:action pairs describing the movement
   * e.g. "hip:extension,knee:extension,ankle:plantarflexion"
   * Actions: flexion | extension | hyperextension | abduction | adduction
   *          | internal_rotation | external_rotation | plantarflexion | dorsiflexion
   *          | elevation | depression | protraction | retraction | horizontal_abduction
   *          | horizontal_adduction | circumduction
   */
  jointArticulations: text("jointArticulations").notNull().default(""),

  // ── General Classification ────────────────────────────────────────────────
  /** Functional category: strength | power | speed | agility | mobility | conditioning | hypertrophy */
  category: varchar("category", { length: 64 }).notNull().default("strength"),
  /** Apparatus: barbell | dumbbell | cable | machine | bodyweight | kettlebell | band | sled | trap_bar | ez_bar | smith_machine | suspension | medicine_ball | other */
  apparatus: varchar("apparatus", { length: 64 }).notNull().default("bodyweight"),
  /** Comma-separated equipment needed */
  equipment: text("equipment").notNull().default(""),
  /** Step-by-step instructions (preparation + execution) */
  preparationInstructions: text("preparationInstructions").notNull().default(""),
  executionInstructions: text("executionInstructions").notNull().default(""),
  /** Additional coaching comments */
  comments: text("comments"),
  /** Optional YouTube/Vimeo demo video URL */
  videoUrl: text("videoUrl"),
  /** beginner | intermediate | advanced | elite */
  difficulty: mysqlEnum("difficulty", ["beginner", "intermediate", "advanced", "elite"]).default("intermediate").notNull(),
  /**
   * Cone drill linkages — which cone drills activate this exercise's target muscles
   * Comma-separated drill IDs/names
   */
  coneDrillLinks: text("coneDrillLinks").notNull().default(""),
  /** Sport specificity — comma-separated sports this exercise is most relevant to */
  sports: text("sports").notNull().default(""),
  /** Whether visible to all users */
  isPublic: mysqlEnum("isPublic", ["yes", "no"]).default("yes").notNull(),
  /** Whether this is a seeded/system exercise (not user-created) */
  isSeeded: mysqlEnum("isSeeded", ["yes", "no"]).default("no").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = typeof exercises.$inferInsert;

/**
 * Workouts — a named collection of exercises with sets/reps/rest.
 * The exercises field stores a JSON array of WorkoutExercise objects.
 */
export const workouts = mysqlTable("workouts", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  /** Target sport */
  sport: varchar("sport", { length: 64 }),
  /** Estimated duration in minutes */
  durationMinutes: int("durationMinutes"),
  difficulty: mysqlEnum("difficulty", ["beginner", "intermediate", "advanced", "elite"]).default("intermediate").notNull(),
  /**
   * JSON array of WorkoutExercise:
   * { exerciseId: number, exerciseName: string, sets: number, reps: string, restSeconds: number, notes?: string }[]
   */
  exercisesJson: text("exercisesJson").notNull().default("[]"),
  isPublic: mysqlEnum("isPublic", ["yes", "no"]).default("yes").notNull(),
  /** Cached like count for fast display */
  likeCount: int("likeCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Workout = typeof workouts.$inferSelect;
export type InsertWorkout = typeof workouts.$inferInsert;

/**
 * Workout likes — join table tracking which users liked which workouts.
 */
export const workoutLikes = mysqlTable("workout_likes", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  workoutId: int("workoutId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type WorkoutLike = typeof workoutLikes.$inferSelect;

/**
 * Programs — multi-week training plans composed of daily workouts.
 * The weeksJson field stores the full week/day structure as JSON.
 */
export const programs = mysqlTable("programs", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  /** Total number of weeks */
  durationWeeks: int("durationWeeks").default(4).notNull(),
  sport: varchar("sport", { length: 64 }),
  /** beginner | intermediate | advanced | elite */
  level: mysqlEnum("level", ["beginner", "intermediate", "advanced", "elite"]).default("intermediate").notNull(),
  /**
   * JSON: ProgramWeek[]
   * ProgramWeek: { week: number, days: ProgramDay[] }
   * ProgramDay: { day: number, label: string, workoutId?: number, workoutTitle?: string, notes?: string, isRestDay: boolean }
   */
  weeksJson: text("weeksJson").notNull().default("[]"),
  isPublic: mysqlEnum("isPublic", ["yes", "no"]).default("yes").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Program = typeof programs.$inferSelect;
export type InsertProgram = typeof programs.$inferInsert;

/**
 * Saved programs — users can bookmark programs to follow.
 */
export const savedPrograms = mysqlTable("saved_programs", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  programId: int("programId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type SavedProgram = typeof savedPrograms.$inferSelect;

/**
 * Activity log — tracks per-user actions across the platform.
 * category: auth | drills | workouts | programs | exercises | media | courses | store | video | other
 * action: human-readable action string, e.g. "ran_drill", "created_workout", "logged_in"
 * metadata: JSON string with contextual data (drill name, workout id, etc.)
 */
export const activityLog = mysqlTable("activity_log", {
  id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  category: mysqlEnum("category", ["auth", "drills", "workouts", "programs", "exercises", "media", "courses", "store", "video", "other"]).notNull().default("other"),
  action: varchar("action", { length: 128 }).notNull(),
  metadata: text("metadata").default("{}"),
  ipAddress: varchar("ipAddress", { length: 64 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ActivityLog = typeof activityLog.$inferSelect;
export type InsertActivityLog = typeof activityLog.$inferInsert;

/**
 * Auth log — records every authentication event (login, logout, failure).
 * event: login | logout | login_failed | token_refresh | password_reset | account_linked
 * provider: google | manus | email
 */
export const authLog = mysqlTable("auth_log", {
  id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }),
  userEmail: varchar("userEmail", { length: 320 }),
  event: mysqlEnum("event", ["login", "logout", "login_failed", "token_refresh", "account_linked", "signup"]).notNull(),
  provider: mysqlEnum("provider", ["google", "manus", "email", "unknown"]).notNull().default("unknown"),
  success: mysqlEnum("success", ["yes", "no"]).notNull().default("yes"),
  errorMessage: text("errorMessage"),
  ipAddress: varchar("ipAddress", { length: 64 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type AuthLog = typeof authLog.$inferSelect;
export type InsertAuthLog = typeof authLog.$inferInsert;

/**
 * Saved payment methods — stores Stripe card-on-file metadata per user.
 * The actual card data lives in Stripe; we only store display metadata here.
 */
export const savedPaymentMethods = mysqlTable("saved_payment_methods", {
  id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 64 }).notNull(),
  stripePaymentMethodId: varchar("stripePaymentMethodId", { length: 64 }).notNull(),
  brand: varchar("brand", { length: 32 }).notNull().default("unknown"),
  last4: varchar("last4", { length: 4 }).notNull().default("0000"),
  expMonth: int("expMonth").notNull().default(1),
  expYear: int("expYear").notNull().default(2030),
  isDefault: mysqlEnum("isDefault", ["yes", "no"]).notNull().default("no"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type SavedPaymentMethod = typeof savedPaymentMethods.$inferSelect;
export type InsertSavedPaymentMethod = typeof savedPaymentMethods.$inferInsert;

// ─── Camps ────────────────────────────────────────────────────────────────────
export const camps = mysqlTable("camps", {
  id: bigint("id", { mode: "number" }).primaryKey().autoincrement(),
  title: varchar("title", { length: 200 }).notNull(),
  campType: mysqlEnum("campType", ["live_camp", "mega_camp", "combine", "showcase", "clinic", "tryout", "open_gym"]).notNull().default("live_camp"),
  sport: varchar("sport", { length: 100 }).notNull().default("Football"),
  organizerOpenId: varchar("organizerOpenId", { length: 255 }),
  organizerName: varchar("organizerName", { length: 200 }),
  description: text("description"),
  address: varchar("address", { length: 500 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 50 }),
  zipCode: varchar("zipCode", { length: 20 }),
  latitude: varchar("latitude", { length: 30 }),
  longitude: varchar("longitude", { length: 30 }),
  startDate: varchar("startDate", { length: 20 }),
  endDate: varchar("endDate", { length: 20 }),
  startTime: varchar("startTime", { length: 20 }),
  endTime: varchar("endTime", { length: 20 }),
  price: varchar("price", { length: 50 }).default("Free"),
  maxParticipants: int("maxParticipants"),
  currentParticipants: int("currentParticipants").default(0),
  ageGroup: varchar("ageGroup", { length: 100 }),
  skillLevel: mysqlEnum("skillLevel", ["all_levels", "beginner", "intermediate", "advanced", "elite"]).default("all_levels"),
  amenities: text("amenities"),
  imageUrl: text("imageUrl"),
  websiteUrl: text("websiteUrl"),
  contactEmail: varchar("contactEmail", { length: 255 }),
  contactPhone: varchar("contactPhone", { length: 50 }),
  isPublic: mysqlEnum("isPublic", ["yes", "no"]).notNull().default("yes"),
  isFeatured: mysqlEnum("isFeatured", ["yes", "no"]).notNull().default("no"),
  status: mysqlEnum("status", ["upcoming", "ongoing", "completed", "cancelled"]).notNull().default("upcoming"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type Camp = typeof camps.$inferSelect;
export type InsertCamp = typeof camps.$inferInsert;

// ─── Camp Registrations ───────────────────────────────────────────────────────
export const campRegistrations = mysqlTable("camp_registrations", {
  id: bigint("id", { mode: "number" }).primaryKey().autoincrement(),
  campId: bigint("campId", { mode: "number" }).notNull(),
  userOpenId: varchar("userOpenId", { length: 255 }).notNull(),
  userName: varchar("userName", { length: 200 }),
  userEmail: varchar("userEmail", { length: 255 }),
  registeredAt: timestamp("registeredAt").defaultNow().notNull(),
  status: mysqlEnum("status", ["confirmed", "waitlisted", "cancelled"]).notNull().default("confirmed"),
  notes: text("notes"),
});
export type CampRegistration = typeof campRegistrations.$inferSelect;
export type InsertCampRegistration = typeof campRegistrations.$inferInsert;
