/**
 * Vitest tests for the Media Gallery feature.
 * Tests cover: size validation, MIME type detection, metadata validation,
 * stats aggregation, base64 encoding helpers, and filter logic.
 */
import { describe, it, expect } from "vitest";

// -- Constants -----------------------------------------------------------------

const MAX_PHOTO_BYTES = 50 * 1024 * 1024;   // 50 MB
const MAX_VIDEO_BYTES = 120 * 1024 * 1024;  // 120 MB

// -- Size validation -----------------------------------------------------------

describe("Media size validation", () => {
  const validateSize = (bytes: number, mediaType: "photo" | "video") => {
    const max = mediaType === "video" ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
    return bytes <= max;
  };

  it("should accept a 10MB photo", () => {
    expect(validateSize(10 * 1024 * 1024, "photo")).toBe(true);
  });

  it("should reject a 60MB photo (over 50MB limit)", () => {
    expect(validateSize(60 * 1024 * 1024, "photo")).toBe(false);
  });

  it("should accept a 100MB video", () => {
    expect(validateSize(100 * 1024 * 1024, "video")).toBe(true);
  });

  it("should reject a 130MB video (over 120MB limit)", () => {
    expect(validateSize(130 * 1024 * 1024, "video")).toBe(false);
  });

  it("should accept exactly 50MB photo", () => {
    expect(validateSize(MAX_PHOTO_BYTES, "photo")).toBe(true);
  });

  it("should accept exactly 120MB video", () => {
    expect(validateSize(MAX_VIDEO_BYTES, "video")).toBe(true);
  });

  it("should reject 1 byte over photo limit", () => {
    expect(validateSize(MAX_PHOTO_BYTES + 1, "photo")).toBe(false);
  });

  it("should reject 1 byte over video limit", () => {
    expect(validateSize(MAX_VIDEO_BYTES + 1, "video")).toBe(false);
  });
});

// -- MIME type detection -------------------------------------------------------

describe("Media type detection from MIME", () => {
  const detectMediaType = (mimeType: string): "photo" | "video" | "unknown" => {
    if (mimeType.startsWith("image/")) return "photo";
    if (mimeType.startsWith("video/")) return "video";
    return "unknown";
  };

  it("should detect image/jpeg as photo", () => {
    expect(detectMediaType("image/jpeg")).toBe("photo");
  });

  it("should detect image/png as photo", () => {
    expect(detectMediaType("image/png")).toBe("photo");
  });

  it("should detect image/webp as photo", () => {
    expect(detectMediaType("image/webp")).toBe("photo");
  });

  it("should detect video/mp4 as video", () => {
    expect(detectMediaType("video/mp4")).toBe("video");
  });

  it("should detect video/quicktime as video", () => {
    expect(detectMediaType("video/quicktime")).toBe("video");
  });

  it("should detect video/webm as video", () => {
    expect(detectMediaType("video/webm")).toBe("video");
  });

  it("should return unknown for application/pdf", () => {
    expect(detectMediaType("application/pdf")).toBe("unknown");
  });

  it("should return unknown for text/plain", () => {
    expect(detectMediaType("text/plain")).toBe("unknown");
  });
});

// -- Metadata validation -------------------------------------------------------

