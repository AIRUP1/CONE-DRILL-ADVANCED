/**
 * anatomy.test.ts
 * Validates the real client/src/lib/muscleData.ts exports:
 * - MUSCLE_GROUPS count, required fields, unique IDs
 * - SPORTS and CONE_DRILLS arrays
 * - Helper functions: getMuscleById, getMusclesByRegion, getMusclesBySide,
 *   getMusclesForDrill, getMusclesForSport, getRiskColor, getPhaseLabel
 *
 * Uses vitest with vite-node so client-side TypeScript modules can be imported.
 */

import { describe, it, expect } from "vitest";

// Import the real muscleData library
import {
  MUSCLE_GROUPS,
  SPORTS,
  CONE_DRILLS,
  getMuscleById,
  getMusclesByRegion,
  getMusclesBySide,
  getMusclesForDrill,
  getMusclesForSport,
  getRiskColor,
  getPhaseLabel,
  type MuscleGroup,
  type RiskLevel,
  type MovementPhase,
} from "../client/src/lib/muscleData";

// ─── MUSCLE_GROUPS array ──────────────────────────────────────────────────────

describe("MUSCLE_GROUPS array", () => {
  it("contains at least 16 muscle groups", () => {
    expect(MUSCLE_GROUPS.length).toBeGreaterThanOrEqual(16);
  });

  it("all IDs are unique", () => {
    const ids = MUSCLE_GROUPS.map((m) => m.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("all groups have required string fields", () => {
    for (const m of MUSCLE_GROUPS) {
      expect(typeof m.id, `${m.id}.id`).toBe("string");
      expect(m.id.length, `${m.id}.id length`).toBeGreaterThan(0);
      expect(typeof m.name, `${m.id}.name`).toBe("string");
      expect(m.name.length, `${m.id}.name length`).toBeGreaterThan(0);
      expect(typeof m.shortName, `${m.id}.shortName`).toBe("string");
      expect(m.shortName.length, `${m.id}.shortName length`).toBeGreaterThan(0);
      expect(typeof m.myofascialNotes, `${m.id}.myofascialNotes`).toBe("string");
      expect(m.myofascialNotes.length, `${m.id}.myofascialNotes length`).toBeGreaterThan(0);
    }
  });

  it("all groups have valid region", () => {
    const validRegions = ["upper", "core", "lower", "full"];
    for (const m of MUSCLE_GROUPS) {
      expect(validRegions, `${m.id}.region`).toContain(m.region);
    }
  });

  it("all groups have valid side", () => {
    const validSides = ["front", "back", "both"];
    for (const m of MUSCLE_GROUPS) {
      expect(validSides, `${m.id}.side`).toContain(m.side);
    }
  });

  it("all groups have valid riskLevel", () => {
    const validRisks: RiskLevel[] = ["low", "medium", "high", "critical"];
    for (const m of MUSCLE_GROUPS) {
      expect(validRisks, `${m.id}.riskLevel`).toContain(m.riskLevel);
    }
  });

  it("all groups have valid hex colors", () => {
    for (const m of MUSCLE_GROUPS) {
      expect(m.color, `${m.id}.color`).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(m.glowColor, `${m.id}.glowColor`).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it("all groups have valid 3D position (x/y/z numbers)", () => {
    for (const m of MUSCLE_GROUPS) {
      expect(typeof m.position3D.x, `${m.id}.position3D.x`).toBe("number");
      expect(typeof m.position3D.y, `${m.id}.position3D.y`).toBe("number");
      expect(typeof m.position3D.z, `${m.id}.position3D.z`).toBe("number");
    }
  });

  it("all groups have valid label offset (x/y numbers)", () => {
    for (const m of MUSCLE_GROUPS) {
      expect(typeof m.labelOffset.x, `${m.id}.labelOffset.x`).toBe("number");
      expect(typeof m.labelOffset.y, `${m.id}.labelOffset.y`).toBe("number");
    }
  });

  it("all groups have at least 1 exercise with name and equipment", () => {
    for (const m of MUSCLE_GROUPS) {
      expect(m.exercises.length, `${m.id} exercises`).toBeGreaterThanOrEqual(1);
      for (const ex of m.exercises) {
        expect(typeof ex.name, `${m.id} exercise name`).toBe("string");
        expect(ex.name.length, `${m.id} exercise name length`).toBeGreaterThan(0);
        expect(typeof ex.equipment, `${m.id} exercise equipment`).toBe("string");
      }
    }
  });

  it("all groups have at least 1 sport movement with valid phases", () => {
    const validPhases: MovementPhase[] = ["acceleration", "cut", "deceleration", "plant", "push-off", "stabilization"];
    for (const m of MUSCLE_GROUPS) {
      expect(m.sportMovements.length, `${m.id} sportMovements`).toBeGreaterThanOrEqual(1);
      for (const sm of m.sportMovements) {
        expect(typeof sm.sport, `${m.id} sm.sport`).toBe("string");
        expect(typeof sm.movement, `${m.id} sm.movement`).toBe("string");
        for (const phase of sm.phase) {
          expect(validPhases, `${m.id} sm.phase`).toContain(phase);
        }
      }
    }
  });

  it("all groups have at least 1 cone drill linkage with valid activation level", () => {
    const validLevels = ["primary", "secondary", "stabilizer"];
    for (const m of MUSCLE_GROUPS) {
      expect(m.coneDrillLinkages.length, `${m.id} coneDrillLinkages`).toBeGreaterThanOrEqual(1);
      for (const dl of m.coneDrillLinkages) {
        expect(validLevels, `${m.id} dl.activationLevel`).toContain(dl.activationLevel);
        expect(typeof dl.coachingCue, `${m.id} dl.coachingCue`).toBe("string");
        expect(dl.coachingCue.length, `${m.id} dl.coachingCue length`).toBeGreaterThan(0);
      }
    }
  });

  it("all groups have at least 1 injury risk and 1 prevention tip", () => {
    for (const m of MUSCLE_GROUPS) {
      expect(m.injuryRisks.length, `${m.id} injuryRisks`).toBeGreaterThanOrEqual(1);
      expect(m.preventionTips.length, `${m.id} preventionTips`).toBeGreaterThanOrEqual(1);
    }
  });

  it("includes the 16 expected muscle groups from the diagram", () => {
    const expectedIds = [
      "traps", "neck", "mid_delt", "min_pec", "front_delt",
      "biceps", "major_pec", "abs", "oblique", "brachioradialis",
      "wrist_flexor", "quad_adductor", "abductors", "calf",
      "tibialis_anterior", "hamstrings",
    ];
    const actualIds = MUSCLE_GROUPS.map((m) => m.id);
    for (const id of expectedIds) {
      expect(actualIds, `Expected muscle group: ${id}`).toContain(id);
    }
  });
});

// ─── SPORTS array ─────────────────────────────────────────────────────────────

describe("SPORTS array", () => {
  it("contains All Sports as first entry", () => {
    expect(SPORTS[0]).toBe("All Sports");
  });

  it("contains at least 8 sports", () => {
    expect(SPORTS.length).toBeGreaterThanOrEqual(8);
  });

  it("contains key sports", () => {
    expect(SPORTS).toContain("Football");
    expect(SPORTS).toContain("Basketball");
    expect(SPORTS).toContain("Soccer");
  });

  it("all entries are non-empty strings", () => {
    for (const sport of SPORTS) {
      expect(typeof sport).toBe("string");
      expect(sport.length).toBeGreaterThan(0);
    }
  });

  it("all entries are unique", () => {
    const unique = new Set(SPORTS);
    expect(unique.size).toBe(SPORTS.length);
  });
});

// ─── CONE_DRILLS array ────────────────────────────────────────────────────────

describe("CONE_DRILLS array", () => {
  it("contains at least 5 drills", () => {
    expect(CONE_DRILLS.length).toBeGreaterThanOrEqual(5);
  });

  it("all entries are non-empty strings", () => {
    for (const drill of CONE_DRILLS) {
      expect(typeof drill).toBe("string");
      expect(drill.length).toBeGreaterThan(0);
    }
  });

  it("all entries are unique", () => {
    const unique = new Set(CONE_DRILLS);
    expect(unique.size).toBe(CONE_DRILLS.length);
  });
});

// ─── getMuscleById ────────────────────────────────────────────────────────────

describe("getMuscleById", () => {
  it("returns the correct muscle for a known ID", () => {
    const muscle = getMuscleById("traps");
    expect(muscle).toBeDefined();
    expect(muscle!.id).toBe("traps");
    expect(muscle!.shortName).toBe("TRAPS");
  });

  it("returns undefined for an unknown ID", () => {
    expect(getMuscleById("unknown-muscle-xyz")).toBeUndefined();
  });

  it("returns correct muscle for abs", () => {
    const muscle = getMuscleById("abs");
    expect(muscle).toBeDefined();
    expect(muscle!.region).toBe("core");
  });
});

// ─── getMusclesByRegion ───────────────────────────────────────────────────────

describe("getMusclesByRegion", () => {
  it("returns only upper body muscles", () => {
    const muscles = getMusclesByRegion("upper");
    expect(muscles.length).toBeGreaterThan(0);
    for (const m of muscles) {
      expect(m.region).toBe("upper");
    }
  });

  it("returns only core muscles", () => {
    const muscles = getMusclesByRegion("core");
    expect(muscles.length).toBeGreaterThan(0);
    for (const m of muscles) {
      expect(m.region).toBe("core");
    }
  });

  it("returns only lower body muscles", () => {
    const muscles = getMusclesByRegion("lower");
    expect(muscles.length).toBeGreaterThan(0);
    for (const m of muscles) {
      expect(m.region).toBe("lower");
    }
  });

  it("upper + core + lower + full covers all muscles", () => {
    const upper = getMusclesByRegion("upper");
    const core = getMusclesByRegion("core");
    const lower = getMusclesByRegion("lower");
    const full = getMusclesByRegion("full");
    const total = upper.length + core.length + lower.length + full.length;
    expect(total).toBe(MUSCLE_GROUPS.length);
  });
});

// ─── getMusclesBySide ─────────────────────────────────────────────────────────

describe("getMusclesBySide", () => {
  // Note: getMusclesBySide includes muscles with side==='both' in every query
  it("returns muscles for front view (side===front or side===both)", () => {
    const muscles = getMusclesBySide("front");
    expect(muscles.length).toBeGreaterThan(0);
    for (const m of muscles) {
      expect(["front", "both"]).toContain(m.side);
    }
  });

  it("returns muscles for back view (side===back or side===both)", () => {
    const muscles = getMusclesBySide("back");
    expect(muscles.length).toBeGreaterThan(0);
    for (const m of muscles) {
      expect(["back", "both"]).toContain(m.side);
    }
  });

  it("returns only both-side muscles when querying both", () => {
    const muscles = getMusclesBySide("both");
    for (const m of muscles) {
      expect(m.side).toBe("both");
    }
  });

  it("front + back results together cover all muscles", () => {
    const front = getMusclesBySide("front").map((m) => m.id);
    const back = getMusclesBySide("back").map((m) => m.id);
    const combined = new Set([...front, ...back]);
    // Every muscle should appear in at least one of front or back
    for (const m of MUSCLE_GROUPS) {
      expect(combined.has(m.id), `${m.id} should be in front or back view`).toBe(true);
    }
  });
});

// ─── getMusclesForDrill ───────────────────────────────────────────────────────

describe("getMusclesForDrill", () => {
  it("returns muscles linked to a known drill", () => {
    const drillName = CONE_DRILLS[0];
    const muscles = getMusclesForDrill(drillName);
    expect(muscles.length).toBeGreaterThan(0);
    for (const m of muscles) {
      const hasLinkage = m.coneDrillLinkages.some((d) => d.drillName === drillName);
      expect(hasLinkage, `${m.id} should have linkage to ${drillName}`).toBe(true);
    }
  });

  it("returns empty array for unknown drill", () => {
    const muscles = getMusclesForDrill("Non-Existent Drill XYZ");
    expect(muscles).toHaveLength(0);
  });
});

// ─── getMusclesForSport ───────────────────────────────────────────────────────

describe("getMusclesForSport", () => {
  it("returns muscles for Football", () => {
    const muscles = getMusclesForSport("Football");
    expect(muscles.length).toBeGreaterThan(0);
    for (const m of muscles) {
      const hasSport = m.sportMovements.some((s) => s.sport === "Football");
      expect(hasSport, `${m.id} should have Football movement`).toBe(true);
    }
  });

  it("returns muscles for Basketball", () => {
    const muscles = getMusclesForSport("Basketball");
    expect(muscles.length).toBeGreaterThan(0);
  });

  it("returns empty array for unknown sport", () => {
    const muscles = getMusclesForSport("Underwater Basket Weaving");
    expect(muscles).toHaveLength(0);
  });
});

// ─── getRiskColor ─────────────────────────────────────────────────────────────

describe("getRiskColor", () => {
  it("returns valid hex for all risk levels", () => {
    const risks: RiskLevel[] = ["low", "medium", "high", "critical"];
    for (const risk of risks) {
      const color = getRiskColor(risk);
      expect(color).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it("critical is red family", () => {
    expect(getRiskColor("critical")).toBe("#e74c3c");
  });

  it("low is green family", () => {
    expect(getRiskColor("low")).toBe("#27ae60");
  });

  it("high is orange family", () => {
    expect(getRiskColor("high")).toBe("#e67e22");
  });

  it("medium is yellow family", () => {
    expect(getRiskColor("medium")).toBe("#f39c12");
  });
});

// ─── getPhaseLabel ────────────────────────────────────────────────────────────

describe("getPhaseLabel", () => {
  it("returns non-empty label for all phases", () => {
    const phases: MovementPhase[] = ["acceleration", "cut", "deceleration", "plant", "push-off", "stabilization"];
    for (const phase of phases) {
      const label = getPhaseLabel(phase);
      expect(typeof label).toBe("string");
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it("cut phase mentions direction", () => {
    expect(getPhaseLabel("cut")).toContain("Direction");
  });

  it("plant phase mentions foot", () => {
    expect(getPhaseLabel("plant")).toContain("Foot");
  });

  it("acceleration label is Acceleration", () => {
    expect(getPhaseLabel("acceleration")).toBe("Acceleration");
  });
});
