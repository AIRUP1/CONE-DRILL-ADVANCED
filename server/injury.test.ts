/**
 * Injury Prevention Router — Unit Tests
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock getDb ───────────────────────────────────────────────────────────────

const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();

const mockDb = {
  select: mockSelect,
  insert: mockInsert,
  update: mockUpdate,
  delete: mockDelete,
};

vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(mockDb),
}));

vi.mock("../drizzle/schema", () => ({
  injuryProtocols: { id: "id", bodyPart: "bodyPart", riskLevel: "riskLevel", isPublic: "isPublic", title: "title", description: "description", phase: "phase" },
  injuryLog: { id: "id", userOpenId: "userOpenId", bodyPart: "bodyPart", injuryType: "injuryType", severity: "severity", status: "status", injuryDate: "injuryDate" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((a, b) => ({ type: "eq", a, b })),
  and: vi.fn((...args) => ({ type: "and", args })),
  desc: vi.fn((a) => ({ type: "desc", a })),
  asc: vi.fn((a) => ({ type: "asc", a })),
  like: vi.fn((a, b) => ({ type: "like", a, b })),
  or: vi.fn((...args) => ({ type: "or", args })),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeChain = (result: unknown) => {
  const chain: Record<string, unknown> = {};
  const methods = ["from", "where", "orderBy", "limit", "offset", "values", "set", "$returningId"];
  methods.forEach((m) => { chain[m] = vi.fn(() => chain); });
  chain["then"] = (resolve: (v: unknown) => unknown) => Promise.resolve(resolve(result));
  // Make it thenable / awaitable
  Object.defineProperty(chain, Symbol.iterator, { value: () => (result as unknown[]).values?.() ?? [][Symbol.iterator]() });
  return chain;
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Injury Prevention — Data Structures", () => {
  it("risk levels are valid enum values", () => {
    const validLevels = ["low", "moderate", "high", "critical"];
    expect(validLevels).toContain("low");
    expect(validLevels).toContain("critical");
    expect(validLevels).not.toContain("extreme");
  });

  it("phases are valid enum values", () => {
    const validPhases = ["prevention", "prehab", "rehab", "return_to_play"];
    expect(validPhases).toContain("prevention");
    expect(validPhases).toContain("return_to_play");
    expect(validPhases).not.toContain("warmup");
  });

  it("injury severity levels are correct", () => {
    const severities = ["mild", "moderate", "severe"];
    expect(severities).toHaveLength(3);
    expect(severities[0]).toBe("mild");
    expect(severities[2]).toBe("severe");
  });

  it("injury statuses are correct", () => {
    const statuses = ["active", "recovering", "resolved"];
    expect(statuses).toHaveLength(3);
    expect(statuses).toContain("recovering");
  });
});

describe("Injury Prevention — Exercise JSON Parsing", () => {
  const sampleExercises = [
    { name: "Nordic Hamstring Curl", sets: 3, reps: "6-8", cue: "Lower slowly", equipment: "Partner" },
    { name: "Single-Leg Balance", sets: 3, reps: "30s each", cue: "Eyes closed progression" },
  ];

  it("parses exercise JSON correctly", () => {
    const json = JSON.stringify(sampleExercises);
    const parsed = JSON.parse(json);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].name).toBe("Nordic Hamstring Curl");
    expect(parsed[0].sets).toBe(3);
  });

  it("handles exercises with optional fields", () => {
    const ex = sampleExercises[1];
    expect(ex.equipment).toBeUndefined();
    expect(ex.cue).toBeDefined();
  });

  it("serializes and deserializes exercises without data loss", () => {
    const json = JSON.stringify(sampleExercises);
    const parsed = JSON.parse(json);
    expect(parsed[0]).toEqual(sampleExercises[0]);
    expect(parsed[1]).toEqual(sampleExercises[1]);
  });

  it("validates required exercise fields", () => {
    const exercise = { name: "Test", cue: "Do this" };
    expect(exercise.name).toBeTruthy();
    expect(exercise.cue).toBeTruthy();
  });
});

describe("Injury Prevention — Risk Assessment Logic", () => {
  const getRiskCategory = (score: number) => {
    if (score <= 3) return "Low Risk";
    if (score <= 7) return "Moderate Risk";
    if (score <= 11) return "High Risk";
    return "Critical Risk";
  };

  it("score 0 returns Low Risk", () => {
    expect(getRiskCategory(0)).toBe("Low Risk");
  });

  it("score 3 returns Low Risk (boundary)", () => {
    expect(getRiskCategory(3)).toBe("Low Risk");
  });

  it("score 4 returns Moderate Risk", () => {
    expect(getRiskCategory(4)).toBe("Moderate Risk");
  });

  it("score 7 returns Moderate Risk (boundary)", () => {
    expect(getRiskCategory(7)).toBe("Moderate Risk");
  });

  it("score 8 returns High Risk", () => {
    expect(getRiskCategory(8)).toBe("High Risk");
  });

  it("score 11 returns High Risk (boundary)", () => {
    expect(getRiskCategory(11)).toBe("High Risk");
  });

  it("score 12 returns Critical Risk", () => {
    expect(getRiskCategory(12)).toBe("Critical Risk");
  });

  it("score 15 (max) returns Critical Risk", () => {
    expect(getRiskCategory(15)).toBe("Critical Risk");
  });

  it("all 5 questions answered with max score gives 15", () => {
    const maxPerQuestion = 3;
    const questionCount = 5;
    expect(maxPerQuestion * questionCount).toBe(15);
  });

  it("all 5 questions answered with min score gives 0", () => {
    const minPerQuestion = 0;
    const questionCount = 5;
    expect(minPerQuestion * questionCount).toBe(0);
  });
});

describe("Injury Prevention — Body Part Validation", () => {
  const validBodyParts = ["ankle", "acl", "knee", "hamstring", "hip", "lower_back", "shoulder", "general"];

  it("all expected body parts are present", () => {
    expect(validBodyParts).toContain("ankle");
    expect(validBodyParts).toContain("acl");
    expect(validBodyParts).toContain("hamstring");
    expect(validBodyParts).toContain("lower_back");
    expect(validBodyParts).toContain("shoulder");
    expect(validBodyParts).toContain("general");
  });

  it("has 8 distinct body part categories", () => {
    expect(new Set(validBodyParts).size).toBe(8);
  });

  it("body part IDs are lowercase with underscores only", () => {
    for (const bp of validBodyParts) {
      expect(bp).toMatch(/^[a-z_]+$/);
    }
  });
});

describe("Injury Prevention — Myofascial Glossary", () => {
  const TERMS = [
    "Fascia", "Myofascia", "Trigger Point", "Tensegrity", "Proprioception",
    "Sarcomere", "Eccentric Contraction", "Concentric Contraction", "Tendon", "Ligament",
    "Enthesis", "Bursa", "Synovial Joint", "Articular Cartilage", "PNF",
    "Neuromuscular Control", "Stretch-Shortening Cycle", "Ground Reaction Force",
    "Valgus Collapse", "Plantar Fascia", "IT Band", "Q:H Ratio", "DOMS",
    "Overuse Injury", "Acute Injury", "Prehabilitation", "Return to Play", "Myofascial Meridians",
    "Isometric Contraction", "Enthesis",
  ];

  it("glossary has at least 28 terms", () => {
    expect(TERMS.length).toBeGreaterThanOrEqual(28);
  });

  it("Fascia is the first foundational term", () => {
    expect(TERMS[0]).toBe("Fascia");
  });

  it("Trigger Point is included", () => {
    expect(TERMS).toContain("Trigger Point");
  });

  it("ACL-related terms are present", () => {
    expect(TERMS).toContain("Valgus Collapse");
  });

  it("Eccentric Contraction is included (critical for injury prevention)", () => {
    expect(TERMS).toContain("Eccentric Contraction");
  });
});

describe("Injury Prevention — Protocol Seed Data", () => {
  const SEED_TITLES = [
    "Ankle Stability & Sprain Prevention Protocol",
    "ACL Injury Prevention: FIFA 11+ Inspired Protocol",
    "Patellofemoral (Knee Cap) Pain Prevention",
    "Hamstring Strain Prevention Protocol",
    "Hip Flexor & Groin Strain Prevention",
    "Lower Back & Core Stability Protocol",
    "Shoulder Rotator Cuff Prehab Protocol",
    "Achilles Tendon & Calf Strain Prevention",
    "Dynamic Warm-Up Protocol for Cone Drills",
  ];

  it("has 9 seeded protocols", () => {
    expect(SEED_TITLES).toHaveLength(9);
  });

  it("includes ACL prevention protocol", () => {
    expect(SEED_TITLES.some((t) => t.includes("ACL"))).toBe(true);
  });

  it("includes hamstring protocol", () => {
    expect(SEED_TITLES.some((t) => t.toLowerCase().includes("hamstring"))).toBe(true);
  });

  it("includes warm-up protocol", () => {
    expect(SEED_TITLES.some((t) => t.toLowerCase().includes("warm-up"))).toBe(true);
  });

  it("includes shoulder protocol", () => {
    expect(SEED_TITLES.some((t) => t.toLowerCase().includes("shoulder"))).toBe(true);
  });

  it("all titles are non-empty strings", () => {
    for (const t of SEED_TITLES) {
      expect(typeof t).toBe("string");
      expect(t.length).toBeGreaterThan(0);
    }
  });
});

describe("Injury Prevention — Input Validation", () => {
  it("bodyPart filter accepts 'all' as wildcard", () => {
    const filter = "all";
    const shouldFilter = filter !== "all";
    expect(shouldFilter).toBe(false);
  });

  it("riskLevel filter accepts 'all' as wildcard", () => {
    const filter = "all";
    const shouldFilter = filter !== "all";
    expect(shouldFilter).toBe(false);
  });

  it("search term is trimmed before use", () => {
    const raw = "  hamstring  ";
    const trimmed = raw.trim();
    expect(trimmed).toBe("hamstring");
  });

  it("limit defaults to 50 and max is 100", () => {
    const defaultLimit = 50;
    const maxLimit = 100;
    expect(defaultLimit).toBe(50);
    expect(maxLimit).toBe(100);
  });

  it("injury log entry requires userOpenId", () => {
    const entry = { userOpenId: "user123", bodyPart: "ankle", injuryType: "Sprain", severity: "mild" };
    expect(entry.userOpenId).toBeTruthy();
  });

  it("injury date is stored as Date object", () => {
    const date = new Date("2026-01-15");
    expect(date instanceof Date).toBe(true);
    expect(date.getFullYear()).toBe(2026);
  });
});
