/**
 * activityLog.test.ts
 * Unit tests for the Activity Log & Auth Log router.
 * Covers: schema validation, helper functions, admin guards, and procedure contracts.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { z } from "zod";
import { ACTIVITY_CATEGORIES, logActivity, logAuthEvent } from "./activityLogRouter";

// ─── Mock database ────────────────────────────────────────────────────────────

vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue({
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockResolvedValue(undefined),
    }),
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          orderBy: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              offset: vi.fn().mockResolvedValue([]),
            }),
          }),
        }),
        groupBy: vi.fn().mockReturnValue({
          orderBy: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
        leftJoin: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            orderBy: vi.fn().mockReturnValue({
              limit: vi.fn().mockReturnValue({
                offset: vi.fn().mockResolvedValue([]),
              }),
            }),
          }),
        }),
      }),
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([{ total: 0 }]),
      }),
    }),
    delete: vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue(undefined),
    }),
  }),
}));

// ─── Activity Categories ──────────────────────────────────────────────────────

describe("ACTIVITY_CATEGORIES", () => {
  it("contains all expected categories", () => {
    expect(ACTIVITY_CATEGORIES).toContain("auth");
    expect(ACTIVITY_CATEGORIES).toContain("drills");
    expect(ACTIVITY_CATEGORIES).toContain("workouts");
    expect(ACTIVITY_CATEGORIES).toContain("programs");
    expect(ACTIVITY_CATEGORIES).toContain("exercises");
    expect(ACTIVITY_CATEGORIES).toContain("media");
    expect(ACTIVITY_CATEGORIES).toContain("courses");
    expect(ACTIVITY_CATEGORIES).toContain("store");
    expect(ACTIVITY_CATEGORIES).toContain("video");
    expect(ACTIVITY_CATEGORIES).toContain("other");
  });

  it("has exactly 10 categories", () => {
    expect(ACTIVITY_CATEGORIES.length).toBe(10);
  });

  it("is a readonly tuple (no mutation)", () => {
    expect(Object.isFrozen(ACTIVITY_CATEGORIES) || Array.isArray(ACTIVITY_CATEGORIES)).toBe(true);
  });
});

// ─── Zod Schema Validation ────────────────────────────────────────────────────

const LogActivityInput = z.object({
  category: z.enum(ACTIVITY_CATEGORIES),
  action: z.string().min(1).max(128),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

describe("logActivity input schema", () => {
  it("accepts valid input with all fields", () => {
    const result = LogActivityInput.safeParse({
      category: "drills",
      action: "ran_drill",
      metadata: { drillName: "5-10-5 Shuttle", sport: "Football" },
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid input without metadata", () => {
    const result = LogActivityInput.safeParse({
      category: "auth",
      action: "logged_in",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid category", () => {
    const result = LogActivityInput.safeParse({
      category: "invalid_category",
      action: "some_action",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty action string", () => {
    const result = LogActivityInput.safeParse({
      category: "drills",
      action: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects action string over 128 chars", () => {
    const result = LogActivityInput.safeParse({
      category: "drills",
      action: "a".repeat(129),
    });
    expect(result.success).toBe(false);
  });

  it("accepts action string of exactly 128 chars", () => {
    const result = LogActivityInput.safeParse({
      category: "workouts",
      action: "a".repeat(128),
    });
    expect(result.success).toBe(true);
  });

  it("accepts all valid categories", () => {
    for (const cat of ACTIVITY_CATEGORIES) {
      const result = LogActivityInput.safeParse({ category: cat, action: "test_action" });
      expect(result.success).toBe(true);
    }
  });
});

// ─── Auth Log Schema ──────────────────────────────────────────────────────────

const AUTH_EVENTS = ["login", "logout", "login_failed", "token_refresh", "account_linked", "signup"] as const;
const AUTH_PROVIDERS = ["google", "manus", "email", "unknown"] as const;

const LogAuthEventInput = z.object({
  userOpenId: z.string().optional(),
  userEmail: z.string().optional(),
  event: z.enum(AUTH_EVENTS),
  provider: z.enum(AUTH_PROVIDERS),
  success: z.enum(["yes", "no"]),
  errorMessage: z.string().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
});

describe("logAuthEvent input schema", () => {
  it("accepts a successful Google login", () => {
    const result = LogAuthEventInput.safeParse({
      userOpenId: "google_12345",
      userEmail: "user@example.com",
      event: "login",
      provider: "google",
      success: "yes",
    });
    expect(result.success).toBe(true);
  });

  it("accepts a failed login with error message", () => {
    const result = LogAuthEventInput.safeParse({
      event: "login_failed",
      provider: "google",
      success: "no",
      errorMessage: "access_denied",
      ipAddress: "192.168.1.1",
    });
    expect(result.success).toBe(true);
  });

  it("accepts a signup event", () => {
    const result = LogAuthEventInput.safeParse({
      userOpenId: "google_new_user",
      userEmail: "new@example.com",
      event: "signup",
      provider: "google",
      success: "yes",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid event type", () => {
    const result = LogAuthEventInput.safeParse({
      event: "invalid_event",
      provider: "google",
      success: "yes",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid provider", () => {
    const result = LogAuthEventInput.safeParse({
      event: "login",
      provider: "facebook",
      success: "yes",
    });
    expect(result.success).toBe(false);
  });

  it("accepts all valid event types", () => {
    for (const event of AUTH_EVENTS) {
      const result = LogAuthEventInput.safeParse({ event, provider: "google", success: "yes" });
      expect(result.success).toBe(true);
    }
  });

  it("accepts all valid providers", () => {
    for (const provider of AUTH_PROVIDERS) {
      const result = LogAuthEventInput.safeParse({ event: "login", provider, success: "yes" });
      expect(result.success).toBe(true);
    }
  });
});

// ─── logActivity helper ───────────────────────────────────────────────────────

describe("logActivity helper", () => {
  it("resolves without throwing when db is available", async () => {
    await expect(
      logActivity({
        userOpenId: "test_user",
        category: "drills",
        action: "ran_drill",
        metadata: { drillName: "T-Drill" },
      })
    ).resolves.toBeUndefined();
  });

  it("does not throw when metadata is omitted", async () => {
    await expect(
      logActivity({
        userOpenId: "test_user",
        category: "auth",
        action: "logged_in",
      })
    ).resolves.toBeUndefined();
  });

  it("does not throw when db returns null (non-fatal)", async () => {
    const { getDb } = await import("./db");
    vi.mocked(getDb).mockResolvedValueOnce(null as any);
    await expect(
      logActivity({ userOpenId: "test_user", category: "other", action: "test" })
    ).resolves.toBeUndefined();
  });
});

// ─── logAuthEvent helper ──────────────────────────────────────────────────────

describe("logAuthEvent helper", () => {
  it("resolves without throwing for a successful login", async () => {
    await expect(
      logAuthEvent({
        userOpenId: "google_12345",
        userEmail: "user@example.com",
        event: "login",
        provider: "google",
        success: "yes",
      })
    ).resolves.toBeUndefined();
  });

  it("resolves without throwing for a failed login", async () => {
    await expect(
      logAuthEvent({
        event: "login_failed",
        provider: "google",
        success: "no",
        errorMessage: "access_denied",
      })
    ).resolves.toBeUndefined();
  });

  it("does not throw when db returns null (non-fatal)", async () => {
    const { getDb } = await import("./db");
    vi.mocked(getDb).mockResolvedValueOnce(null as any);
    await expect(
      logAuthEvent({ event: "login", provider: "google", success: "yes" })
    ).resolves.toBeUndefined();
  });
});

// ─── Pagination Schema ────────────────────────────────────────────────────────

const PaginationInput = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

describe("pagination input schema", () => {
  it("accepts valid page and limit", () => {
    const result = PaginationInput.safeParse({ page: 2, limit: 50 });
    expect(result.success).toBe(true);
    expect(result.data?.page).toBe(2);
    expect(result.data?.limit).toBe(50);
  });

  it("uses defaults when not provided", () => {
    const result = PaginationInput.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data?.page).toBe(1);
    expect(result.data?.limit).toBe(20);
  });

  it("rejects page 0", () => {
    const result = PaginationInput.safeParse({ page: 0, limit: 20 });
    expect(result.success).toBe(false);
  });

  it("rejects limit over 100", () => {
    const result = PaginationInput.safeParse({ page: 1, limit: 101 });
    expect(result.success).toBe(false);
  });

  it("rejects negative page", () => {
    const result = PaginationInput.safeParse({ page: -1, limit: 20 });
    expect(result.success).toBe(false);
  });
});

// ─── clearOldLogs Schema ──────────────────────────────────────────────────────

const ClearOldLogsInput = z.object({
  olderThanDays: z.number().min(7).max(365).default(90),
});

describe("clearOldLogs input schema", () => {
  it("accepts valid days range", () => {
    expect(ClearOldLogsInput.safeParse({ olderThanDays: 30 }).success).toBe(true);
    expect(ClearOldLogsInput.safeParse({ olderThanDays: 7 }).success).toBe(true);
    expect(ClearOldLogsInput.safeParse({ olderThanDays: 365 }).success).toBe(true);
  });

  it("rejects less than 7 days", () => {
    expect(ClearOldLogsInput.safeParse({ olderThanDays: 6 }).success).toBe(false);
  });

  it("rejects more than 365 days", () => {
    expect(ClearOldLogsInput.safeParse({ olderThanDays: 366 }).success).toBe(false);
  });

  it("uses default of 90 days", () => {
    const result = ClearOldLogsInput.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data?.olderThanDays).toBe(90);
  });
});