describe("Media metadata validation", () => {
  const validateMetadata = (input: {
    title?: string;
    originalFilename?: string;
    mimeType?: string;
    mediaType?: string;
  }) => {
    const errors: string[] = [];
    if (!input.title || input.title.trim().length === 0) errors.push("title required");
    if (!input.originalFilename || input.originalFilename.trim().length === 0) errors.push("filename required");
    if (!input.mimeType || input.mimeType.trim().length === 0) errors.push("mimeType required");
    if (!input.mediaType || !["photo", "video"].includes(input.mediaType)) errors.push("mediaType must be photo or video");
    return errors;
  };

  it("should pass valid photo metadata", () => {
    const errors = validateMetadata({
      title: "5-10-5 Drill Photo",
      originalFilename: "drill.jpg",
      mimeType: "image/jpeg",
      mediaType: "photo",
    });
    expect(errors.length).toBe(0);
  });

  it("should pass valid video metadata", () => {
    const errors = validateMetadata({
      title: "L-Drill Walkthrough",
      originalFilename: "l-drill.mp4",
      mimeType: "video/mp4",
      mediaType: "video",
    });
    expect(errors.length).toBe(0);
  });

  it("should reject empty title", () => {
    const errors = validateMetadata({
      title: "",
      originalFilename: "photo.jpg",
      mimeType: "image/jpeg",
      mediaType: "photo",
    });
    expect(errors).toContain("title required");
  });

  it("should reject missing filename", () => {
    const errors = validateMetadata({
      title: "Test",
      originalFilename: "",
      mimeType: "image/jpeg",
      mediaType: "photo",
    });
    expect(errors).toContain("filename required");
  });

  it("should reject invalid mediaType", () => {
    const errors = validateMetadata({
      title: "Test",
      originalFilename: "file.pdf",
      mimeType: "application/pdf",
      mediaType: "document",
    });
    expect(errors).toContain("mediaType must be photo or video");
  });
});

// -- Stats aggregation ---------------------------------------------------------

describe("Media stats aggregation", () => {
  type MediaItem = { mediaType: string; fileSizeBytes: number | null };

  const computeStats = (items: MediaItem[]) => {
    const photos = items.filter((i) => i.mediaType === "photo");
    const videos = items.filter((i) => i.mediaType === "video");
    const totalSizeBytes = items.reduce((s, i) => s + (i.fileSizeBytes ?? 0), 0);
    return { totalPhotos: photos.length, totalVideos: videos.length, totalSizeBytes };
  };

  it("should return zeros for empty list", () => {
    const stats = computeStats([]);
    expect(stats.totalPhotos).toBe(0);
    expect(stats.totalVideos).toBe(0);
    expect(stats.totalSizeBytes).toBe(0);
  });

  it("should count photos and videos separately", () => {
    const items: MediaItem[] = [
      { mediaType: "photo", fileSizeBytes: 1024 * 1024 },
      { mediaType: "photo", fileSizeBytes: 2 * 1024 * 1024 },
      { mediaType: "video", fileSizeBytes: 50 * 1024 * 1024 },
    ];
    const stats = computeStats(items);
    expect(stats.totalPhotos).toBe(2);
    expect(stats.totalVideos).toBe(1);
  });

  it("should sum total size correctly", () => {
    const items: MediaItem[] = [
      { mediaType: "photo", fileSizeBytes: 1000 },
      { mediaType: "video", fileSizeBytes: 2000 },
    ];
    const stats = computeStats(items);
    expect(stats.totalSizeBytes).toBe(3000);
  });

  it("should handle null fileSizeBytes as 0", () => {
    const items: MediaItem[] = [
      { mediaType: "photo", fileSizeBytes: null },
      { mediaType: "video", fileSizeBytes: 5000 },
    ];
    const stats = computeStats(items);
    expect(stats.totalSizeBytes).toBe(5000);
  });
});

// -- S3 key generation ---------------------------------------------------------

