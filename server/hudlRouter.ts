/**
 * hudlRouter.ts -- Hudl Integration Router
 *
 * Capabilities:
 *  1. parseShareLink  -- Extract metadata from a Hudl share URL (no auth needed for OG tags)
 *  2. scrapeProfile   -- Authenticated scrape of a coach/athlete's Hudl library
 *  3. saveToSupabase  -- Persist scraped/parsed Hudl items to Supabase
 *  4. listImports     -- List all saved Hudl imports from Supabase
 *  5. deleteImport    -- Remove a Hudl import from Supabase
 *  6. testConnection  -- Verify headless browser is working
 *
 * Architecture:
 *  - Playwright (Chromium headless) runs server-side only
 *  - Credentials are NEVER stored in plaintext -- only used for session scraping
 *  - All data persisted to Supabase via supabaseService helpers
 */

import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getSupabaseClient } from "./supabaseClient";

// Lazy client accessor
const getDb = () => getSupabaseClient();

// -- Hudl URL patterns --------------------------------------------------------

const HUDL_VIDEO_PATTERN = /hudl\.com\/video\/(\d+)\/(\d+)\/([a-f0-9]+)/i;
const HUDL_HIGHLIGHT_PATTERN = /hudl\.com\/athlete\/(\d+)\/highlights\/([a-f0-9]+)/i;
const HUDL_PROFILE_PATTERN = /hudl\.com\/(profile|athlete)\/(\d+)/i;

export type HudlItemType = "video" | "highlight" | "profile_clip";

export interface HudlItem {
  hudlId: string;
  hudlUrl: string;
  itemType: HudlItemType;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  athleteName?: string;
  teamName?: string;
  sport?: string;
  duration?: number; // seconds
  uploadedAt?: string;
  tags: string[];
  rawMeta: Record<string, string>;
}

// -- Playwright browser helper ------------------------------------------------

async function launchBrowser() {
  // Dynamic import to avoid loading Playwright at module init time
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
    ],
  });
  return browser;
}

// -- Parse OG/meta tags from a Hudl page -------------------------------------

async function scrapeHudlPage(url: string): Promise<HudlItem> {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setExtraHTTPHeaders({
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    });

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });

    // Extract all meta tags
    const meta = await page.evaluate(() => {
      const result: Record<string, string> = {};
      document.querySelectorAll("meta").forEach((el) => {
        const key =
          el.getAttribute("property") ||
          el.getAttribute("name") ||
          el.getAttribute("itemprop");
        const val = el.getAttribute("content");
        if (key && val) result[key] = val;
      });
      return result;
    });

    // Extract page title
    const pageTitle = await page.title();

    // Try to get video player data from JSON-LD
    const jsonLd = await page
      .evaluate(() => {
        const scripts = Array.from(
          document.querySelectorAll('script[type="application/ld+json"]')
        );
        for (const s of scripts) {
          try {
            return JSON.parse(s.textContent || "");
          } catch {
            /* skip */
          }
        }
        return null;
      })
      .catch(() => null);

    // Determine item type from URL
    let itemType: HudlItemType = "video";
    let hudlId = "";
    const videoMatch = url.match(HUDL_VIDEO_PATTERN);
    const highlightMatch = url.match(HUDL_HIGHLIGHT_PATTERN);
    if (highlightMatch) {
      itemType = "highlight";
      hudlId = `highlight-${highlightMatch[1]}-${highlightMatch[2]}`;
    } else if (videoMatch) {
      itemType = "video";
      hudlId = `video-${videoMatch[1]}-${videoMatch[2]}-${videoMatch[3]}`;
    } else {
      hudlId = `hudl-${Date.now()}`;
    }

    // Build the HudlItem from extracted data
    const title =
      meta["og:title"] ||
      meta["twitter:title"] ||
      (jsonLd as any)?.name ||
      pageTitle ||
      "Hudl Video";

    const description =
      meta["og:description"] ||
      meta["twitter:description"] ||
      (jsonLd as any)?.description ||
      undefined;

    const thumbnailUrl =
      meta["og:image"] ||
      meta["twitter:image"] ||
      (jsonLd as any)?.thumbnailUrl ||
      undefined;

    const videoUrl =
      meta["og:video"] ||
      meta["og:video:url"] ||
      (jsonLd as any)?.contentUrl ||
      undefined;

    // Try to extract sport from URL or title
    const sportKeywords = [
      "football",
      "basketball",
      "soccer",
      "baseball",
      "hockey",
      "lacrosse",
      "volleyball",
      "track",
      "tennis",
      "softball",
      "wrestling",
      "swimming",
    ];
    const lowerTitle = (title + " " + url).toLowerCase();
    const sport =
      sportKeywords.find((s) => lowerTitle.includes(s)) || undefined;

    // Duration from meta
    const durationStr = meta["video:duration"] || (jsonLd as any)?.duration;
    let duration: number | undefined;
    if (durationStr) {
      // ISO 8601 duration (PT1M30S) or raw seconds
      const isoMatch = String(durationStr).match(/PT(?:(\d+)M)?(?:(\d+)S)?/);
      if (isoMatch) {
        duration = (parseInt(isoMatch[1] || "0") * 60) + parseInt(isoMatch[2] || "0");
      } else {
        duration = parseInt(durationStr) || undefined;
      }
    }

    return {
      hudlId,
      hudlUrl: url,
      itemType,
      title,
      description,
      thumbnailUrl,
      videoUrl,
      sport,
      duration,
      uploadedAt: meta["article:published_time"] || (jsonLd as any)?.uploadDate,
      tags: sport ? [sport] : [],
      rawMeta: meta,
    };
  } finally {
    await browser.close();
  }
}

