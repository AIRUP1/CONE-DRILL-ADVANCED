import { describe, expect, it } from "vitest";
import { COMBINE_DRILLS, SPRINT_MOVEMENTS } from "../shared/referenceLibrary";
import { PRINCIPLES, getPrinciplesFor, movementKeyFor, formatPrinciplesForPrompt, SOURCE_NOTES } from "../shared/principlesLibrary";

describe("principlesLibrary", () => {
  it("has unique ids and non-empty required fields", () => {
    const ids = new Set(PRINCIPLES.map((p) => p.id));
    expect(ids.size).toBe(PRINCIPLES.length);
    for (const p of PRINCIPLES) {
      expect(p.idea.length).toBeGreaterThan(20);
      expect(p.apply.length).toBeGreaterThan(10);
      expect(p.movements.length).toBeGreaterThan(0);
    }
  });
  it("every combine drill, sprint movement and catching resolves to principles", () => {
    for (const d of COMBINE_DRILLS) {
      expect(movementKeyFor("combine", d.movementType)).toBe(d.id);
      expect(getPrinciplesFor("combine", d.movementType).length).toBeGreaterThan(0);
    }
    for (const m of SPRINT_MOVEMENTS) expect(getPrinciplesFor("sprint", m).length).toBeGreaterThan(0);
    expect(getPrinciplesFor("catching", "Anything").length).toBeGreaterThan(0);
  });
  it("unknown sport yields no principles and empty prompt block", () => {
    expect(getPrinciplesFor("zzz", "zzz")).toEqual([]);
    expect(formatPrinciplesForPrompt("zzz", "zzz")).toBe("");
  });
  it("energy-system rest ratios match NSCA Table 3.6 as transcribed", () => {
    const p = PRINCIPLES.find((x) => x.id === "interval-work-rest")!;
    expect(p.prescription).toContain("1:12–1:20");
    expect(p.prescription).toContain("1:3–1:5");
  });
  it("ExRx principles exist, cite an exrx.net page, and the speed profile keeps the sourced percentages", () => {
    const ex = PRINCIPLES.filter((p) => p.source.doc === "EXRX");
    expect(ex.length).toBeGreaterThanOrEqual(8);
    for (const p of ex) expect(p.source.ref).toContain("exrx.net");
    const prof = ex.find((p) => p.id === "exrx-speed-profile")!;
    for (const n of ["45 %", "84 %", "93 %", "97 %"]) expect(prof.idea).toContain(n);
  });
  it("elite-coach principles name an author and URL and are labelled secondary", () => {
    const c = PRINCIPLES.filter((p) => p.source.doc === "COACH");
    expect(c.length).toBeGreaterThanOrEqual(2);
    for (const p of c) expect(p.source.ref).toMatch(/\.com|PMC\d+/);
    expect(SOURCE_NOTES.COACH).toContain("secondary");
  });
  it("myth/fact principles cite a source and the research note admits thin Russian coverage", () => {
    const m = PRINCIPLES.filter((p) => p.id.startsWith("myth-") || p.id.startsWith("fact-"));
    expect(m.length).toBeGreaterThanOrEqual(8);
    for (const p of m) expect(p.source.ref.length).toBeGreaterThan(10);
    expect(SOURCE_NOTES.RESEARCH).toContain("thin");
    expect(PRINCIPLES.find((p) => p.id === "myth-sprint-everything-max")!.idea).toContain("2 min");
  });
  it("NSCA 3rd-ed principles carry sourced numbers", () => {
    const g = (id: string) => PRINCIPLES.find((x) => x.id === id)!;
    expect(g("nsca3-braking-progression").prescription).toContain("3 steps");
    expect(g("nsca3-plyo-design").idea).toContain("48–72 h");
    expect(g("nsca3-periodization-table").idea).toContain("≥93 %");
    expect(PRINCIPLES.filter((p) => p.source.doc === "NSCA3").length).toBeGreaterThanOrEqual(12);
  });
  it("Table 17.1 sprint-error principle is present", () => {
    const e = PRINCIPLES.find((x) => x.id === "nsca3-sprint-errors")!;
    expect(e.movements).toContain("forty");
    expect(e.idea).toContain("premature upright posture");
  });
  it("prompt block labels principles as non-evidence", () => {
    const t = formatPrinciplesForPrompt("combine", "Vertical Jump");
    expect(t).toContain("NOT evidence");
    expect(t).toContain("Stretch");
  });
});
