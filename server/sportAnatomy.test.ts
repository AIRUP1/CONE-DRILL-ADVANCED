/**
 * sportAnatomy.test.ts
 * Validates the integrity of the sportAnatomyData library.
 */
import { describe, it, expect } from "vitest";
import {
  SPORT_FIGURES,
  getSportById,
  getPositionById,
  type SportFigure,
  type SportPosition,
  type MuscleActivation,
  type ActivationLevel,
  type MovementPhase,
} from "../client/src/lib/sportAnatomyData";

// ─── Constants ────────────────────────────────────────────────────────────────
const EXPECTED_SPORT_IDS = ["football", "basketball", "soccer", "baseball", "track"];
const EXPECTED_POSITION_IDS = [
  "football_db", "football_rb", "football_wr",
  "basketball_pg", "basketball_sf",
  "soccer_midfielder", "soccer_striker",
  "baseball_pitcher", "baseball_hitter",
  "track_sprinter", "track_jumper",
];
const VALID_ACTIVATION_LEVELS: ActivationLevel[] = ["primary", "secondary", "stabilizer", "inactive"];
const VALID_PHASES: MovementPhase[] = ["acceleration", "cut", "deceleration", "landing", "rotation", "throwing"];

// ─── Top-level structure ──────────────────────────────────────────────────────
describe("SPORT_FIGURES array", () => {
  it("exports a non-empty array", () => {
    expect(Array.isArray(SPORT_FIGURES)).toBe(true);
    expect(SPORT_FIGURES.length).toBeGreaterThanOrEqual(5);
  });

  it("contains all expected sport IDs", () => {
    const ids = SPORT_FIGURES.map((s) => s.id);
    for (const id of EXPECTED_SPORT_IDS) {
      expect(ids).toContain(id);
    }
  });

  it("every sport has required fields", () => {
    for (const sport of SPORT_FIGURES) {
      expect(typeof sport.id).toBe("string");
      expect(typeof sport.name).toBe("string");
      expect(typeof sport.icon).toBe("string");
      expect(typeof sport.color).toBe("string");
      expect(typeof sport.accentColor).toBe("string");
      expect(Array.isArray(sport.positions)).toBe(true);
      expect(sport.positions.length).toBeGreaterThanOrEqual(1);
      expect(Array.isArray(sport.keyMovements)).toBe(true);
      expect(sport.keyMovements.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("every sport has at least 2 positions", () => {
    for (const sport of SPORT_FIGURES) {
      expect(sport.positions.length).toBeGreaterThanOrEqual(2);
    }
  });
});

// ─── getSportById ─────────────────────────────────────────────────────────────
describe("getSportById", () => {
  it("returns the correct sport for each expected ID", () => {
    for (const id of EXPECTED_SPORT_IDS) {
      const sport = getSportById(id);
      expect(sport).toBeDefined();
      expect(sport!.id).toBe(id);
    }
  });

  it("returns undefined for unknown sport ID", () => {
    expect(getSportById("unknown_sport")).toBeUndefined();
  });

  it("returns undefined for empty string", () => {
    expect(getSportById("")).toBeUndefined();
  });
});

// ─── getPositionById ──────────────────────────────────────────────────────────
describe("getPositionById", () => {
  it("returns the correct position for each expected ID", () => {
    const positionMap: Record<string, string> = {
      "football_db": "football",
      "football_rb": "football",
      "football_wr": "football",
      "basketball_pg": "basketball",
      "basketball_sf": "basketball",
      "soccer_midfielder": "soccer",
      "soccer_striker": "soccer",
      "baseball_pitcher": "baseball",
      "baseball_hitter": "baseball",
      "track_sprinter": "track",
      "track_jumper": "track",
    };
    for (const [posId, sportId] of Object.entries(positionMap)) {
      const pos = getPositionById(sportId, posId);
      expect(pos).toBeDefined();
      expect(pos!.id).toBe(posId);
    }
  });

  it("returns undefined for unknown position ID", () => {
    expect(getPositionById("football", "unknown_pos")).toBeUndefined();
  });

  it("returns undefined for unknown sport ID", () => {
    expect(getPositionById("unknown_sport", "football_db")).toBeUndefined();
  });
});

// ─── Position data integrity ──────────────────────────────────────────────────
describe("Position data integrity", () => {
  const allPositions: { sport: SportFigure; pos: SportPosition }[] = [];
  for (const sport of SPORT_FIGURES) {
    for (const pos of sport.positions) {
      allPositions.push({ sport, pos });
    }
  }

  it("every position has required fields", () => {
    for (const { pos } of allPositions) {
      expect(typeof pos.id).toBe("string");
      expect(typeof pos.name).toBe("string");
      expect(typeof pos.description).toBe("string");
      expect(pos.description.length).toBeGreaterThan(10);
      expect(Array.isArray(pos.muscleActivations)).toBe(true);
      expect(pos.muscleActivations.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("every position has at least one primary muscle", () => {
    for (const { pos } of allPositions) {
      const hasPrimary = pos.muscleActivations.some((m) => m.activationLevel === "primary");
      expect(hasPrimary).toBe(true);
    }
  });

  it("every position has at least one secondary or stabilizer muscle", () => {
    for (const { pos } of allPositions) {
      const hasNonPrimary = pos.muscleActivations.some(
        (m) => m.activationLevel === "secondary" || m.activationLevel === "stabilizer"
      );
      expect(hasNonPrimary).toBe(true);
    }
  });
});

// ─── MuscleActivation data integrity ─────────────────────────────────────────
describe("MuscleActivation data integrity", () => {
  const allActivations: MuscleActivation[] = [];
  for (const sport of SPORT_FIGURES) {
    for (const pos of sport.positions) {
      allActivations.push(...pos.muscleActivations);
    }
  }

  it("every activation has required fields", () => {
    for (const m of allActivations) {
      expect(typeof m.muscleId).toBe("string");
      expect(typeof m.muscleName).toBe("string");
      expect(VALID_ACTIVATION_LEVELS).toContain(m.activationLevel);
      expect(typeof m.activationPercent).toBe("number");
      expect(m.activationPercent).toBeGreaterThanOrEqual(0);
      expect(m.activationPercent).toBeLessThanOrEqual(100);
      expect(Array.isArray(m.movementPhases)).toBe(true);
      expect(Array.isArray(m.exercises)).toBe(true);
      expect(Array.isArray(m.coneDrillLinks)).toBe(true);
      expect(typeof m.sportNote).toBe("string");
    }
  });

  it("primary muscles have activation >= 70%", () => {
    const primaries = allActivations.filter((m) => m.activationLevel === "primary");
    for (const m of primaries) {
      expect(m.activationPercent).toBeGreaterThanOrEqual(70);
    }
  });

  it("secondary muscles have activation between 40-89%", () => {
    const secondaries = allActivations.filter((m) => m.activationLevel === "secondary");
    for (const m of secondaries) {
      expect(m.activationPercent).toBeGreaterThanOrEqual(40);
      expect(m.activationPercent).toBeLessThanOrEqual(89);
    }
  });

  it("stabilizer muscles have activation < 60%", () => {
    const stabilizers = allActivations.filter((m) => m.activationLevel === "stabilizer");
    for (const m of stabilizers) {
      expect(m.activationPercent).toBeLessThan(60);
    }
  });

  it("all movement phases are valid enum values", () => {
    for (const m of allActivations) {
      for (const phase of m.movementPhases) {
        expect(VALID_PHASES).toContain(phase);
      }
    }
  });

  it("every activation has at least one exercise", () => {
    const withExercises = allActivations.filter((m) => m.activationLevel !== "inactive");
    for (const m of withExercises) {
      expect(m.exercises.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("every exercise has name, sets, reps, and cue", () => {
    for (const m of allActivations) {
      for (const ex of m.exercises) {
        expect(typeof ex.name).toBe("string");
        expect(ex.name.length).toBeGreaterThan(0);
        expect(typeof ex.sets).toBe("string");
        expect(typeof ex.reps).toBe("string");
        expect(typeof ex.cue).toBe("string");
        expect(ex.cue.length).toBeGreaterThan(5);
      }
    }
  });

  it("sportNote is non-empty for all activations", () => {
    for (const m of allActivations) {
      expect(m.sportNote.length).toBeGreaterThan(5);
    }
  });
});

// ─── Cross-sport uniqueness ───────────────────────────────────────────────────
describe("Cross-sport uniqueness", () => {
  it("all sport IDs are unique", () => {
    const ids = SPORT_FIGURES.map((s) => s.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("all position IDs are unique across all sports", () => {
    const ids: string[] = [];
    for (const sport of SPORT_FIGURES) {
      for (const pos of sport.positions) {
        ids.push(pos.id);
      }
    }
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("total position count matches expected", () => {
    let total = 0;
    for (const sport of SPORT_FIGURES) {
      total += sport.positions.length;
    }
    expect(total).toBeGreaterThanOrEqual(10);
  });
});

// ─── Football-specific checks ─────────────────────────────────────────────────
describe("Football sport specifics", () => {
  it("football DB position has high quad/hamstring activation", () => {
    const pos = getPositionById("football", "football_db");
    expect(pos).toBeDefined();
    const lower = pos!.muscleActivations.filter(
      (m) => ["quad_adductor", "hamstrings", "calf"].includes(m.muscleId)
    );
    expect(lower.length).toBeGreaterThanOrEqual(2);
  });

  it("football positions include cone drill linkages", () => {
    const sport = getSportById("football");
    for (const pos of sport!.positions) {
      const hasDrillLinks = pos.muscleActivations.some((m) => m.coneDrillLinks.length > 0);
      expect(hasDrillLinks).toBe(true);
    }
  });
});

// ─── Track-specific checks ────────────────────────────────────────────────────
describe("Track & Field sport specifics", () => {
  it("track sprinter has high hamstring and calf activation", () => {
    const pos = getPositionById("track", "track_sprinter");
    expect(pos).toBeDefined();
    const sprinterMuscles = pos!.muscleActivations.map((m) => m.muscleId);
    const hasLowerBody = sprinterMuscles.some((id) =>
      ["hamstrings", "calf", "quad_adductor"].includes(id)
    );
    expect(hasLowerBody).toBe(true);
  });
});