// -- Authenticated Hudl scrape ------------------------------------------------

async function scrapeHudlAuthenticated(
  email: string,
  password: string,
  targetUrl?: string
): Promise<HudlItem[]> {
  const browser = await launchBrowser();
  const items: HudlItem[] = [];

  try {
    const page = await browser.newPage();
    await page.setExtraHTTPHeaders({
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    });

    // Step 1: Navigate to Hudl login
    await page.goto("https://www.hudl.com/login", {
      waitUntil: "domcontentloaded",
      timeout: 20000,
    });

    // Step 2: Fill in credentials
    await page.fill('input[name="username"], input[type="email"], #username', email);
    await page.fill('input[name="password"], input[type="password"], #password', password);
    await page.click('button[type="submit"], input[type="submit"], .btn-login');

    // Step 3: Wait for navigation after login
    await page.waitForNavigation({ timeout: 15000 }).catch(() => {});
    const currentUrl = page.url();

    // Check if login succeeded
    if (currentUrl.includes("/login") || currentUrl.includes("/error")) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Hudl login failed -- please check your credentials",
      });
    }

    // Step 4: Navigate to target URL or default to video library
    const libraryUrl = targetUrl || "https://www.hudl.com/home";
    await page.goto(libraryUrl, {
      waitUntil: "domcontentloaded",
      timeout: 20000,
    });

    // Step 5: Scrape video links from the page
    const videoLinks = await page.evaluate(() => {
      const links: Array<{ href: string; title: string; thumbnail: string }> = [];
      // Common Hudl video card selectors
      const selectors = [
        'a[href*="/video/"]',
        'a[href*="/highlights/"]',
        ".video-card a",
        ".highlight-card a",
        '[data-video-id] a',
      ];
      const seen = new Set<string>();
      for (const sel of selectors) {
        document.querySelectorAll(sel).forEach((el) => {
          const href = (el as HTMLAnchorElement).href;
          if (href && !seen.has(href)) {
            seen.add(href);
            const img = el.querySelector("img");
            links.push({
              href,
              title:
                el.getAttribute("title") ||
                el.textContent?.trim() ||
                "Hudl Video",
              thumbnail: img?.src || img?.getAttribute("data-src") || "",
            });
          }
        });
      }
      return links.slice(0, 20); // limit to 20 items per scrape
    });

    // Step 6: Build HudlItems from found links
    for (const link of videoLinks) {
      const videoMatch = link.href.match(HUDL_VIDEO_PATTERN);
      const highlightMatch = link.href.match(HUDL_HIGHLIGHT_PATTERN);
      if (!videoMatch && !highlightMatch) continue;

      const itemType: HudlItemType = highlightMatch ? "highlight" : "video";
      const hudlId = highlightMatch
        ? `highlight-${highlightMatch[1]}-${highlightMatch[2]}`
        : `video-${videoMatch![1]}-${videoMatch![2]}-${videoMatch![3]}`;

      items.push({
        hudlId,
        hudlUrl: link.href,
        itemType,
        title: link.title || "Hudl Video",
        thumbnailUrl: link.thumbnail || undefined,
        tags: [],
        rawMeta: {},
      });
    }

    return items;
  } finally {
    await browser.close();
  }
}

