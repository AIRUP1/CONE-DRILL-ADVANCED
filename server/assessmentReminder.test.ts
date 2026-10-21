import { describe, expect, it } from "vitest";
import {
  ASSESSMENT_REMINDER_INTERVALS,
  getNextAssessmentReminder,
} from "../shared/sportAssessment";
import {
  ASSESSMENT_REMINDER_CALLBACK_PATH,
  ASSESSMENT_REMINDER_CRON,
} from "./assessmentReminderRouter";

describe("assessment reminder cadence", () => {
  it("supports only the athlete-facing 4- and 6-week retest rhythms", () => {
    expect(ASSESSMENT_REMINDER_INTERVALS).toEqual([4, 6]);
  });

  it("calculates a four-week assessment due date in UTC", () => {
    const due = getNextAssessmentReminder(new Date("2026-01-01T13:00:00.000Z"), 4);
    expect(due.toISOString()).toBe("2026-01-29T13:00:00.000Z");
  });

  it("calculates a six-week assessment due date in UTC", () => {
    const due = getNextAssessmentReminder(new Date("2026-01-01T13:00:00.000Z"), 6);
    expect(due.toISOString()).toBe("2026-02-12T13:00:00.000Z");
  });

  it("uses a secure scheduled callback path and daily UTC check", () => {
    expect(ASSESSMENT_REMINDER_CALLBACK_PATH).toBe("/api/scheduled/assessment-reminder");
    expect(ASSESSMENT_REMINDER_CRON).toBe("0 0 13 * * *");
  });
});
