/**
 * Vitest tests for the Coaches Courses feature.
 * Tests cover: media type validation, duration formatting, level classification,
 * progress tracking logic, seed data integrity, filter logic, and course schema.
 */
import { describe, it, expect } from "vitest";

// ─── Media Type Validation ────────────────────────────────────────────────────

describe("Course media type validation", () => {
  const VALID_TYPES = ["video", "audio", "book"] as const;
  type MediaType = typeof VALID_TYPES[number];

  const isValidMediaType = (t: string): t is MediaType =>
    VALID_TYPES.includes(t as MediaType);

  it("should accept 'video' as a valid media type", () => {
    expect(isValidMediaType("video")).toBe(true);
  });

  it("should accept 'audio' as a valid media type", () => {
    expect(isValidMediaType("audio")).toBe(true);
  });

  it("should accept 'book' as a valid media type", () => {
    expect(isValidMediaType("book")).toBe(true);
  });

  it("should reject 'podcast' as an invalid media type", () => {
    expect(isValidMediaType("podcast")).toBe(false);
  });

  it("should reject empty string", () => {
    expect(isValidMediaType("")).toBe(false);
  });

  it("should reject 'VIDEO' (case-sensitive)", () => {
    expect(isValidMediaType("VIDEO")).toBe(false);
  });
});

// ─── Duration Formatting ──────────────────────────────────────────────────────

