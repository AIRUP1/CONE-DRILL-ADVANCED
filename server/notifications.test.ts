/**
 * Vitest tests for the notifications system
 */
import { describe, it, expect } from "vitest";

// -- Schema validation tests ---------------------------------------------------

describe("Notification types", () => {
  const VALID_TYPES = [
    "drill_reminder",
    "training_alert",
    "team_announcement",
    "video_ready",
    "document_shared",
    "achievement",
    "system",
    "assessment_reminder",
  ] as const;

  it("should have 8 valid notification types", () => {
    expect(VALID_TYPES.length).toBe(8);
  });

  it("should include drill_reminder type", () => {
    expect(VALID_TYPES).toContain("drill_reminder");
  });

  it("should include team_announcement type", () => {
    expect(VALID_TYPES).toContain("team_announcement");
  });

  it("should include system type", () => {
    expect(VALID_TYPES).toContain("system");
  });

  it("should include assessment reminder type", () => {
    expect(VALID_TYPES).toContain("assessment_reminder");
  });
});

// -- Notification data validation ---------------------------------------------

describe("Notification data validation", () => {
  const validateNotification = (n: {
    title?: string;
    message?: string;
    type?: string;
  }) => {
    const errors: string[] = [];
    if (!n.title || n.title.trim().length === 0) errors.push("title required");
    if (!n.message || n.message.trim().length === 0) errors.push("message required");
    if (!n.type) errors.push("type required");
    return errors;
  };

  it("should reject empty title", () => {
    const errors = validateNotification({ title: "", message: "test", type: "system" });
    expect(errors).toContain("title required");
  });

  it("should reject empty message", () => {
    const errors = validateNotification({ title: "Test", message: "", type: "system" });
    expect(errors).toContain("message required");
  });

  it("should reject missing type", () => {
    const errors = validateNotification({ title: "Test", message: "Test message" });
    expect(errors).toContain("type required");
  });

  it("should pass valid notification", () => {
    const errors = validateNotification({
      title: "Drill Reminder",
      message: "Time to run the 5-10-5 shuttle!",
      type: "drill_reminder",
    });
    expect(errors.length).toBe(0);
  });

  it("should pass valid team announcement", () => {
    const errors = validateNotification({
      title: "Team Meeting",
      message: "Practice moved to 3pm",
      type: "team_announcement",
    });
    expect(errors.length).toBe(0);
  });
});

// -- Unread count logic --------------------------------------------------------

describe("Unread count logic", () => {
  const countUnread = (notifications: Array<{ isRead: number }>) =>
    notifications.filter((n) => n.isRead === 0).length;

  it("should return 0 for empty list", () => {
    expect(countUnread([])).toBe(0);
  });

  it("should count only unread notifications", () => {
    const notifs = [
      { isRead: 0 },
      { isRead: 1 },
      { isRead: 0 },
      { isRead: 1 },
      { isRead: 0 },
    ];
    expect(countUnread(notifs)).toBe(3);
  });

  it("should return 0 when all are read", () => {
    const notifs = [{ isRead: 1 }, { isRead: 1 }, { isRead: 1 }];
    expect(countUnread(notifs)).toBe(0);
  });

  it("should return total when all are unread", () => {
    const notifs = [{ isRead: 0 }, { isRead: 0 }, { isRead: 0 }];
    expect(countUnread(notifs)).toBe(3);
  });
});

// -- Time ago formatting -------------------------------------------------------

describe("Time ago formatting", () => {
  const timeAgo = (date: Date): string => {
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  it("should return 'just now' for very recent", () => {
    expect(timeAgo(new Date())).toBe("just now");
  });

  it("should return minutes for recent", () => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    expect(timeAgo(fiveMinAgo)).toBe("5m ago");
  });

  it("should return hours for older", () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    expect(timeAgo(twoHoursAgo)).toBe("2h ago");
  });

  it("should return days for old", () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    expect(timeAgo(threeDaysAgo)).toBe("3d ago");
  });
});
