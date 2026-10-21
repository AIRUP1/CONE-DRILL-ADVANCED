import type { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { assessmentReminderSettings, notifications } from "../drizzle/schema";
import { getNextAssessmentReminder } from "../shared/sportAssessment";
import { getDb } from "./db";
import { sdk } from "./_core/sdk";

/**
 * Durable Heartbeat callback. It is idempotent because the due date is advanced
 * before a notification is inserted, so a platform retry sees a future date.
 */
export async function handleAssessmentReminder(req: Request, res: Response) {
  try {
    const user = await sdk.authenticateRequest(req);
    if (!user.isCron || !user.taskUid) return res.status(403).json({ error: "cron-only" });

    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const [setting] = await db
      .select()
      .from(assessmentReminderSettings)
      .where(eq(assessmentReminderSettings.scheduleCronTaskUid, user.taskUid))
      .limit(1);
    if (!setting || setting.enabled !== 1) return res.json({ ok: true, skipped: "inactive-or-orphan" });

    const now = new Date();
    if (!setting.nextReminderAt || setting.nextReminderAt.getTime() > now.getTime()) {
      return res.json({ ok: true, skipped: "not-due" });
    }

    const nextReminderAt = getNextAssessmentReminder(now, setting.intervalWeeks === 6 ? 6 : 4);
    await db.update(assessmentReminderSettings).set({
      lastNotifiedAt: now,
      nextReminderAt,
    }).where(eq(assessmentReminderSettings.id, setting.id));

    await db.insert(notifications).values({
      recipientOpenId: setting.userOpenId,
      senderOpenId: null,
      type: "assessment_reminder",
      title: `${setting.sport} retest is ready`,
      message: `Your ${setting.intervalWeeks}-week assessment window is open. Retest your five core metrics under consistent conditions to measure the next training block.`,
      linkUrl: "/assessment",
      linkLabel: "Start assessment",
      isRead: 0,
      isBroadcast: 0,
      scheduledAt: null,
    });

    return res.json({ ok: true, notified: true, nextReminderAt });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return res.status(500).json({
      error: message,
      context: { url: req.originalUrl },
      timestamp: new Date().toISOString(),
    });
  }
}