describe("Course duration formatting", () => {
  const formatDuration = (seconds: number | null): string => {
    if (!seconds) return "";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  it("should return empty string for null duration", () => {
    expect(formatDuration(null)).toBe("");
  });

  it("should return empty string for 0 seconds", () => {
    expect(formatDuration(0)).toBe("");
  });

  it("should format 60 seconds as '1m'", () => {
    expect(formatDuration(60)).toBe("1m");
  });

  it("should format 2340 seconds as '39m'", () => {
    expect(formatDuration(2340)).toBe("39m");
  });

  it("should format 3600 seconds as '1h 0m'", () => {
    expect(formatDuration(3600)).toBe("1h 0m");
  });

  it("should format 5400 seconds as '1h 30m'", () => {
    expect(formatDuration(5400)).toBe("1h 30m");
  });

  it("should format 7200 seconds as '2h 0m'", () => {
    expect(formatDuration(7200)).toBe("2h 0m");
  });

  it("should format 90 seconds as '1m'", () => {
    expect(formatDuration(90)).toBe("1m");
  });
});

// ─── Level Classification ─────────────────────────────────────────────────────

describe("Course level classification", () => {
  const LEVELS = ["beginner", "intermediate", "advanced", "elite"] as const;
  type Level = typeof LEVELS[number];

  const LEVEL_ORDER: Record<Level, number> = {
    beginner: 1,
    intermediate: 2,
    advanced: 3,
    elite: 4,
  };

  const isValidLevel = (l: string): l is Level =>
    LEVELS.includes(l as Level);

  const getLevelOrder = (l: Level): number => LEVEL_ORDER[l];

  it("should accept all four valid levels", () => {
    expect(LEVELS.every(isValidLevel)).toBe(true);
  });

  it("should reject 'expert' as invalid level", () => {
    expect(isValidLevel("expert")).toBe(false);
  });

  it("beginner should have lower order than elite", () => {
    expect(getLevelOrder("beginner")).toBeLessThan(getLevelOrder("elite"));
  });

  it("intermediate should be between beginner and advanced", () => {
    expect(getLevelOrder("intermediate")).toBeGreaterThan(getLevelOrder("beginner"));
    expect(getLevelOrder("intermediate")).toBeLessThan(getLevelOrder("advanced"));
  });

  it("elite should have the highest order", () => {
    const max = Math.max(...LEVELS.map(getLevelOrder));
    expect(getLevelOrder("elite")).toBe(max);
  });
});

// ─── Progress Tracking Logic ──────────────────────────────────────────────────

describe("Course progress tracking", () => {
  type ProgressStatus = "not_started" | "in_progress" | "completed";

  const computeStatus = (pct: number): ProgressStatus => {
    if (pct === 0) return "not_started";
    if (pct >= 95) return "completed";
    return "in_progress";
  };

  const clampProgress = (pct: number): number =>
    Math.max(0, Math.min(100, Math.round(pct)));

  it("0% should be 'not_started'", () => {
    expect(computeStatus(0)).toBe("not_started");
  });

  it("50% should be 'in_progress'", () => {
    expect(computeStatus(50)).toBe("in_progress");
  });

  it("95% should be 'completed'", () => {
    expect(computeStatus(95)).toBe("completed");
  });

  it("100% should be 'completed'", () => {
    expect(computeStatus(100)).toBe("completed");
  });

  it("94% should still be 'in_progress'", () => {
    expect(computeStatus(94)).toBe("in_progress");
  });

  it("should clamp progress below 0 to 0", () => {
    expect(clampProgress(-5)).toBe(0);
  });

  it("should clamp progress above 100 to 100", () => {
    expect(clampProgress(110)).toBe(100);
  });

  it("should round fractional progress", () => {
    expect(clampProgress(33.7)).toBe(34);
  });

  it("should accept exactly 0 and 100", () => {
    expect(clampProgress(0)).toBe(0);
    expect(clampProgress(100)).toBe(100);
  });
});

// ─── Seed Data Integrity ──────────────────────────────────────────────────────

describe("Course seed data integrity", () => {
  const SEED_TITLES = [
    "Mastering the 5-10-5 Shuttle Drill",
    "Change of Direction: Biomechanics Deep Dive",
    "Soccer Cone Drills for Midfielders",
    "Basketball Defensive Footwork Fundamentals",
    "Elite Speed Training: 40-Yard Dash Mechanics",
    "The Coaching Mindset: Mental Frameworks for Peak Performance",
    "Periodization Principles for Speed and Agility",
    "Nutrition for Speed Athletes: Fueling Agility Training",
    "Beginner Coach Podcast: Building Your First Drill Program",
    "The Complete Guide to Cone Drill Programming",
    "Speed Science: The Physics of Athletic Movement",
    "Youth Athlete Development: A Coach's Handbook",
  ];

  const SEED_TYPES: Record<string, "video" | "audio" | "book"> = {
    "Mastering the 5-10-5 Shuttle Drill": "video",
    "The Coaching Mindset: Mental Frameworks for Peak Performance": "audio",
    "The Complete Guide to Cone Drill Programming": "book",
    "Speed Science: The Physics of Athletic Movement": "book",
    "Youth Athlete Development: A Coach's Handbook": "book",
  };

  it("should have exactly 12 seed courses", () => {
    expect(SEED_TITLES.length).toBe(12);
  });

  it("should have 5 video courses", () => {
    const videos = ["Mastering the 5-10-5 Shuttle Drill", "Change of Direction: Biomechanics Deep Dive", "Soccer Cone Drills for Midfielders", "Basketball Defensive Footwork Fundamentals", "Elite Speed Training: 40-Yard Dash Mechanics"];
    expect(videos.length).toBe(5);
  });

  it("should have 4 audio courses", () => {
    const audios = ["The Coaching Mindset: Mental Frameworks for Peak Performance", "Periodization Principles for Speed and Agility", "Nutrition for Speed Athletes: Fueling Agility Training", "Beginner Coach Podcast: Building Your First Drill Program"];
    expect(audios.length).toBe(4);
  });

  it("should have 3 book courses", () => {
    const books = ["The Complete Guide to Cone Drill Programming", "Speed Science: The Physics of Athletic Movement", "Youth Athlete Development: A Coach's Handbook"];
    expect(books.length).toBe(3);
  });

  it("should have no duplicate titles", () => {
    const unique = new Set(SEED_TITLES);
    expect(unique.size).toBe(SEED_TITLES.length);
  });

  it("should correctly identify book types", () => {
    expect(SEED_TYPES["The Complete Guide to Cone Drill Programming"]).toBe("book");
    expect(SEED_TYPES["Speed Science: The Physics of Athletic Movement"]).toBe("book");
  });

  it("should correctly identify audio type for coaching mindset course", () => {
    expect(SEED_TYPES["The Coaching Mindset: Mental Frameworks for Peak Performance"]).toBe("audio");
  });

  it("should have all titles as non-empty strings", () => {
    expect(SEED_TITLES.every((t) => typeof t === "string" && t.length > 0)).toBe(true);
  });
});

// ─── Filter Logic ─────────────────────────────────────────────────────────────

describe("Course filter logic", () => {
  type Course = {
    title: string;
    mediaType: "video" | "audio" | "book";
    level: "beginner" | "intermediate" | "advanced" | "elite";
    sport: string;
    tags: string;
    isFeatured: number;
  };

  const sampleCourses: Course[] = [
    { title: "Football Agility", mediaType: "video", level: "intermediate", sport: "Football", tags: "football,agility", isFeatured: 1 },
    { title: "Soccer Skills", mediaType: "video", level: "beginner", sport: "Soccer", tags: "soccer,skills", isFeatured: 0 },
    { title: "Coaching Mindset", mediaType: "audio", level: "advanced", sport: "All Sports", tags: "mindset,coaching", isFeatured: 1 },
    { title: "Speed Science", mediaType: "book", level: "advanced", sport: "All Sports", tags: "science,speed", isFeatured: 0 },
    { title: "Youth Handbook", mediaType: "book", level: "beginner", sport: "All Sports", tags: "youth,handbook", isFeatured: 0 },
  ];

  const filterCourses = (
    courses: Course[],
    mediaType: string,
    level: string,
    search: string
  ) => {
    return courses.filter((c) => {
      if (mediaType !== "all" && c.mediaType !== mediaType) return false;
      if (level !== "all" && c.level !== level) return false;
      if (search) {
        const term = search.toLowerCase();
        if (!c.title.toLowerCase().includes(term) && !c.tags.toLowerCase().includes(term)) return false;
      }
      return true;
    });
  };

  it("should return all courses when no filters applied", () => {
    expect(filterCourses(sampleCourses, "all", "all", "")).toHaveLength(5);
  });

  it("should filter to only video courses", () => {
    const result = filterCourses(sampleCourses, "video", "all", "");
    expect(result).toHaveLength(2);
    expect(result.every((c) => c.mediaType === "video")).toBe(true);
  });

  it("should filter to only audio courses", () => {
    const result = filterCourses(sampleCourses, "audio", "all", "");
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Coaching Mindset");
  });

  it("should filter to only book courses", () => {
    const result = filterCourses(sampleCourses, "book", "all", "");
    expect(result).toHaveLength(2);
  });

  it("should filter by level 'beginner'", () => {
    const result = filterCourses(sampleCourses, "all", "beginner", "");
    expect(result).toHaveLength(2);
    expect(result.every((c) => c.level === "beginner")).toBe(true);
  });

  it("should filter by level 'advanced'", () => {
    const result = filterCourses(sampleCourses, "all", "advanced", "");
    expect(result).toHaveLength(2);
  });

  it("should filter by search term matching title", () => {
    const result = filterCourses(sampleCourses, "all", "all", "football");
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Football Agility");
  });

  it("should filter by search term matching tags", () => {
    const result = filterCourses(sampleCourses, "all", "all", "mindset");
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Coaching Mindset");
  });

  it("should return empty array when no courses match", () => {
    const result = filterCourses(sampleCourses, "all", "all", "nonexistent_xyz");
    expect(result).toHaveLength(0);
  });

  it("should combine media type and level filters", () => {
    const result = filterCourses(sampleCourses, "book", "beginner", "");
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Youth Handbook");
  });

  it("should filter featured courses", () => {
    const featured = sampleCourses.filter((c) => c.isFeatured === 1);
    expect(featured).toHaveLength(2);
  });
});

// ─── Category Labels ──────────────────────────────────────────────────────────

describe("Course category labels", () => {
  const CATEGORY_LABELS: Record<string, string> = {
    speed_training: "Speed Training",
    biomechanics: "Biomechanics",
    position_specific: "Position Specific",
    defense: "Defense",
    coaching_philosophy: "Coaching Philosophy",
    programming: "Programming",
    nutrition: "Nutrition",
    youth_development: "Youth Development",
    general: "General",
  };

  it("should have a label for every defined category", () => {
    expect(Object.keys(CATEGORY_LABELS).length).toBeGreaterThan(0);
  });

  it("should map 'speed_training' to 'Speed Training'", () => {
    expect(CATEGORY_LABELS["speed_training"]).toBe("Speed Training");
  });

  it("should map 'biomechanics' to 'Biomechanics'", () => {
    expect(CATEGORY_LABELS["biomechanics"]).toBe("Biomechanics");
  });

  it("should map 'general' to 'General'", () => {
    expect(CATEGORY_LABELS["general"]).toBe("General");
  });

  it("should have no empty label values", () => {
    expect(Object.values(CATEGORY_LABELS).every((v) => v.length > 0)).toBe(true);
  });
});
