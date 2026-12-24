import { describe, expect, it } from "vitest";
import {
  COMBINE_DRILLS,
  REFERENCE_VIDEOS,
  kindForMovement,
  youtubeWatchUrl,
} from "../shared/referenceLibrary";

describe("referenceLibrary", () => {
  it("maps every Combine movementType to a pose-service kind", () => {
    for (const d of COMBINE_DRILLS) {
      expect(kindForMovement("combine", d.movementType)).toBe(d.kind);
    }
    expect(kindForMovement("combine", "Not A Drill")).toBeNull();
    expect(kindForMovement("sprint", "Max-Velocity Sprint (side-on)")).toBe("sprint");
    expect(kindForMovement("catching", "High Ball Catch")).toBeNull();
  });

  it("has unique drill and video ids", () => {
    const ids = [...COMBINE_DRILLS.map((d) => d.id), ...REFERENCE_VIDEOS.map((v) => v.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("never ships the placeholder video id and every id looks like a YouTube id", () => {
    for (const v of REFERENCE_VIDEOS) {
      expect(v.youtubeId).not.toBe("dQw4w9WgXcQ");
      expect(v.youtubeId).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }
  });

  it("covers both Bolt and Greene plus all five Combine measurements", () => {
    const athletes = REFERENCE_VIDEOS.map((v) => v.athlete);
    expect(athletes).toContain("Usain Bolt");
    expect(athletes).toContain("Maurice Greene");
    const kinds = new Set(COMBINE_DRILLS.filter((d) => d.official).map((d) => d.id));
    for (const id of ["forty", "shuttle", "three_cone", "vertical", "broad"]) expect(kinds.has(id)).toBe(true);
  });

  it("builds a timestamped watch url", () => {
    const bolt = REFERENCE_VIDEOS.find((v) => v.id === "bolt-berlin-2009")!;
    expect(youtubeWatchUrl(bolt)).toBe("https://www.youtube.com/watch?v=DiJKCQSkjOw&t=446s");
  });
});