// -- Supabase persistence helpers ---------------------------------------------

async function saveHudlItemToSupabase(
  item: HudlItem,
  userId: string
): Promise<string> {
  const { data, error } = await (getDb() as any)
    .from("documents")
    .upsert(
      {
        title: item.title,
        content: item.description || item.title,
        type: "hudl_import",
        url: item.hudlUrl,
        thumbnail_url: item.thumbnailUrl || null,
        metadata: {
          hudlId: item.hudlId,
          hudlUrl: item.hudlUrl,
          itemType: item.itemType,
          videoUrl: item.videoUrl,
          athleteName: item.athleteName,
          teamName: item.teamName,
          sport: item.sport,
          duration: item.duration,
          uploadedAt: item.uploadedAt,
          tags: item.tags,
        },
        owner_id: userId,
        created_at: new Date().toISOString(),
      },
      { onConflict: "url" }
    )
    .select("id")
    .single();

  if (error) {
    // Fallback: try insert without upsert if table doesn't support it
    const { data: insertData, error: insertError } = await (getDb() as any)
      .from("documents")
      .insert({
        title: item.title,
        content: item.description || item.title,
        type: "hudl_import",
        url: item.hudlUrl,
        thumbnail_url: item.thumbnailUrl || null,
        metadata: {
          hudlId: item.hudlId,
          hudlUrl: item.hudlUrl,
          itemType: item.itemType,
          videoUrl: item.videoUrl,
          sport: item.sport,
          duration: item.duration,
          tags: item.tags,
        },
        owner_id: userId,
        created_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (insertError) throw new Error(insertError.message);
    return insertData?.id || "unknown";
  }

  return data?.id || "unknown";
}

// -- Router -------------------------------------------------------------------

export const hudlRouter = router({
  /**
   * Test that the headless browser is operational
   */
  testConnection: publicProcedure.mutation(async () => {
    const browser = await launchBrowser();
    try {
      const page = await browser.newPage();
      await page.goto("https://www.hudl.com", {
        waitUntil: "domcontentloaded",
        timeout: 15000,
      });
      const title = await page.title();
      return {
        ok: true,
        title,
        message: "Headless browser connected to Hudl successfully",
      };
    } finally {
      await browser.close();
    }
  }),

  /**
   * Parse a Hudl share link and extract metadata (no auth required)
   */
  parseShareLink: publicProcedure
    .input(
      z.object({
        url: z.string().url().refine(
          (u) => u.includes("hudl.com"),
          "Must be a Hudl URL"
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const item = await scrapeHudlPage(input.url);
        return { ok: true, item };
      } catch (err: any) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to parse Hudl link: ${err.message}`,
        });
      }
    }),

  /**
   * Authenticated scrape of a Hudl account's video library
   * Credentials are used only for the session and never stored
   */
  scrapeLibrary: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(1),
        targetUrl: z.string().url().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const items = await scrapeHudlAuthenticated(
          input.email,
          input.password,
          input.targetUrl
        );
        return { ok: true, items, count: items.length };
      } catch (err: any) {
        if (err instanceof TRPCError) throw err;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Hudl scrape failed: ${err.message}`,
        });
      }
    }),

  /**
   * Save a parsed/scraped Hudl item to Supabase
   */
  saveImport: protectedProcedure
    .input(
      z.object({
        item: z.object({
          hudlId: z.string(),
          hudlUrl: z.string(),
          itemType: z.enum(["video", "highlight", "profile_clip"]),
          title: z.string(),
          description: z.string().optional(),
          thumbnailUrl: z.string().optional(),
          videoUrl: z.string().optional(),
          athleteName: z.string().optional(),
          teamName: z.string().optional(),
          sport: z.string().optional(),
          duration: z.number().optional(),
          uploadedAt: z.string().optional(),
          tags: z.array(z.string()),
          rawMeta: z.record(z.string(), z.string()),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const id = await saveHudlItemToSupabase(
        input.item as HudlItem,
        ctx.user.id.toString()
      );
      return { ok: true, id };
    }),

  /**
   * Save multiple items at once (batch import)
   */
  saveBatch: protectedProcedure
    .input(
      z.object({
        items: z.array(
          z.object({
            hudlId: z.string(),
            hudlUrl: z.string(),
            itemType: z.enum(["video", "highlight", "profile_clip"]),
            title: z.string(),
            description: z.string().optional(),
            thumbnailUrl: z.string().optional(),
            videoUrl: z.string().optional(),
            athleteName: z.string().optional(),
            teamName: z.string().optional(),
            sport: z.string().optional(),
            duration: z.number().optional(),
            uploadedAt: z.string().optional(),
            tags: z.array(z.string()),
            rawMeta: z.record(z.string(), z.string()),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const results = await Promise.allSettled(
        input.items.map((item) =>
          saveHudlItemToSupabase(item as HudlItem, ctx.user.id.toString())
        )
      );
      const saved = results.filter((r) => r.status === "fulfilled").length;
      const failed = results.filter((r) => r.status === "rejected").length;
      return { ok: true, saved, failed, total: input.items.length };
    }),

  /**
   * List all Hudl imports from Supabase for the current user
   */
  listImports: protectedProcedure
    .input(
      z.object({
        sport: z.string().optional(),
        itemType: z.enum(["video", "highlight", "profile_clip"]).optional(),
        limit: z.number().min(1).max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = (getDb() as any)
        .from("documents")
        .select("*")
        .eq("type", "hudl_import")
        .eq("owner_id", ctx.user.id.toString())
        .order("created_at", { ascending: false })
        .limit(input.limit);

      const { data, error } = await query;
      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message,
        });
      }

      // Filter by sport/type in memory if needed (Supabase JSONB filtering)
      let items = (data || []).map((row: any) => ({
        id: row.id,
        title: row.title,
        hudlUrl: row.url,
        thumbnailUrl: row.thumbnail_url,
        sport: row.metadata?.sport,
        itemType: row.metadata?.itemType || "video",
        duration: row.metadata?.duration,
        tags: row.metadata?.tags || [],
        createdAt: row.created_at,
        metadata: row.metadata,
      }));

      if (input.sport) {
        items = items.filter((i: any) => i.sport === input.sport);
      }
      if (input.itemType) {
        items = items.filter((i: any) => i.itemType === input.itemType);
      }

      return { items, total: items.length };
    }),

  /**
   * Delete a Hudl import from Supabase
   */
  deleteImport: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { error } = await (getDb() as any)
        .from("documents")
        .delete()
        .eq("id", input.id)
        .eq("owner_id", ctx.user.id.toString())
        .eq("type", "hudl_import");

      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message,
        });
      }
      return { ok: true };
    }),
});
