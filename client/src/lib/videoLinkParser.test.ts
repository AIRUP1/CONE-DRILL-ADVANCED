import { describe, it, expect } from "vitest";
import { parseVideoLink, isVideoLink, getPlatformBadgeClass } from "./videoLinkParser";

describe("parseVideoLink", () => {
  // -- YouTube --------------------------------------------------
  it("parses standard YouTube watch URL", () => {
    const result = parseVideoLink("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result.platform).toBe("youtube");
    expect(result.videoId).toBe("dQw4w9WgXcQ");
    expect(result.canEmbed).toBe(true);
    expect(result.embedUrl).toContain("youtube.com/embed/dQw4w9WgXcQ");
    expect(result.thumbnailUrl).toContain("dQw4w9WgXcQ");
  });

  it("parses youtu.be short URL", () => {
    const result = parseVideoLink("https://youtu.be/dQw4w9WgXcQ");
    expect(result.platform).toBe("youtube");
    expect(result.videoId).toBe("dQw4w9WgXcQ");
  });

  it("parses YouTube Shorts URL", () => {
    const result = parseVideoLink("https://www.youtube.com/shorts/abc123defgh");
    expect(result.platform).toBe("youtube");
    expect(result.videoId).toBe("abc123defgh");
  });

  it("parses YouTube embed URL", () => {
    const result = parseVideoLink("https://www.youtube.com/embed/dQw4w9WgXcQ");
    expect(result.platform).toBe("youtube");
    expect(result.videoId).toBe("dQw4w9WgXcQ");
  });

  // -- TikTok ---------------------------------------------------
  it("parses TikTok video URL", () => {
    const result = parseVideoLink("https://www.tiktok.com/@footworkking/video/7123456789012345678");
    expect(result.platform).toBe("tiktok");
    expect(result.videoId).toBe("7123456789012345678");
    expect(result.canEmbed).toBe(true);
    expect(result.embedUrl).toContain("tiktok.com/embed/v2/");
  });

  it("parses TikTok short link as external", () => {
    const result = parseVideoLink("https://vm.tiktok.com/ZMeABC123/");
    expect(result.platform).toBe("tiktok");
    expect(result.openExternal).toBe(true);
  });

  // -- Instagram ------------------------------------------------
  it("parses Instagram post URL", () => {
    const result = parseVideoLink("https://www.instagram.com/p/CxABCDEFGHI/");
    expect(result.platform).toBe("instagram");
    expect(result.videoId).toBe("CxABCDEFGHI");
    expect(result.canEmbed).toBe(true);
  });

  it("parses Instagram Reel URL", () => {
    const result = parseVideoLink("https://www.instagram.com/reel/CxABCDEFGHI/");
    expect(result.platform).toBe("instagram");
    expect(result.videoId).toBe("CxABCDEFGHI");
  });

  // -- Google Drive ---------------------------------------------
  it("parses Google Drive file URL", () => {
    const result = parseVideoLink("https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/view");
    expect(result.platform).toBe("google_drive");
    expect(result.videoId).toBe("1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms");
    expect(result.canEmbed).toBe(true);
    expect(result.embedUrl).toContain("/preview");
  });

  it("parses Google Drive open URL", () => {
    const result = parseVideoLink("https://drive.google.com/open?id=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms");
    expect(result.platform).toBe("google_drive");
    expect(result.videoId).toBe("1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms");
  });

  // -- Vimeo ----------------------------------------------------
  it("parses Vimeo URL", () => {
    const result = parseVideoLink("https://vimeo.com/123456789");
    expect(result.platform).toBe("vimeo");
    expect(result.videoId).toBe("123456789");
    expect(result.canEmbed).toBe(true);
    expect(result.embedUrl).toContain("player.vimeo.com/video/123456789");
  });

  // -- Direct video ---------------------------------------------
  it("parses direct MP4 URL", () => {
    const result = parseVideoLink("https://example.com/video/drill.mp4");
    expect(result.platform).toBe("direct");
    expect(result.canEmbed).toBe(true);
    expect(result.openExternal).toBe(false);
  });

  it("parses direct WebM URL", () => {
    const result = parseVideoLink("https://cdn.example.com/clips/basketball.webm");
    expect(result.platform).toBe("direct");
  });

  // -- Unknown ---------------------------------------------------
  it("returns unknown for unrecognized URLs", () => {
    const result = parseVideoLink("https://example.com/some-random-page");
    expect(result.platform).toBe("unknown");
    expect(result.canEmbed).toBe(false);
    expect(result.openExternal).toBe(true);
  });

  it("trims whitespace from URLs", () => {
    const result = parseVideoLink("  https://youtu.be/dQw4w9WgXcQ  ");
    expect(result.platform).toBe("youtube");
  });
});

describe("isVideoLink", () => {
  it("returns true for YouTube", () => {
    expect(isVideoLink("https://www.youtube.com/watch?v=abc")).toBe(true);
  });
  it("returns true for TikTok", () => {
    expect(isVideoLink("https://www.tiktok.com/@user/video/123")).toBe(true);
  });
  it("returns true for Instagram", () => {
    expect(isVideoLink("https://www.instagram.com/reel/abc")).toBe(true);
  });
  it("returns true for Google Drive", () => {
    expect(isVideoLink("https://drive.google.com/file/d/abc/view")).toBe(true);
  });
  it("returns true for MP4", () => {
    expect(isVideoLink("https://example.com/video.mp4")).toBe(true);
  });
  it("returns false for random URL", () => {
    expect(isVideoLink("https://example.com/page")).toBe(false);
  });
});

describe("getPlatformBadgeClass", () => {
  it("returns red class for youtube", () => {
    expect(getPlatformBadgeClass("youtube")).toContain("red");
  });
  it("returns pink class for instagram", () => {
    expect(getPlatformBadgeClass("instagram")).toContain("pink");
  });
  it("returns green class for direct", () => {
    expect(getPlatformBadgeClass("direct")).toContain("emerald");
  });
});
