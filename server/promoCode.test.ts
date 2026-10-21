import { describe, expect, it } from "vitest";
import { shouldApplyAccessPlan } from "./promoCodeRouter";

describe("Cone Drill access code entitlement rules", () => {
  it("grants access when no plan exists yet", () => {
    expect(shouldApplyAccessPlan(undefined, "pro")).toBe(true);
  });

  it("allows an access code to upgrade a lower tier", () => {
    expect(shouldApplyAccessPlan("free", "pro")).toBe(true);
    expect(shouldApplyAccessPlan("pro", "elite")).toBe(true);
  });

  it("preserves an existing higher paid tier when a lower code is redeemed", () => {
    expect(shouldApplyAccessPlan("elite", "pro")).toBe(false);
    expect(shouldApplyAccessPlan("pro", "free")).toBe(false);
  });

  it("allows a code that matches the current entitlement", () => {
    expect(shouldApplyAccessPlan("elite", "elite")).toBe(true);
  });
});
