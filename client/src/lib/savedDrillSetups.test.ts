import { describe, expect, it } from "vitest";
import { parseSavedSetups, prependSavedSetup, type SavedDrillSetup } from "../hooks/useSavedDrillSetups";

const savedSetup: Omit<SavedDrillSetup, "id" | "createdAt"> = {
  label: "Pro agility shuttle",
  mode: "library",
  drillId: "pro-agility",
  customCones: [],
  landscape: "turf",
  activeEquipment: [],
  placedEquipment: [],
};

describe("saved drill setup persistence", () => {
  it("creates a newest-first setup with its identifier and timestamp", () => {
    const next = prependSavedSetup([], savedSetup, "setup-1", 1720000000000);

    expect(next).toEqual([{ ...savedSetup, id: "setup-1", createdAt: 1720000000000 }]);
  });

  it("keeps only the 25 most recent saved setups", () => {
    const existing = Array.from({ length: 25 }, (_, index) => ({
      ...savedSetup,
      id: `older-${index}`,
      createdAt: index,
    }));

    const next = prependSavedSetup(existing, { ...savedSetup, label: "New custom setup", mode: "custom", drillId: null }, "newest", 100);

    expect(next).toHaveLength(25);
    expect(next[0]).toMatchObject({ id: "newest", label: "New custom setup", mode: "custom" });
    expect(next.some((setup) => setup.id === "older-24")).toBe(false);
  });

  it("ignores malformed stored data rather than breaking the simulator", () => {
    expect(parseSavedSetups("not valid json")).toEqual([]);
    expect(parseSavedSetups(JSON.stringify({ unexpected: true }))).toEqual([]);
  });
});
