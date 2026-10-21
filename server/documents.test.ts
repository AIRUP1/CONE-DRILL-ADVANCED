/**
 * Unit tests for documents router helpers
 * Tests: category validation, file size formatting, MIME type detection
 */
import { describe, it, expect } from "vitest";

// -- helpers mirrored from documentsRouter ------------------------------------

const VALID_CATEGORIES = [
  "playbook",
  "drill_sheet",
  "training_plan",
  "scouting_report",
  "technique_guide",
  "image",
  "other",
] as const;

type DocCategory = (typeof VALID_CATEGORIES)[number];

function isValidCategory(cat: string): cat is DocCategory {
  return (VALID_CATEGORIES as readonly string[]).includes(cat);
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return "--";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectCategory(mimeType: string): DocCategory {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType === "application/pdf") return "playbook";
  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    mimeType === "text/csv"
  )
    return "drill_sheet";
  if (
    mimeType.includes("presentation") ||
    mimeType.includes("powerpoint")
  )
    return "technique_guide";
  return "other";
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 10);
}

function buildS3Key(uploaderOpenId: string, filename: string): string {
  const suffix = randomSuffix();
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `documents/${uploaderOpenId}/${safe}-${suffix}`;
}

// -- tests ---------------------------------------------------------------------

describe("Documents -- category validation", () => {
  it("accepts all valid categories", () => {
    for (const cat of VALID_CATEGORIES) {
      expect(isValidCategory(cat)).toBe(true);
    }
  });

  it("rejects unknown categories", () => {
    expect(isValidCategory("video")).toBe(false);
    expect(isValidCategory("")).toBe(false);
    expect(isValidCategory("PLAYBOOK")).toBe(false);
  });
});

describe("Documents -- formatBytes", () => {
  it("returns dash for null/zero", () => {
    expect(formatBytes(null)).toBe("--");
    expect(formatBytes(0)).toBe("--");
  });

  it("formats bytes correctly", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(1024 * 1024)).toBe("1.0 MB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });

  it("formats fractional KB correctly", () => {
    expect(formatBytes(1536)).toBe("1.5 KB");
  });
});

describe("Documents -- MIME type detection", () => {
  it("detects image types", () => {
    expect(detectCategory("image/png")).toBe("image");
    expect(detectCategory("image/jpeg")).toBe("image");
    expect(detectCategory("image/webp")).toBe("image");
    expect(detectCategory("image/gif")).toBe("image");
  });

  it("detects PDF as playbook", () => {
    expect(detectCategory("application/pdf")).toBe("playbook");
  });

  it("detects spreadsheets as drill_sheet", () => {
    expect(detectCategory("application/vnd.ms-excel")).toBe("drill_sheet");
    expect(detectCategory("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")).toBe("drill_sheet");
    expect(detectCategory("text/csv")).toBe("drill_sheet");
  });

  it("detects presentations as technique_guide", () => {
    expect(detectCategory("application/vnd.ms-powerpoint")).toBe("technique_guide");
    expect(detectCategory("application/vnd.openxmlformats-officedocument.presentationml.presentation")).toBe("technique_guide");
  });

  it("falls back to other for unknown types", () => {
    expect(detectCategory("application/zip")).toBe("other");
    expect(detectCategory("text/plain")).toBe("other");
    expect(detectCategory("video/mp4")).toBe("other");
  });
});

describe("Documents -- S3 key generation", () => {
  it("builds a valid S3 key", () => {
    const key = buildS3Key("user123", "playbook.pdf");
    expect(key).toMatch(/^documents\/user123\/playbook\.pdf-[a-z0-9]+$/);
  });

  it("sanitizes special characters in filename", () => {
    const key = buildS3Key("user123", "my playbook (final).pdf");
    expect(key).not.toContain(" ");
    expect(key).not.toContain("(");
    expect(key).not.toContain(")");
  });

  it("generates unique keys each time", () => {
    const key1 = buildS3Key("user123", "file.pdf");
    const key2 = buildS3Key("user123", "file.pdf");
    expect(key1).not.toBe(key2);
  });
});
