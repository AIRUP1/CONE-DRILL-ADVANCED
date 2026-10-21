import { describe, it, expect } from "vitest";
import { getSimulatorDrillId, buildSimulatorUrl, canSimulate, DRILL_ID_MAP } from "./drillBridge";

describe("drillBridge", () => {
  describe("getSimulatorDrillId", () => {
    it("returns the correct simulator ID for a direct match", () => {
      expect(getSimulatorDrillId("pro-agility-5-10-5")).toBe("pro-agility-5-10-5");
      expect(getSimulatorDrillId("l-drill-3-cone")).toBe("l-drill-3-cone");
      expect(getSimulatorDrillId("t-drill")).toBe("t-drill");
    });

    it("returns a mapped simulator ID for position-specific drills", () => {
      const id = getSimulatorDrillId("wr-stem-route-drill");
      expect(id).not.toBeNull();
      expect(typeof id).toBe("string");
    });

    it("returns null for unknown drill IDs", () => {
      expect(getSimulatorDrillId("nonexistent-drill-xyz")).toBeNull();
    });
  });

  describe("buildSimulatorUrl", () => {
    it("returns a valid /simulator?drill= URL for known drills", () => {
      const url = buildSimulatorUrl("pro-agility-5-10-5");
      expect(url).toBe("/simulator?drill=pro-agility-5-10-5");
    });

    it("returns a URL for mapped drills", () => {
      const url = buildSimulatorUrl("box-drill");
      expect(url).not.toBeNull();
      expect(url).toMatch(/^\/simulator\?drill=/);
    });

    it("returns null for unknown drill IDs", () => {
      expect(buildSimulatorUrl("totally-fake-drill")).toBeNull();
    });
  });

  describe("canSimulate", () => {
    it("returns true for directly mapped drills", () => {
      expect(canSimulate("pro-agility-5-10-5")).toBe(true);
      expect(canSimulate("l-drill-3-cone")).toBe(true);
      expect(canSimulate("t-drill")).toBe(true);
      expect(canSimulate("x-drill")).toBe(true);
    });

    it("returns true for position-specific drills with a mapping", () => {
      expect(canSimulate("wr-stem-route-drill")).toBe(true);
      expect(canSimulate("db-backpedal-mechanics")).toBe(true);
      expect(canSimulate("qb-drop-mechanics-drill")).toBe(true);
    });

    it("returns false for unknown drill IDs", () => {
      expect(canSimulate("made-up-drill-id")).toBe(false);
      expect(canSimulate("")).toBe(false);
    });
  });

  describe("DRILL_ID_MAP completeness", () => {
    it("has entries for all major NFL Combine drills", () => {
      expect(DRILL_ID_MAP["pro-agility-5-10-5"]).toBeDefined();
      expect(DRILL_ID_MAP["l-drill-3-cone"]).toBeDefined();
      expect(DRILL_ID_MAP["t-drill"]).toBeDefined();
    });

    it("has entries for WR and DB position drills", () => {
      expect(DRILL_ID_MAP["wr-stem-route-drill"]).toBeDefined();
      expect(DRILL_ID_MAP["db-backpedal-mechanics"]).toBeDefined();
      expect(DRILL_ID_MAP["db-press-coverage-drill"]).toBeDefined();
    });

    it("has entries for plyometric drills", () => {
      expect(DRILL_ID_MAP["plyo-depth-jump"]).toBeDefined();
      expect(DRILL_ID_MAP["plyo-lateral-bound-series"]).toBeDefined();
    });
  });
});
