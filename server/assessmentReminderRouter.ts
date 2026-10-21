import { desc, eq } from "drizzle-orm";
import { parse as parseCookie } from "cookie";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { assessmentReminderSettings, progressionAssessments } from "../drizzle/schema";
import {
  ASSESSMENT_REMINDER_INTERVALS,
  SPORT_ASSESSMENT_PROFILES,
  getNextAssessmentReminder,
  type AssessmentReminderInterval,
  type AssessmentSport,
} from "../shared/sportAssessment";
import { getDb } from "./db";
import { createHeartbeatJob, updateHeartbeatJob } from "./_core/heartbeat";
import { protectedProcedure, router } from "./_core/trpc";

const assessmentSports = Object.keys(SPORT_ASSESSMENT_PROFILES) as [AssessmentSport, ...AssessmentSport[]];
export const ASSESSMENT_REMINDER_CRON = "0 0 13 * * *";
export const ASSESSMENT_REMINDER_CALLBACK_PATH = "/api/scheduled/assessment-reminder";
const DEFAULT_REMINDER = {
  sport: "Football" as AssessmentSport,
  intervalWeeks: 4 as const,
  enabled: false,
  progressNotifications: true,
  nextReminderAt: null as Date | null,
  scheduleCronTaskUid: null as string | null,
};

function userSessionToken(cookieHeader?: string) {
  return parseCookie(cookieHeader ?? "")[COOKIE_NAME] ?? "";
}

async function nextAssessmentDue(userOpenId: string, sport: AssessmentSport, intervalWeeks: AssessmentReminderInterval) {
  const db = await getDb();
  if (!db) return getNextAssessmentReminder(new Date(), intervalWeeks);
  const [latest] = await db
    .select({ createdAt: progressionAssessments.createdAt })
    .from(progressionAssessments)
    .where(eq(progressionAssessments.userOpenId, userOpenId))
    .orderBy(desc(progressionAssessments.createdAt))
    .limit(1);
  return getNextAssessmentReminder(latest?.createdAt ?? new Date(), intervalWeeks);
}

export const assessmentReminderRouter = router({
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return DEFAULT_REMINDER;
    const [setting] = await db
      .select()
      .from(assessmentReminderSettings)
      .where(eq(assessmentReminderSettings.userOpenId, ctx.user.openId))
      .limit(1);
    return setting ?? DEFAULT_REMINDER;
  }),

  /** Saves a 4- or 6-week cadence. The durable job is created only in production. */
  saveSettings: protectedProcedure
    .input(z.object({
      sport: z.enum(assessmentSports),
      intervalWeeks: z.union([z.literal(4), z.literal(6)]),
      enabled: z.boolean(),
      progressNotifications: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const [existing] = await db
        .select()
        .from(assessmentReminderSettings)
        .where(eq(assessmentReminderSettings.userOpenId, ctx.user.openId))
        .limit(1);
      const sessionToken = userSessionToken(ctx.req.headers.cookie);
      let taskUid = existing?.scheduleCronTaskUid ?? null;
      let nextExecutionAt: string | null | undefined;

      // Preview instances are intentionally unable to register recurring jobs;
      // a published site is required so the callback can be reached reliably.
      if (process.env.NODE_ENV === "production" && input.enabled) {
        if (taskUid) {
          const job = await updateHeartbeatJob(taskUid, {
            enable: true,
            cron: ASSESSMENT_REMINDER_CRON,
            path: ASSESSMENT_REMINDER_CALLBACK_PATH,
            description: "Daily assessment reminder due-date check",
          }, sessionToken);
          nextExecutionAt = job.nextExecutionAt;
        } else {
          const job = await createHeartbeatJob({
            name: `assessment-reminder-${ctx.user.openId}`,
            cron: ASSESSMENT_REMINDER_CRON,
            path: ASSESSMENT_REMINDER_CALLBACK_PATH,
            description: "Daily assessment reminder due-date check",
          }, sessionToken);
          taskUid = job.taskUid;
          nextExecutionAt = job.nextExecutionAt;
        }
      } else if (process.env.NODE_ENV === "production" && taskUid) {
        await updateHeartbeatJob(taskUid, { enable: false }, sessionToken);
      }

      const nextReminderAt = input.enabled
        ? await nextAssessmentDue(ctx.user.openId, input.sport, input.intervalWeeks)
        : null;
      const values = {
        sport: input.sport,
        intervalWeeks: input.intervalWeeks,
        enabled: input.enabled ? 1 : 0,
        progressNotifications: input.progressNotifications ? 1 : 0,
        nextReminderAt,
        scheduleCronTaskUid: taskUid,
      };

      if (existing) {
        await db.update(assessmentReminderSettings).set(values).where(eq(assessmentReminderSettings.id, existing.id));
      } else {
        await db.insert(assessmentReminderSettings).values({ userOpenId: ctx.user.openId, ...values });
      }

      return {
        ...values,
        enabled: input.enabled,
        progressNotifications: input.progressNotifications,
        nextExecutionAt: nextExecutionAt ?? null,
        deploymentRequired: process.env.NODE_ENV !== "production" && input.enabled,
      };
    }),
});