describe("S3 key generation", () => {
  const buildS3Key = (mediaType: "photo" | "video", filename: string, suffix: string) => {
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
    const folder = mediaType === "video" ? "media/videos" : "media/photos";
    return `${folder}/${Date.now()}-${suffix}-${safeName}`;
  };

  it("should use media/photos folder for photos", () => {
    const key = buildS3Key("photo", "drill.jpg", "abc123");
    expect(key).toMatch(/^media\/photos\//);
  });

  it("should use media/videos folder for videos", () => {
    const key = buildS3Key("video", "drill.mp4", "abc123");
    expect(key).toMatch(/^media\/videos\//);
  });

  it("should sanitize special characters in filename", () => {
    const key = buildS3Key("photo", "my drill photo (1).jpg", "abc123");
    expect(key).not.toContain(" ");
    expect(key).not.toContain("(");
    expect(key).not.toContain(")");
  });

  it("should include the suffix in the key", () => {
    const key = buildS3Key("photo", "photo.jpg", "xyz789");
    expect(key).toContain("xyz789");
  });
});

// -- Capture source validation -------------------------------------------------

describe("Capture source validation", () => {
  const VALID_SOURCES = ["upload", "camera"] as const;

  it("should accept 'upload' as valid source", () => {
    expect(VALID_SOURCES).toContain("upload");
  });

  it("should accept 'camera' as valid source", () => {
    expect(VALID_SOURCES).toContain("camera");
  });

  it("should have exactly 2 valid sources", () => {
    expect(VALID_SOURCES.length).toBe(2);
  });
});

// -- Filter logic --------------------------------------------------------------

describe("Media gallery filter logic", () => {
  type MediaItem = {
    id: number;
    title: string;
    mediaType: string;
    sport: string | null;
    drillName: string | null;
    tags: string | null;
  };

  const items: MediaItem[] = [
    { id: 1, title: "5-10-5 Drill", mediaType: "photo", sport: "Football", drillName: "5-10-5 Shuttle", tags: "speed,agility" },
    { id: 2, title: "L-Drill Video", mediaType: "video", sport: "Football", drillName: "L-Drill", tags: "cone,wr" },
    { id: 3, title: "Basketball Drill", mediaType: "photo", sport: "Basketball", drillName: "Box Drill", tags: "footwork" },
    { id: 4, title: "Soccer Agility", mediaType: "video", sport: "Soccer", drillName: null, tags: null },
  ];

  const filterItems = (
    items: MediaItem[],
    mediaType: string,
    sport: string,
    query: string
  ) => items.filter((item) => {
    if (mediaType !== "all" && item.mediaType !== mediaType) return false;
    if (sport !== "All" && item.sport !== sport) return false;
    if (query) {
      const q = query.toLowerCase();
      if (
        !item.title.toLowerCase().includes(q) &&
        !(item.drillName ?? "").toLowerCase().includes(q) &&
        !(item.tags ?? "").toLowerCase().includes(q)
      ) return false;
    }
    return true;
  });

  it("should return all items when no filters applied", () => {
    expect(filterItems(items, "all", "All", "")).toHaveLength(4);
  });

  it("should filter by photo type", () => {
    const result = filterItems(items, "photo", "All", "");
    expect(result).toHaveLength(2);
    expect(result.every((i) => i.mediaType === "photo")).toBe(true);
  });

  it("should filter by video type", () => {
    const result = filterItems(items, "video", "All", "");
    expect(result).toHaveLength(2);
    expect(result.every((i) => i.mediaType === "video")).toBe(true);
  });

  it("should filter by sport", () => {
    const result = filterItems(items, "all", "Football", "");
    expect(result).toHaveLength(2);
    expect(result.every((i) => i.sport === "Football")).toBe(true);
  });

  it("should filter by search query matching title", () => {
    const result = filterItems(items, "all", "All", "basketball");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });

  it("should filter by search query matching drill name", () => {
    const result = filterItems(items, "all", "All", "l-drill");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it("should filter by search query matching tags", () => {
    const result = filterItems(items, "all", "All", "footwork");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });

  it("should combine type and sport filters", () => {
    const result = filterItems(items, "video", "Football", "");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it("should return empty when no match", () => {
    const result = filterItems(items, "all", "All", "nonexistent_query_xyz");
    expect(result).toHaveLength(0);
  });
});

// -- formatBytes helper --------------------------------------------------------

describe("formatBytes helper", () => {
  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  it("should format bytes under 1KB", () => {
    expect(formatBytes(512)).toBe("512 B");
  });

  it("should format kilobytes", () => {
    expect(formatBytes(2048)).toBe("2.0 KB");
  });

  it("should format megabytes", () => {
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });

  it("should format 50MB correctly", () => {
    expect(formatBytes(50 * 1024 * 1024)).toBe("50.0 MB");
  });
});
