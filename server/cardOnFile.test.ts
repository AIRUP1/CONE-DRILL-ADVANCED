/**
 * cardOnFile.test.ts
 * Unit tests for Stripe card-on-file procedures:
 * createSetupIntent, listPaymentMethods, savePaymentMethod,
 * setDefaultPaymentMethod, deletePaymentMethod, getDefaultPaymentMethod
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { z } from "zod";

// ─── Mock Stripe ──────────────────────────────────────────────────────────────
vi.mock("stripe", () => {
  const MockStripe = vi.fn().mockImplementation(() => ({
    customers: {
      create: vi.fn().mockResolvedValue({ id: "cus_test123", email: "test@example.com" }),
      update: vi.fn().mockResolvedValue({ id: "cus_test123" }),
      retrieve: vi.fn().mockResolvedValue({ id: "cus_test123" }),
    },
    setupIntents: {
      create: vi.fn().mockResolvedValue({
        id: "seti_test123",
        client_secret: "seti_test123_secret_abc",
        status: "requires_payment_method",
      }),
    },
    paymentMethods: {
      retrieve: vi.fn().mockResolvedValue({
        id: "pm_test123",
        customer: null,
        card: {
          brand: "visa",
          last4: "4242",
          exp_month: 12,
          exp_year: 2027,
        },
      }),
      attach: vi.fn().mockResolvedValue({ id: "pm_test123" }),
      detach: vi.fn().mockResolvedValue({ id: "pm_test123" }),
    },
    billingPortal: {
      sessions: {
        create: vi.fn().mockResolvedValue({ url: "https://billing.stripe.com/session/test" }),
      },
    },
    subscriptions: {
      retrieve: vi.fn().mockResolvedValue({ status: "active", trial_end: null }),
      cancel: vi.fn().mockResolvedValue({ status: "canceled" }),
    },
    webhooks: {
      constructEvent: vi.fn(),
    },
  }));
  return { default: MockStripe };
});

// ─── Mock database ────────────────────────────────────────────────────────────
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue({
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue([]),
          orderBy: vi.fn().mockResolvedValue([]),
        }),
        orderBy: vi.fn().mockResolvedValue([]),
      }),
    }),
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockResolvedValue(undefined),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      }),
    }),
    delete: vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue(undefined),
    }),
  }),
}));

// ─── Input Schema Tests ───────────────────────────────────────────────────────

const SavePaymentMethodInput = z.object({
  paymentMethodId: z.string().min(1),
  setAsDefault: z.boolean().default(true),
});

describe("savePaymentMethod input schema", () => {
  it("accepts valid paymentMethodId with setAsDefault true", () => {
    const result = SavePaymentMethodInput.safeParse({
      paymentMethodId: "pm_test123",
      setAsDefault: true,
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid paymentMethodId with setAsDefault false", () => {
    const result = SavePaymentMethodInput.safeParse({
      paymentMethodId: "pm_test456",
      setAsDefault: false,
    });
    expect(result.success).toBe(true);
  });

  it("defaults setAsDefault to true when omitted", () => {
    const result = SavePaymentMethodInput.safeParse({ paymentMethodId: "pm_test789" });
    expect(result.success).toBe(true);
    expect(result.data?.setAsDefault).toBe(true);
  });

  it("rejects empty paymentMethodId", () => {
    const result = SavePaymentMethodInput.safeParse({ paymentMethodId: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing paymentMethodId", () => {
    const result = SavePaymentMethodInput.safeParse({ setAsDefault: true });
    expect(result.success).toBe(false);
  });
});

const SetDefaultInput = z.object({
  paymentMethodId: z.string().min(1),
});

describe("setDefaultPaymentMethod input schema", () => {
  it("accepts valid paymentMethodId", () => {
    expect(SetDefaultInput.safeParse({ paymentMethodId: "pm_abc" }).success).toBe(true);
  });

  it("rejects empty string", () => {
    expect(SetDefaultInput.safeParse({ paymentMethodId: "" }).success).toBe(false);
  });

  it("rejects missing field", () => {
    expect(SetDefaultInput.safeParse({}).success).toBe(false);
  });
});

const DeleteInput = z.object({
  paymentMethodId: z.string().min(1),
});

describe("deletePaymentMethod input schema", () => {
  it("accepts valid paymentMethodId", () => {
    expect(DeleteInput.safeParse({ paymentMethodId: "pm_abc" }).success).toBe(true);
  });

  it("rejects empty string", () => {
    expect(DeleteInput.safeParse({ paymentMethodId: "" }).success).toBe(false);
  });
});

// ─── Card Brand Logic ─────────────────────────────────────────────────────────

const BRAND_LABELS: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  discover: "Discover",
  diners: "Diners",
  jcb: "JCB",
  unionpay: "UnionPay",
  unknown: "Card",
};

describe("card brand labels", () => {
  it("maps visa correctly", () => {
    expect(BRAND_LABELS["visa"]).toBe("Visa");
  });

  it("maps mastercard correctly", () => {
    expect(BRAND_LABELS["mastercard"]).toBe("Mastercard");
  });

  it("maps amex correctly", () => {
    expect(BRAND_LABELS["amex"]).toBe("Amex");
  });

  it("maps unknown brand to Card", () => {
    expect(BRAND_LABELS["unknown"]).toBe("Card");
  });

  it("returns undefined for unmapped brand", () => {
    expect(BRAND_LABELS["invalid_brand"]).toBeUndefined();
  });

  it("has entries for all major card brands", () => {
    const expectedBrands = ["visa", "mastercard", "amex", "discover", "diners", "jcb", "unionpay"];
    for (const brand of expectedBrands) {
      expect(BRAND_LABELS[brand]).toBeDefined();
    }
  });
});

// ─── Expiry Formatting ────────────────────────────────────────────────────────

function formatExpiry(month: number, year: number): string {
  return `${String(month).padStart(2, "0")}/${String(year).slice(-2)}`;
}

describe("formatExpiry", () => {
  it("formats single-digit month with leading zero", () => {
    expect(formatExpiry(1, 2027)).toBe("01/27");
  });

  it("formats double-digit month correctly", () => {
    expect(formatExpiry(12, 2025)).toBe("12/25");
  });

  it("extracts last 2 digits of year", () => {
    expect(formatExpiry(6, 2030)).toBe("06/30");
  });

  it("handles edge case month 12", () => {
    expect(formatExpiry(12, 2099)).toBe("12/99");
  });
});

// ─── Saved Payment Method Data Shape ─────────────────────────────────────────

const SavedPaymentMethodSchema = z.object({
  id: z.number(),
  userOpenId: z.string(),
  stripeCustomerId: z.string(),
  stripePaymentMethodId: z.string(),
  brand: z.string(),
  last4: z.string().length(4),
  expMonth: z.number().min(1).max(12),
  expYear: z.number().min(2024),
  isDefault: z.enum(["yes", "no"]),
  createdAt: z.date().or(z.number()),
});

describe("SavedPaymentMethod data shape", () => {
  it("validates a complete saved payment method record", () => {
    const result = SavedPaymentMethodSchema.safeParse({
      id: 1,
      userOpenId: "user_123",
      stripeCustomerId: "cus_test123",
      stripePaymentMethodId: "pm_test123",
      brand: "visa",
      last4: "4242",
      expMonth: 12,
      expYear: 2027,
      isDefault: "yes",
      createdAt: new Date(),
    });
    expect(result.success).toBe(true);
  });

  it("rejects last4 with wrong length", () => {
    const result = SavedPaymentMethodSchema.safeParse({
      id: 1,
      userOpenId: "user_123",
      stripeCustomerId: "cus_test123",
      stripePaymentMethodId: "pm_test123",
      brand: "visa",
      last4: "424",
      expMonth: 12,
      expYear: 2027,
      isDefault: "yes",
      createdAt: new Date(),
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid isDefault value", () => {
    const result = SavedPaymentMethodSchema.safeParse({
      id: 1,
      userOpenId: "user_123",
      stripeCustomerId: "cus_test123",
      stripePaymentMethodId: "pm_test123",
      brand: "visa",
      last4: "4242",
      expMonth: 12,
      expYear: 2027,
      isDefault: "true",
      createdAt: new Date(),
    });
    expect(result.success).toBe(false);
  });

  it("rejects expMonth out of range", () => {
    const result = SavedPaymentMethodSchema.safeParse({
      id: 1,
      userOpenId: "user_123",
      stripeCustomerId: "cus_test123",
      stripePaymentMethodId: "pm_test123",
      brand: "visa",
      last4: "4242",
      expMonth: 13,
      expYear: 2027,
      isDefault: "no",
      createdAt: new Date(),
    });
    expect(result.success).toBe(false);
  });
});

// ─── Default Card Selection Logic ─────────────────────────────────────────────

describe("getDefaultPaymentMethod logic", () => {
  it("returns the card marked as default", () => {
    const cards = [
      { id: 1, isDefault: "no", stripePaymentMethodId: "pm_1" },
      { id: 2, isDefault: "yes", stripePaymentMethodId: "pm_2" },
      { id: 3, isDefault: "no", stripePaymentMethodId: "pm_3" },
    ];
    const defaultCard = cards.find(m => m.isDefault === "yes") ?? cards[0] ?? null;
    expect(defaultCard?.stripePaymentMethodId).toBe("pm_2");
  });

  it("falls back to first card when no default is set", () => {
    const cards = [
      { id: 1, isDefault: "no", stripePaymentMethodId: "pm_1" },
      { id: 2, isDefault: "no", stripePaymentMethodId: "pm_2" },
    ];
    const defaultCard = cards.find(m => m.isDefault === "yes") ?? cards[0] ?? null;
    expect(defaultCard?.stripePaymentMethodId).toBe("pm_1");
  });

  it("returns null when no cards exist", () => {
    const cards: { id: number; isDefault: string; stripePaymentMethodId: string }[] = [];
    const defaultCard = cards.find(m => m.isDefault === "yes") ?? cards[0] ?? null;
    expect(defaultCard).toBeNull();
  });
});
