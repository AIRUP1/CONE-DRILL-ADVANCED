/**
 * Tests for the Supabase router and service layer.
 * Uses mocked Supabase client to avoid real network calls.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// -- Mock the Supabase client --------------------------------------------------

vi.mock("./supabaseClient", () => ({
  getSupabaseClient: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
      then: vi.fn(),
    })),
  })),
}));

// -- stableUUID helper ---------------------------------------------------------

describe("stableUUID", () => {
  it("should return a consistent UUID for the same seed", async () => {
    const { stableUUID } = await import("./supabaseService");
    const uuid1 = stableUUID("test-seed-123");
    const uuid2 = stableUUID("test-seed-123");
    expect(uuid1).toBe(uuid2);
  });

  it("should return different UUIDs for different seeds", async () => {
    const { stableUUID } = await import("./supabaseService");
    const uuid1 = stableUUID("seed-A");
    const uuid2 = stableUUID("seed-B");
    expect(uuid1).not.toBe(uuid2);
  });

  it("should return a valid UUID format", async () => {
    const { stableUUID } = await import("./supabaseService");
    const uuid = stableUUID("any-seed");
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  it("should handle empty string seed", async () => {
    const { stableUUID } = await import("./supabaseService");
    const uuid = stableUUID("");
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  it("should handle unicode seeds", async () => {
    const { stableUUID } = await import("./supabaseService");
    const uuid = stableUUID("coach-🏈-123");
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });
});

// -- supabaseRouter structure --------------------------------------------------

describe("supabaseRouter structure", () => {
  it("should export supabaseRouter", async () => {
    const mod = await import("./supabaseRouter");
    expect(mod.supabaseRouter).toBeDefined();
  });

  it("should have drills sub-router with save/list/delete", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    expect(router._def.procedures["drills.save"]).toBeDefined();
    expect(router._def.procedures["drills.list"]).toBeDefined();
    expect(router._def.procedures["drills.delete"]).toBeDefined();
  });

  it("should have media sub-router with upload/list/update/delete", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    expect(router._def.procedures["media.upload"]).toBeDefined();
    expect(router._def.procedures["media.list"]).toBeDefined();
    expect(router._def.procedures["media.update"]).toBeDefined();
    expect(router._def.procedures["media.delete"]).toBeDefined();
  });

  it("should have documents sub-router with save/list/delete", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    expect(router._def.procedures["documents.save"]).toBeDefined();
    expect(router._def.procedures["documents.list"]).toBeDefined();
    expect(router._def.procedures["documents.delete"]).toBeDefined();
  });

  it("should have notifications sub-router with log/list/markRead", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    expect(router._def.procedures["notifications.log"]).toBeDefined();
    expect(router._def.procedures["notifications.list"]).toBeDefined();
    expect(router._def.procedures["notifications.markRead"]).toBeDefined();
  });

  it("should have social sub-router with save/list/delete", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    expect(router._def.procedures["social.save"]).toBeDefined();
    expect(router._def.procedures["social.list"]).toBeDefined();
    expect(router._def.procedures["social.delete"]).toBeDefined();
  });

  it("should have ai sub-router with saveSession/listSessions/getSession/deleteSession", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    expect(router._def.procedures["ai.saveSession"]).toBeDefined();
    expect(router._def.procedures["ai.listSessions"]).toBeDefined();
    expect(router._def.procedures["ai.getSession"]).toBeDefined();
    expect(router._def.procedures["ai.deleteSession"]).toBeDefined();
  });

  it("should have top-level stats and ping procedures", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    expect(router._def.procedures["stats"]).toBeDefined();
    expect(router._def.procedures["ping"]).toBeDefined();
  });
});

// -- supabaseService helpers ---------------------------------------------------

describe("supabaseService exports", () => {
  it("should export all required CRUD helpers", async () => {
    const service = await import("./supabaseService");
    expect(typeof service.saveDrill).toBe("function");
    expect(typeof service.listDrills).toBe("function");
    expect(typeof service.deleteDrill).toBe("function");
    expect(typeof service.saveMediaItem).toBe("function");
    expect(typeof service.listMediaItems).toBe("function");
    expect(typeof service.deleteMediaItem).toBe("function");
    expect(typeof service.updateMediaItem).toBe("function");
    expect(typeof service.saveDocument).toBe("function");
    expect(typeof service.listDocuments).toBe("function");
    expect(typeof service.deleteDocument).toBe("function");
    expect(typeof service.saveNotification).toBe("function");
    expect(typeof service.listNotifications).toBe("function");
    expect(typeof service.markNotificationRead).toBe("function");
    expect(typeof service.saveSocialLink).toBe("function");
    expect(typeof service.listSocialLinks).toBe("function");
    expect(typeof service.deleteSocialLink).toBe("function");
    expect(typeof service.saveAIChatSession).toBe("function");
    expect(typeof service.listAIChatSessions).toBe("function");
    expect(typeof service.getAIChatSession).toBe("function");
    expect(typeof service.deleteAIChatSession).toBe("function");
    expect(typeof service.getAppStats).toBe("function");
    expect(typeof service.stableUUID).toBe("function");
    expect(typeof service.getSupabase).toBe("function");
  });
});

// -- Input validation ----------------------------------------------------------

describe("supabaseRouter input validation", () => {
  it("drills.save requires a non-empty name", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    const proc = router._def.procedures["drills.save"];
    const schema = proc._def.inputs[0];
    const result = schema.safeParse({ name: "", sport: "Football" });
    expect(result.success).toBe(false);
  });

  it("drills.save accepts valid input", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    const proc = router._def.procedures["drills.save"];
    const schema = proc._def.inputs[0];
    const result = schema.safeParse({ name: "Sprint Drill", sport: "Football", cones: [], paths: [], tags: [] });
    expect(result.success).toBe(true);
  });

  it("social.save requires a valid URL", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    const proc = router._def.procedures["social.save"];
    const schema = proc._def.inputs[0];
    const badResult = schema.safeParse({ platform: "YouTube", url: "not-a-url" });
    expect(badResult.success).toBe(false);
    const goodResult = schema.safeParse({ platform: "YouTube", url: "https://youtube.com/@coach" });
    expect(goodResult.success).toBe(true);
  });

  it("media.upload requires a valid fileType enum", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    const proc = router._def.procedures["media.upload"];
    const schema = proc._def.inputs[0];
    const badResult = schema.safeParse({ title: "Test", fileBase64: "abc", originalFilename: "test.jpg", mimeType: "image/jpeg", fileType: "gif" });
    expect(badResult.success).toBe(false);
  });

  it("notifications.log requires non-empty title and body", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    const proc = router._def.procedures["notifications.log"];
    const schema = proc._def.inputs[0];
    const badResult = schema.safeParse({ title: "", body: "" });
    expect(badResult.success).toBe(false);
    const goodResult = schema.safeParse({ title: "Alert", body: "Training starts in 10 minutes" });
    expect(goodResult.success).toBe(true);
  });

  it("ai.saveSession requires at least a title and messages array", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    const proc = router._def.procedures["ai.saveSession"];
    const schema = proc._def.inputs[0];
    const result = schema.safeParse({ title: "Chat 1", messages: [] });
    expect(result.success).toBe(true);
  });

  it("ai.saveSession validates message role enum", async () => {
    const { supabaseRouter } = await import("./supabaseRouter");
    const router = supabaseRouter as any;
    const proc = router._def.procedures["ai.saveSession"];
    const schema = proc._def.inputs[0];
    const badResult = schema.safeParse({
      title: "Chat 1",
      messages: [{ role: "system", content: "Hi", timestamp: new Date().toISOString() }],
    });
    expect(badResult.success).toBe(false);
  });
});

// -- getOwnerSeed fallback -----------------------------------------------------

describe("owner seed fallback", () => {
  it("stableUUID produces same output for anonymous seed", async () => {
    const { stableUUID } = await import("./supabaseService");
    const id1 = stableUUID("anonymous");
    const id2 = stableUUID("anonymous");
    expect(id1).toBe(id2);
    expect(id1).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("stableUUID produces different output for different user seeds", async () => {
    const { stableUUID } = await import("./supabaseService");
    const ids = ["user-1", "user-2", "user-3", "coach-abc", "admin-xyz"].map(s => stableUUID(s));
    const unique = new Set(ids);
    expect(unique.size).toBe(5);
  });
});
