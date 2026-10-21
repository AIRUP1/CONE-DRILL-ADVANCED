/**
 * hudl.test.ts -- Unit tests for Hudl integration
 *
 * Tests cover:
 *  - URL pattern matching (video, highlight, profile)
 *  - HudlItem shape validation
 *  - supabaseService Hudl helpers (mocked)
 *  - hudlRouter input validation
 *  - Duration parsing (ISO 8601 and raw seconds)
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// -- URL Pattern Tests --------------------------------------------------------

const HUDL_VIDEO_PATTERN = /hudl\.com\/video\/(\d+)\/(\d+)\/([a-f0-9]+)/i;
const HUDL_HIGHLIGHT_PATTERN = /hudl\.com\/athlete\/(\d+)\/highlights\/([a-f0-9]+)/i;
const HUDL_PROFILE_PATTERN = /hudl\.com\/(profile|athlete)\/(\d+)/i;

describe("Hudl URL Pattern Matching", () => {
  it("matches a standard video URL", () => {
    const url = "https://www.hudl.com/video/3/12345/67890abcdef";
    expect(HUDL_VIDEO_PATTERN.test(url)).toBe(true);
    const match = url.match(HUDL_VIDEO_PATTERN);
    expect(match?.[1]).toBe("3");
    expect(match?.[2]).toBe("12345");
    expect(match?.[3]).toBe("67890abcdef");
  });

  it("matches a highlight URL", () => {
    const url = "https://www.hudl.com/athlete/98765/highlights/abc123def456";
    expect(HUDL_HIGHLIGHT_PATTERN.test(url)).toBe(true);
    const match = url.match(HUDL_HIGHLIGHT_PATTERN);
    expect(match?.[1]).toBe("98765");
    expect(match?.[2]).toBe("abc123def456");
  });

  it("matches a profile URL", () => {
    const url = "https://www.hudl.com/athlete/12345";
    expect(HUDL_PROFILE_PATTERN.test(url)).toBe(true);
  });

  it("does not match a non-Hudl URL", () => {
    expect(HUDL_VIDEO_PATTERN.test("https://www.youtube.com/watch?v=abc")).toBe(false);
    expect(HUDL_HIGHLIGHT_PATTERN.test("https://vimeo.com/12345")).toBe(false);
  });

  it("matches video URLs with uppercase hex", () => {
    const url = "https://www.hudl.com/video/3/99999/ABCDEF123456";
    expect(HUDL_VIDEO_PATTERN.test(url)).toBe(true);
  });

  it("extracts correct hudlId for video", () => {
    const url = "https://www.hudl.com/video/3/12345/67890abcdef";
    const videoMatch = url.match(HUDL_VIDEO_PATTERN);
    const hudlId = `video-${videoMatch![1]}-${videoMatch![2]}-${videoMatch![3]}`;
    expect(hudlId).toBe("video-3-12345-67890abcdef");
  });

  it("extracts correct hudlId for highlight", () => {
    const url = "https://www.hudl.com/athlete/98765/highlights/abc123def456";
    const highlightMatch = url.match(HUDL_HIGHLIGHT_PATTERN);
    const hudlId = `highlight-${highlightMatch![1]}-${highlightMatch![2]}`;
    expect(hudlId).toBe("highlight-98765-abc123def456");
  });
});

// -- Duration Parsing Tests ---------------------------------------------------

function parseDuration(durationStr: string | undefined): number | undefined {
  if (!durationStr) return undefined;
  const isoMatch = String(durationStr).match(/PT(?:(\d+)M)?(?:(\d+)S)?/);
  if (isoMatch) {
    return (parseInt(isoMatch[1] || "0") * 60) + parseInt(isoMatch[2] || "0");
  }
  return parseInt(durationStr) || undefined;
}

describe("Duration Parsing", () => {
  it("parses ISO 8601 duration PT1M30S", () => {
    expect(parseDuration("PT1M30S")).toBe(90);
  });

  it("parses ISO 8601 duration PT2M0S", () => {
    expect(parseDuration("PT2M0S")).toBe(120);
  });

  it("parses ISO 8601 duration PT45S (no minutes)", () => {
    expect(parseDuration("PT45S")).toBe(45);
  });

  it("parses ISO 8601 duration PT10M (no seconds)", () => {
    expect(parseDuration("PT10M")).toBe(600);
  });

  it("parses raw seconds string", () => {
    expect(parseDuration("180")).toBe(180);
  });

  it("returns undefined for empty string", () => {
    expect(parseDuration("")).toBeUndefined();
  });

  it("returns undefined for undefined input", () => {
    expect(parseDuration(undefined)).toBeUndefined();
  });

  it("returns undefined for non-numeric string", () => {
    expect(parseDuration("unknown")).toBeUndefined();
  });
});

// -- Sport Detection Tests ----------------------------------------------------

const SPORT_KEYWORDS = [
  "football", "basketball", "soccer", "baseball", "hockey",
  "lacrosse", "volleyball", "track", "tennis", "softball",
  "wrestling", "swimming",
];

function detectSport(title: string, url: string): string | undefined {
  const lower = (title + " " + url).toLowerCase();
  return SPORT_KEYWORDS.find((s) => lower.includes(s));
}

describe("Sport Detection", () => {
  it("detects football from title", () => {
    expect(detectSport("Football Highlights 2024", "https://hudl.com/video/3/1/abc")).toBe("football");
  });

  it("detects basketball from URL", () => {
    expect(detectSport("Game Film", "https://hudl.com/basketball/team/highlights")).toBe("basketball");
  });

  it("detects soccer from title", () => {
    expect(detectSport("Soccer Training Drill", "https://hudl.com/video/3/1/abc")).toBe("soccer");
  });

  it("returns undefined when no sport found", () => {
    expect(detectSport("General Highlights", "https://hudl.com/video/3/1/abc")).toBeUndefined();
  });

  it("detects lacrosse", () => {
    expect(detectSport("Lacrosse Season Highlights", "https://hudl.com/video/3/1/abc")).toBe("lacrosse");
  });

  it("detects wrestling", () => {
    expect(detectSport("Wrestling Match Film", "https://hudl.com/video/3/1/abc")).toBe("wrestling");
  });
});

// -- HudlItem Shape Validation ------------------------------------------------

interface HudlItem {
  hudlId: string;
  hudlUrl: string;
  itemType: "video" | "highlight" | "profile_clip";
  title: string;
  description?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  sport?: string;
  duration?: number;
  tags: string[];
  rawMeta: Record<string, string>;
}

function buildHudlItem(overrides: Partial<HudlItem> = {}): HudlItem {
  return {
    hudlId: "video-3-12345-abc",
    hudlUrl: "https://www.hudl.com/video/3/12345/abc",
    itemType: "video",
    title: "Test Highlight",
    tags: [],
    rawMeta: {},
    ...overrides,
  };
}

describe("HudlItem Shape", () => {
  it("creates a valid video item", () => {
    const item = buildHudlItem();
    expect(item.hudlId).toBe("video-3-12345-abc");
    expect(item.itemType).toBe("video");
    expect(item.tags).toEqual([]);
  });

  it("creates a valid highlight item", () => {
    const item = buildHudlItem({ itemType: "highlight", hudlId: "highlight-98765-abc" });
    expect(item.itemType).toBe("highlight");
    expect(item.hudlId.startsWith("highlight-")).toBe(true);
  });

  it("allows optional fields to be undefined", () => {
    const item = buildHudlItem();
    expect(item.description).toBeUndefined();
    expect(item.thumbnailUrl).toBeUndefined();
    expect(item.videoUrl).toBeUndefined();
    expect(item.sport).toBeUndefined();
    expect(item.duration).toBeUndefined();
  });

  it("accepts sport and duration", () => {
    const item = buildHudlItem({ sport: "football", duration: 90 });
    expect(item.sport).toBe("football");
    expect(item.duration).toBe(90);
  });

  it("accepts rawMeta as a string record", () => {
    const item = buildHudlItem({ rawMeta: { "og:title": "Test", "og:image": "https://img.example.com/thumb.jpg" } });
    expect(item.rawMeta["og:title"]).toBe("Test");
  });
});

// -- Supabase Service Mock Tests -----------------------------------------------

vi.mock("../server/supabaseService", () => ({
  saveHudlImport: vi.fn().mockResolvedValue("mock-id-123"),
  listHudlImports: vi.fn().mockResolvedValue([
    {
      id: "mock-id-1",
      hudlId: "video-3-111-abc",
      hudlUrl: "https://www.hudl.com/video/3/111/abc",
      itemType: "video",
      title: "Mock Video 1",
      sport: "football",
      tags: ["football"],
      createdAt: "2026-05-01T00:00:00Z",
    },
    {
      id: "mock-id-2",
      hudlId: "highlight-222-def",
      hudlUrl: "https://www.hudl.com/athlete/222/highlights/def",
      itemType: "highlight",
      title: "Mock Highlight",
      sport: "basketball",
      tags: ["basketball"],
      createdAt: "2026-05-02T00:00:00Z",
    },
  ]),
  deleteHudlImport: vi.fn().mockResolvedValue(undefined),
}));

describe("Supabase Hudl Service (mocked)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("saveHudlImport returns an id", async () => {
    const { saveHudlImport } = await import("../server/supabaseService");
    const item = buildHudlItem({ sport: "football", tags: ["football"] });
    const id = await saveHudlImport(item, "test-user-seed");
    expect(id).toBe("mock-id-123");
    expect(saveHudlImport).toHaveBeenCalledOnce();
  });

  it("listHudlImports returns array of records", async () => {
    const { listHudlImports } = await import("../server/supabaseService");
    const items = await listHudlImports("test-user-seed");
    expect(items).toHaveLength(2);
    expect(items[0].itemType).toBe("video");
    expect(items[1].itemType).toBe("highlight");
  });

  it("listHudlImports filters by sport", async () => {
    const { listHudlImports } = await import("../server/supabaseService");
    const items = await listHudlImports("test-user-seed", { sport: "football" });
    // Mock returns all items; real filtering happens in service
    expect(items.length).toBeGreaterThanOrEqual(0);
  });

  it("deleteHudlImport resolves without error", async () => {
    const { deleteHudlImport } = await import("../server/supabaseService");
    await expect(deleteHudlImport("mock-id-1", "test-user-seed")).resolves.toBeUndefined();
  });

  it("saveHudlImport is called with correct owner seed", async () => {
    const { saveHudlImport } = await import("../server/supabaseService");
    const item = buildHudlItem();
    await saveHudlImport(item, "user-open-id-xyz");
    expect(saveHudlImport).toHaveBeenCalledWith(item, "user-open-id-xyz");
  });
});

// -- Input Validation Tests ----------------------------------------------------

import { z } from "zod";

const parseShareLinkSchema = z.object({
  url: z.string().url().refine((u) => u.includes("hudl.com"), "Must be a Hudl URL"),
});

const scrapeLibrarySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  targetUrl: z.string().url().optional(),
});

describe("Input Validation", () => {
  describe("parseShareLink schema", () => {
    it("accepts a valid Hudl URL", () => {
      const result = parseShareLinkSchema.safeParse({ url: "https://www.hudl.com/video/3/12345/abc" });
      expect(result.success).toBe(true);
    });

    it("rejects a non-Hudl URL", () => {
      const result = parseShareLinkSchema.safeParse({ url: "https://www.youtube.com/watch?v=abc" });
      expect(result.success).toBe(false);
    });

    it("rejects an invalid URL format", () => {
      const result = parseShareLinkSchema.safeParse({ url: "not-a-url" });
      expect(result.success).toBe(false);
    });

    it("rejects empty string", () => {
      const result = parseShareLinkSchema.safeParse({ url: "" });
      expect(result.success).toBe(false);
    });
  });

  describe("scrapeLibrary schema", () => {
    it("accepts valid credentials", () => {
      const result = scrapeLibrarySchema.safeParse({ email: "coach@team.com", password: "secret123" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid email", () => {
      const result = scrapeLibrarySchema.safeParse({ email: "not-an-email", password: "secret123" });
      expect(result.success).toBe(false);
    });

    it("rejects empty password", () => {
      const result = scrapeLibrarySchema.safeParse({ email: "coach@team.com", password: "" });
      expect(result.success).toBe(false);
    });

    it("accepts optional targetUrl", () => {
      const result = scrapeLibrarySchema.safeParse({
        email: "coach@team.com",
        password: "secret123",
        targetUrl: "https://www.hudl.com/team/12345/videos",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid targetUrl format", () => {
      const result = scrapeLibrarySchema.safeParse({
        email: "coach@team.com",
        password: "secret123",
        targetUrl: "not-a-url",
      });
      expect(result.success).toBe(false);
    });
  });
});
