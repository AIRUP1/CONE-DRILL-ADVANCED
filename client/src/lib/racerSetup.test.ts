import { describe, expect, it } from "vitest";
import { MAX_PHOTO_FILE_BYTES, squareCrop, validatePhotoFile } from "./runnerPhoto";
import { DEFAULT_RACERS, MAX_PHOTO_CHARS, initials, sanitizeRacer, sanitizeRacers } from "./raceSetup";

describe("squareCrop", () => {
  it("centers a landscape photo", () => {
    expect(squareCrop(400, 300)).toEqual({ sx: 50, sy: 0, side: 300 });
  });
  it("centers a portrait photo", () => {
    expect(squareCrop(300, 500)).toEqual({ sx: 0, sy: 100, side: 300 });
  });
  it("never returns a zero side", () => {
    expect(squareCrop(0, 0).side).toBe(1);
  });
});

describe("validatePhotoFile", () => {
  it("accepts images", () => expect(validatePhotoFile({ type: "image/jpeg", size: 1000 })).toBeNull());
  it("rejects non-images", () => expect(validatePhotoFile({ type: "application/pdf", size: 1000 })).toMatch(/image/i));
  it("rejects huge files", () => expect(validatePhotoFile({ type: "image/png", size: MAX_PHOTO_FILE_BYTES + 1 })).toMatch(/12 MB/));
});

describe("sanitizeRacer", () => {
  const base = DEFAULT_RACERS[0];
  it("keeps good values", () => {
    const r = sanitizeRacer({ name: "Marcus Hall", jersey: "88", color: "#ff0000", pace: 1.1, dashTimeS: 4.4 }, base);
    expect(r).toMatchObject({ id: "A", name: "MARCUS HALL", jersey: "88", color: "#ff0000", pace: 1.1, dashTimeS: 4.4, photo: null });
  });
  it("repairs junk", () => {
    const r = sanitizeRacer({ name: "", jersey: "!!", color: "red", pace: 99, dashTimeS: -4 } as never, base);
    expect(r.name).toBe(base.name);
    expect(r.jersey).toBe(base.jersey);
    expect(r.color).toBe(base.color);
    expect(r.pace).toBe(1.4);
    expect(r.dashTimeS).toBe(3.8);
  });
  it("only keeps small JPEG data URLs as photos", () => {
    expect(sanitizeRacer({ photo: "data:image/jpeg;base64,AAAA" }, base).photo).not.toBeNull();
    expect(sanitizeRacer({ photo: "https://evil.example/x.jpg" }, base).photo).toBeNull();
    expect(sanitizeRacer({ photo: "data:image/svg+xml;base64,AAAA" }, base).photo).toBeNull();
    expect(sanitizeRacer({ photo: "data:image/jpeg;base64," + "A".repeat(MAX_PHOTO_CHARS) }, base).photo).toBeNull();
  });
  it("always returns two racers with fixed ids", () => {
    const [a, b] = sanitizeRacers("nonsense");
    expect([a.id, b.id]).toEqual(["A", "B"]);
  });
});

describe("initials", () => {
  it("handles one word, two words and blanks", () => {
    expect(initials("marcus")).toBe("MA");
    expect(initials("Marcus Hall")).toBe("MH");
    expect(initials("   ")).toBe("?");
  });
});
