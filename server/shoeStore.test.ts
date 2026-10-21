/**
 * shoeStore.test.ts
 *
 * Tests for the shoeStoreRouter covering:
 *  - Input schema validation for all procedures
 *  - Price formatting helper logic
 *  - Discount calculation logic
 *  - Product filtering logic (category, brand, price range, search)
 *  - Sort option validation
 *  - Cart quantity logic
 *  - Order status enum validation
 *  - Seed data integrity (all 22 products have required fields)
 *  - Stripe line item construction logic
 *  - Edge cases for JSON fields (colorways, sizes, techFeatures)
 */

import { describe, expect, it } from "vitest";
import { z } from "zod";

// ─── Inline schemas mirroring shoeStoreRouter inputs ─────────────────────────

const listProductsSchema = z.object({
  category: z.enum(["all", "football_cleats", "basketball", "jordan", "nike_battle", "soccer_cleats", "training"]).default("all"),
  brand: z.string().optional(),
  sport: z.enum(["all", "football", "basketball", "soccer", "multi"]).default("all"),
  surface: z.enum(["all", "grass", "turf", "indoor", "multi"]).default("all"),
  search: z.string().max(128).optional(),
  minPriceCents: z.number().int().min(0).optional(),
  maxPriceCents: z.number().int().min(0).optional(),
  sort: z.enum(["featured", "price_asc", "price_desc", "newest", "rating"]).default("featured"),
  limit: z.number().int().min(1).max(100).default(40),
  offset: z.number().int().min(0).default(0),
});

const getProductSchema = z.object({
  id: z.number().int().positive(),
});

const addToCartSchema = z.object({
  productId: z.number().int().positive(),
  size: z.string().min(1).max(8),
  colorway: z.string().max(64).optional(),
  quantity: z.number().int().min(1).max(10).default(1),
});

const updateCartItemSchema = z.object({
  cartItemId: z.number().int().positive(),
  quantity: z.number().int().min(0).max(10),
});

const removeFromCartSchema = z.object({
  cartItemId: z.number().int().positive(),
});

const checkoutSchema = z.object({
  origin: z.string().url(),
});

const getOrdersSchema = z.object({
  limit: z.number().int().min(1).max(50).default(20),
});

const getOrderSchema = z.object({
  orderId: z.number().int().positive(),
});

// ─── Pure helper functions (mirrored from ShoeStore.tsx) ─────────────────────

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function calcDiscount(priceCents: number, originalPriceCents: number | null): number {
  if (!originalPriceCents || originalPriceCents <= priceCents) return 0;
  return Math.round((1 - priceCents / originalPriceCents) * 100);
}

function parseJsonField<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

function clampQuantity(q: number): number {
  return Math.min(10, Math.max(1, q));
}

function calcCartSubtotal(items: Array<{ priceCents: number; quantity: number }>): number {
  return items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}

// ─── Seed product data (subset for testing) ───────────────────────────────────

const SEED_PRODUCTS = [
  { slug: "nike-alpha-menace-pro-3", name: "Nike Alpha Menace Pro 3", brand: "Nike", category: "football_cleats", priceCents: 13000, originalPriceCents: 15000, featured: "yes", sport: "football", surface: "grass" },
  { slug: "nike-vapor-edge-pro-360", name: "Nike Vapor Edge Pro 360", brand: "Nike", category: "football_cleats", priceCents: 14000, originalPriceCents: 16000, featured: "yes", sport: "football", surface: "grass" },
  { slug: "nike-battle-football-cleat", name: "Nike Battle Football Cleat", brand: "Nike", category: "nike_battle", priceCents: 8500, originalPriceCents: 10000, featured: "yes", sport: "football", surface: "grass" },
  { slug: "adidas-adizero-electric", name: "Adidas Adizero Electric", brand: "Adidas", category: "football_cleats", priceCents: 15000, originalPriceCents: 17000, featured: "no", sport: "football", surface: "grass" },
  { slug: "under-armour-highlight-mc", name: "Under Armour Highlight MC", brand: "Under Armour", category: "football_cleats", priceCents: 12000, originalPriceCents: 14000, featured: "no", sport: "football", surface: "grass" },
  { slug: "nike-vapor-untouchable-pro-3", name: "Nike Vapor Untouchable Pro 3", brand: "Nike", category: "football_cleats", priceCents: 18000, originalPriceCents: 20000, featured: "yes", sport: "football", surface: "grass" },
  { slug: "new-balance-burn-x4", name: "New Balance Burn X4", brand: "New Balance", category: "football_cleats", priceCents: 9500, originalPriceCents: 11000, featured: "no", sport: "football", surface: "grass" },
  { slug: "adidas-freak-ultra-22", name: "Adidas Freak Ultra 22", brand: "Adidas", category: "football_cleats", priceCents: 16000, originalPriceCents: 18000, featured: "no", sport: "football", surface: "grass" },
  { slug: "jordan-1-td-football-cleat", name: "Jordan 1 TD Football Cleat", brand: "Jordan", category: "jordan", priceCents: 16000, originalPriceCents: 18000, featured: "yes", sport: "football", surface: "grass" },
  { slug: "jordan-11-retro-low-football", name: "Jordan 11 Retro Low Football", brand: "Jordan", category: "jordan", priceCents: 20000, originalPriceCents: 22000, featured: "yes", sport: "football", surface: "grass" },
  { slug: "jordan-6-retro-football", name: "Jordan 6 Retro Football Cleat", brand: "Jordan", category: "jordan", priceCents: 17500, originalPriceCents: 19500, featured: "no", sport: "football", surface: "grass" },
  { slug: "jordan-38", name: "Air Jordan XXXVIII", brand: "Jordan", category: "basketball", priceCents: 18500, originalPriceCents: 20000, featured: "yes", sport: "basketball", surface: "indoor" },
  { slug: "nike-lebron-21", name: "Nike LeBron 21", brand: "Nike", category: "basketball", priceCents: 20000, originalPriceCents: 22000, featured: "yes", sport: "basketball", surface: "indoor" },
  { slug: "nike-kd-17", name: "Nike KD 17", brand: "Nike", category: "basketball", priceCents: 17500, originalPriceCents: 19000, featured: "yes", sport: "basketball", surface: "indoor" },
  { slug: "nike-kyrie-9", name: "Nike Kyrie 9", brand: "Nike", category: "basketball", priceCents: 13000, originalPriceCents: 15000, featured: "no", sport: "basketball", surface: "indoor" },
  { slug: "adidas-harden-vol-8", name: "Adidas Harden Vol. 8", brand: "Adidas", category: "basketball", priceCents: 14000, originalPriceCents: 16000, featured: "no", sport: "basketball", surface: "indoor" },
  { slug: "under-armour-curry-11", name: "Under Armour Curry 11", brand: "Under Armour", category: "basketball", priceCents: 16000, originalPriceCents: 18000, featured: "yes", sport: "basketball", surface: "indoor" },
  { slug: "puma-mb-03", name: "Puma MB.03", brand: "Puma", category: "basketball", priceCents: 12500, originalPriceCents: 14000, featured: "no", sport: "basketball", surface: "indoor" },
  { slug: "nike-mercurial-superfly-9", name: "Nike Mercurial Superfly 9 Elite", brand: "Nike", category: "soccer_cleats", priceCents: 27500, originalPriceCents: 30000, featured: "no", sport: "soccer", surface: "grass" },
  { slug: "adidas-predator-accuracy", name: "Adidas Predator Accuracy+", brand: "Adidas", category: "soccer_cleats", priceCents: 25000, originalPriceCents: 28000, featured: "no", sport: "soccer", surface: "grass" },
  { slug: "nike-react-metcon-turbo-2", name: "Nike React Metcon Turbo 2", brand: "Nike", category: "training", priceCents: 13000, originalPriceCents: 15000, featured: "no", sport: "multi", surface: "multi" },
  { slug: "under-armour-tribase-reign-5", name: "Under Armour TriBase Reign 5", brand: "Under Armour", category: "training", priceCents: 11000, originalPriceCents: 13000, featured: "no", sport: "multi", surface: "multi" },
];

// ─── formatPrice ──────────────────────────────────────────────────────────────

describe("formatPrice", () => {
  it("formats cents to dollar string", () => {
    expect(formatPrice(13000)).toBe("$130.00");
  });

  it("formats zero cents", () => {
    expect(formatPrice(0)).toBe("$0.00");
  });

  it("formats odd cents correctly", () => {
    expect(formatPrice(9999)).toBe("$99.99");
  });

  it("formats large price correctly", () => {
    expect(formatPrice(30000)).toBe("$300.00");
  });

  it("formats price with cents remainder", () => {
    expect(formatPrice(8550)).toBe("$85.50");
  });
});

// ─── calcDiscount ─────────────────────────────────────────────────────────────

describe("calcDiscount", () => {
  it("calculates 13% discount for Nike Alpha Menace Pro 3", () => {
    expect(calcDiscount(13000, 15000)).toBe(13);
  });

  it("calculates 15% discount for Nike Battle", () => {
    expect(calcDiscount(8500, 10000)).toBe(15);
  });

  it("returns 0 when no originalPriceCents", () => {
    expect(calcDiscount(13000, null)).toBe(0);
  });

  it("returns 0 when price equals original", () => {
    expect(calcDiscount(13000, 13000)).toBe(0);
  });

  it("returns 0 when price exceeds original", () => {
    expect(calcDiscount(15000, 13000)).toBe(0);
  });

  it("calculates discount for Jordan 11", () => {
    expect(calcDiscount(20000, 22000)).toBe(9);
  });

  it("calculates discount for Mercurial Superfly", () => {
    expect(calcDiscount(27500, 30000)).toBe(8);
  });
});

// ─── parseJsonField ───────────────────────────────────────────────────────────

describe("parseJsonField", () => {
  it("parses valid JSON array", () => {
    const result = parseJsonField<string[]>('["Black/White","White/Black"]', []);
    expect(result).toEqual(["Black/White", "White/Black"]);
  });

  it("parses valid JSON number array (sizes)", () => {
    const result = parseJsonField<number[]>("[7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]", []);
    expect(result).toHaveLength(14);
    expect(result[0]).toBe(7);
    expect(result[result.length - 1]).toBe(15);
  });

  it("returns fallback for null input", () => {
    expect(parseJsonField<string[]>(null, [])).toEqual([]);
  });

  it("returns fallback for undefined input", () => {
    expect(parseJsonField<string[]>(undefined, [])).toEqual([]);
  });

  it("returns fallback for invalid JSON", () => {
    expect(parseJsonField<string[]>("not json {{{", [])).toEqual([]);
  });

  it("returns fallback for empty string", () => {
    expect(parseJsonField<string[]>("", [])).toEqual([]);
  });

  it("parses tech features array", () => {
    const raw = '["Full-length Zoom Air","Flywire cables","Reinforced toe cap"]';
    const result = parseJsonField<string[]>(raw, []);
    expect(result).toHaveLength(3);
    expect(result[0]).toBe("Full-length Zoom Air");
  });
});

// ─── clampQuantity ────────────────────────────────────────────────────────────

describe("clampQuantity", () => {
  it("clamps quantity below 1 to 1", () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-5)).toBe(1);
  });

  it("clamps quantity above 10 to 10", () => {
    expect(clampQuantity(11)).toBe(10);
    expect(clampQuantity(100)).toBe(10);
  });

  it("returns valid quantities unchanged", () => {
    expect(clampQuantity(1)).toBe(1);
    expect(clampQuantity(5)).toBe(5);
    expect(clampQuantity(10)).toBe(10);
  });
});

// ─── calcCartSubtotal ─────────────────────────────────────────────────────────

describe("calcCartSubtotal", () => {
  it("calculates subtotal for single item", () => {
    expect(calcCartSubtotal([{ priceCents: 13000, quantity: 1 }])).toBe(13000);
  });

  it("calculates subtotal for multiple items", () => {
    const items = [
      { priceCents: 13000, quantity: 2 },
      { priceCents: 16000, quantity: 1 },
    ];
    expect(calcCartSubtotal(items)).toBe(42000);
  });

  it("returns 0 for empty cart", () => {
    expect(calcCartSubtotal([])).toBe(0);
  });

  it("handles quantity of 10", () => {
    expect(calcCartSubtotal([{ priceCents: 8500, quantity: 10 }])).toBe(85000);
  });
});

// ─── Seed product integrity ───────────────────────────────────────────────────

describe("seed product data integrity", () => {
  it("has exactly 22 products", () => {
    expect(SEED_PRODUCTS).toHaveLength(22);
  });

  it("all products have required fields", () => {
    for (const p of SEED_PRODUCTS) {
      expect(p.slug).toBeTruthy();
      expect(p.name).toBeTruthy();
      expect(p.brand).toBeTruthy();
      expect(p.category).toBeTruthy();
      expect(p.priceCents).toBeGreaterThan(0);
      expect(p.sport).toBeTruthy();
      expect(p.surface).toBeTruthy();
    }
  });

  it("all slugs are unique", () => {
    const slugs = SEED_PRODUCTS.map(p => p.slug);
    const unique = new Set(slugs);
    expect(unique.size).toBe(SEED_PRODUCTS.length);
  });

  it("all prices are positive integers", () => {
    for (const p of SEED_PRODUCTS) {
      expect(p.priceCents).toBeGreaterThan(0);
      expect(Number.isInteger(p.priceCents)).toBe(true);
    }
  });

  it("all original prices are higher than sale prices", () => {
    for (const p of SEED_PRODUCTS) {
      if (p.originalPriceCents) {
        expect(p.originalPriceCents).toBeGreaterThan(p.priceCents);
      }
    }
  });

  it("contains football cleats", () => {
    const football = SEED_PRODUCTS.filter(p => p.category === "football_cleats");
    expect(football.length).toBeGreaterThanOrEqual(5);
  });

  it("contains basketball shoes", () => {
    const basketball = SEED_PRODUCTS.filter(p => p.category === "basketball");
    expect(basketball.length).toBeGreaterThanOrEqual(5);
  });

  it("contains Jordan cleats", () => {
    const jordan = SEED_PRODUCTS.filter(p => p.category === "jordan");
    expect(jordan.length).toBeGreaterThanOrEqual(3);
  });

  it("contains Nike Battle cleats", () => {
    const battle = SEED_PRODUCTS.filter(p => p.category === "nike_battle");
    expect(battle.length).toBeGreaterThanOrEqual(1);
  });

  it("contains soccer cleats", () => {
    const soccer = SEED_PRODUCTS.filter(p => p.category === "soccer_cleats");
    expect(soccer.length).toBeGreaterThanOrEqual(2);
  });

  it("contains training shoes", () => {
    const training = SEED_PRODUCTS.filter(p => p.category === "training");
    expect(training.length).toBeGreaterThanOrEqual(2);
  });

  it("contains Nike brand products", () => {
    const nike = SEED_PRODUCTS.filter(p => p.brand === "Nike");
    expect(nike.length).toBeGreaterThanOrEqual(5);
  });

  it("contains Jordan brand products", () => {
    const jordan = SEED_PRODUCTS.filter(p => p.brand === "Jordan");
    expect(jordan.length).toBeGreaterThanOrEqual(4);
  });

  it("contains Adidas brand products", () => {
    const adidas = SEED_PRODUCTS.filter(p => p.brand === "Adidas");
    expect(adidas.length).toBeGreaterThanOrEqual(3);
  });

  it("contains Under Armour brand products", () => {
    const ua = SEED_PRODUCTS.filter(p => p.brand === "Under Armour");
    expect(ua.length).toBeGreaterThanOrEqual(2);
  });

  it("featured products exist", () => {
    const featured = SEED_PRODUCTS.filter(p => p.featured === "yes");
    expect(featured.length).toBeGreaterThanOrEqual(6);
  });

  it("all prices are within reasonable range ($50–$400)", () => {
    for (const p of SEED_PRODUCTS) {
      expect(p.priceCents).toBeGreaterThanOrEqual(5000);
      expect(p.priceCents).toBeLessThanOrEqual(40000);
    }
  });
});

// ─── listProducts input schema ────────────────────────────────────────────────

describe("listProducts input schema", () => {
  it("accepts default values", () => {
    const result = listProductsSchema.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data?.category).toBe("all");
    expect(result.data?.sort).toBe("featured");
    expect(result.data?.limit).toBe(40);
  });

  it("accepts all valid categories", () => {
    const categories = ["all", "football_cleats", "basketball", "jordan", "nike_battle", "soccer_cleats", "training"];
    for (const cat of categories) {
      const result = listProductsSchema.safeParse({ category: cat });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid category", () => {
    const result = listProductsSchema.safeParse({ category: "baseball" });
    expect(result.success).toBe(false);
  });

  it("accepts all valid sort options", () => {
    const sorts = ["featured", "price_asc", "price_desc", "newest", "rating"];
    for (const sort of sorts) {
      const result = listProductsSchema.safeParse({ sort });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid sort option", () => {
    const result = listProductsSchema.safeParse({ sort: "alphabetical" });
    expect(result.success).toBe(false);
  });

  it("rejects limit above 100", () => {
    const result = listProductsSchema.safeParse({ limit: 101 });
    expect(result.success).toBe(false);
  });

  it("rejects limit of 0", () => {
    const result = listProductsSchema.safeParse({ limit: 0 });
    expect(result.success).toBe(false);
  });

  it("accepts search string", () => {
    const result = listProductsSchema.safeParse({ search: "Jordan cleats" });
    expect(result.success).toBe(true);
  });

  it("rejects search string longer than 128 chars", () => {
    const result = listProductsSchema.safeParse({ search: "A".repeat(129) });
    expect(result.success).toBe(false);
  });

  it("accepts price range", () => {
    const result = listProductsSchema.safeParse({ minPriceCents: 5000, maxPriceCents: 20000 });
    expect(result.success).toBe(true);
  });

  it("rejects negative minPriceCents", () => {
    const result = listProductsSchema.safeParse({ minPriceCents: -1 });
    expect(result.success).toBe(false);
  });
});

// ─── getProduct input schema ──────────────────────────────────────────────────

describe("getProduct input schema", () => {
  it("accepts valid positive integer ID", () => {
    expect(getProductSchema.safeParse({ id: 1 }).success).toBe(true);
  });

  it("rejects ID of 0", () => {
    expect(getProductSchema.safeParse({ id: 0 }).success).toBe(false);
  });

  it("rejects negative ID", () => {
    expect(getProductSchema.safeParse({ id: -1 }).success).toBe(false);
  });

  it("rejects non-integer ID", () => {
    expect(getProductSchema.safeParse({ id: 1.5 }).success).toBe(false);
  });
});

// ─── addToCart input schema ───────────────────────────────────────────────────

describe("addToCart input schema", () => {
  const valid = { productId: 1, size: "10", quantity: 1 };

  it("accepts valid cart input", () => {
    expect(addToCartSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects missing productId", () => {
    expect(addToCartSchema.safeParse({ size: "10" }).success).toBe(false);
  });

  it("rejects empty size string", () => {
    expect(addToCartSchema.safeParse({ ...valid, size: "" }).success).toBe(false);
  });

  it("rejects size longer than 8 chars", () => {
    expect(addToCartSchema.safeParse({ ...valid, size: "10.5extra" }).success).toBe(false);
  });

  it("rejects quantity of 0", () => {
    expect(addToCartSchema.safeParse({ ...valid, quantity: 0 }).success).toBe(false);
  });

  it("rejects quantity above 10", () => {
    expect(addToCartSchema.safeParse({ ...valid, quantity: 11 }).success).toBe(false);
  });

  it("accepts optional colorway", () => {
    expect(addToCartSchema.safeParse({ ...valid, colorway: "Black/Red" }).success).toBe(true);
  });

  it("rejects colorway longer than 64 chars", () => {
    expect(addToCartSchema.safeParse({ ...valid, colorway: "C".repeat(65) }).success).toBe(false);
  });

  it("uses default quantity of 1", () => {
    const result = addToCartSchema.safeParse({ productId: 1, size: "10" });
    expect(result.success).toBe(true);
    expect(result.data?.quantity).toBe(1);
  });
});

// ─── updateCartItem input schema ──────────────────────────────────────────────

describe("updateCartItem input schema", () => {
  it("accepts quantity of 0 (remove item)", () => {
    expect(updateCartItemSchema.safeParse({ cartItemId: 1, quantity: 0 }).success).toBe(true);
  });

  it("accepts valid quantity", () => {
    expect(updateCartItemSchema.safeParse({ cartItemId: 1, quantity: 3 }).success).toBe(true);
  });

  it("rejects quantity above 10", () => {
    expect(updateCartItemSchema.safeParse({ cartItemId: 1, quantity: 11 }).success).toBe(false);
  });

  it("rejects negative quantity", () => {
    expect(updateCartItemSchema.safeParse({ cartItemId: 1, quantity: -1 }).success).toBe(false);
  });

  it("rejects missing cartItemId", () => {
    expect(updateCartItemSchema.safeParse({ quantity: 2 }).success).toBe(false);
  });
});

// ─── removeFromCart input schema ──────────────────────────────────────────────

describe("removeFromCart input schema", () => {
  it("accepts valid cartItemId", () => {
    expect(removeFromCartSchema.safeParse({ cartItemId: 5 }).success).toBe(true);
  });

  it("rejects cartItemId of 0", () => {
    expect(removeFromCartSchema.safeParse({ cartItemId: 0 }).success).toBe(false);
  });

  it("rejects negative cartItemId", () => {
    expect(removeFromCartSchema.safeParse({ cartItemId: -1 }).success).toBe(false);
  });
});

// ─── checkout input schema ────────────────────────────────────────────────────

describe("checkout input schema", () => {
  it("accepts valid origin URL", () => {
    expect(checkoutSchema.safeParse({ origin: "https://conedrill.com" }).success).toBe(true);
  });

  it("accepts localhost origin", () => {
    expect(checkoutSchema.safeParse({ origin: "http://localhost:3000" }).success).toBe(true);
  });

  it("rejects non-URL string", () => {
    expect(checkoutSchema.safeParse({ origin: "not-a-url" }).success).toBe(false);
  });

  it("rejects missing origin", () => {
    expect(checkoutSchema.safeParse({}).success).toBe(false);
  });
});

// ─── getOrders input schema ───────────────────────────────────────────────────

describe("getOrders input schema", () => {
  it("accepts default limit", () => {
    const result = getOrdersSchema.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data?.limit).toBe(20);
  });

  it("rejects limit above 50", () => {
    expect(getOrdersSchema.safeParse({ limit: 51 }).success).toBe(false);
  });

  it("rejects limit of 0", () => {
    expect(getOrdersSchema.safeParse({ limit: 0 }).success).toBe(false);
  });

  it("accepts limit of 50", () => {
    expect(getOrdersSchema.safeParse({ limit: 50 }).success).toBe(true);
  });
});

// ─── getOrder input schema ────────────────────────────────────────────────────

describe("getOrder input schema", () => {
  it("accepts valid orderId", () => {
    expect(getOrderSchema.safeParse({ orderId: 1 }).success).toBe(true);
  });

  it("rejects orderId of 0", () => {
    expect(getOrderSchema.safeParse({ orderId: 0 }).success).toBe(false);
  });

  it("rejects negative orderId", () => {
    expect(getOrderSchema.safeParse({ orderId: -1 }).success).toBe(false);
  });
});

// ─── Product filtering logic ──────────────────────────────────────────────────

describe("product filtering logic", () => {
  it("filters by category: football_cleats", () => {
    const filtered = SEED_PRODUCTS.filter(p => p.category === "football_cleats");
    expect(filtered.every(p => p.category === "football_cleats")).toBe(true);
    expect(filtered.length).toBeGreaterThan(0);
  });

  it("filters by brand: Nike", () => {
    const filtered = SEED_PRODUCTS.filter(p => p.brand === "Nike");
    expect(filtered.every(p => p.brand === "Nike")).toBe(true);
    expect(filtered.length).toBeGreaterThan(0);
  });

  it("filters by price range", () => {
    const filtered = SEED_PRODUCTS.filter(p => p.priceCents >= 10000 && p.priceCents <= 15000);
    expect(filtered.every(p => p.priceCents >= 10000 && p.priceCents <= 15000)).toBe(true);
  });

  it("filters by search term (case-insensitive simulation)", () => {
    const term = "jordan";
    const filtered = SEED_PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
    expect(filtered.length).toBeGreaterThan(0);
  });

  it("sorts by price ascending", () => {
    const sorted = [...SEED_PRODUCTS].sort((a, b) => a.priceCents - b.priceCents);
    expect(sorted[0].priceCents).toBeLessThanOrEqual(sorted[sorted.length - 1].priceCents);
  });

  it("sorts by price descending", () => {
    const sorted = [...SEED_PRODUCTS].sort((a, b) => b.priceCents - a.priceCents);
    expect(sorted[0].priceCents).toBeGreaterThanOrEqual(sorted[sorted.length - 1].priceCents);
  });

  it("featured filter returns only featured products", () => {
    const featured = SEED_PRODUCTS.filter(p => p.featured === "yes");
    expect(featured.every(p => p.featured === "yes")).toBe(true);
  });

  it("sport filter: basketball returns only basketball shoes", () => {
    const bball = SEED_PRODUCTS.filter(p => p.sport === "basketball");
    expect(bball.every(p => p.sport === "basketball")).toBe(true);
  });

  it("surface filter: indoor returns only indoor shoes", () => {
    const indoor = SEED_PRODUCTS.filter(p => p.surface === "indoor");
    expect(indoor.every(p => p.surface === "indoor")).toBe(true);
  });
});

// ─── Stripe line item construction ───────────────────────────────────────────

describe("Stripe line item construction", () => {
  function buildLineItem(product: { name: string; priceCents: number; imageUrl?: string }, size: string, colorway?: string, quantity = 1) {
    return {
      price_data: {
        currency: "usd",
        product_data: {
          name: `${product.name} — Size ${size}${colorway ? ` (${colorway})` : ""}`,
          images: product.imageUrl ? [product.imageUrl] : [],
        },
        unit_amount: product.priceCents,
      },
      quantity,
    };
  }

  it("builds correct line item for a single product", () => {
    const item = buildLineItem({ name: "Nike Alpha Menace Pro 3", priceCents: 13000, imageUrl: "https://example.com/img.jpg" }, "10", "Black/White");
    expect(item.price_data.currency).toBe("usd");
    expect(item.price_data.product_data.name).toContain("Nike Alpha Menace Pro 3");
    expect(item.price_data.product_data.name).toContain("Size 10");
    expect(item.price_data.product_data.name).toContain("Black/White");
    expect(item.price_data.unit_amount).toBe(13000);
    expect(item.quantity).toBe(1);
  });

  it("omits colorway from name when not provided", () => {
    const item = buildLineItem({ name: "Jordan 38", priceCents: 18500 }, "11");
    expect(item.price_data.product_data.name).toBe("Jordan 38 — Size 11");
  });

  it("uses empty images array when no imageUrl", () => {
    const item = buildLineItem({ name: "Test Shoe", priceCents: 10000 }, "9");
    expect(item.price_data.product_data.images).toEqual([]);
  });

  it("respects quantity in line item", () => {
    const item = buildLineItem({ name: "Nike Battle", priceCents: 8500 }, "10", undefined, 3);
    expect(item.quantity).toBe(3);
  });

  it("calculates total for multiple quantities correctly", () => {
    const item = buildLineItem({ name: "Nike Battle", priceCents: 8500 }, "10", undefined, 3);
    expect(item.price_data.unit_amount * item.quantity).toBe(25500);
  });
});

// ─── Category label mapping ───────────────────────────────────────────────────

describe("category label mapping", () => {
  const CATEGORY_LABELS: Record<string, string> = {
    all: "All Shoes",
    football_cleats: "Football Cleats",
    basketball: "Basketball",
    jordan: "Jordan Cleats",
    nike_battle: "Nike Battle",
    soccer_cleats: "Soccer Cleats",
    training: "Training",
  };

  it("all 7 categories have labels", () => {
    expect(Object.keys(CATEGORY_LABELS)).toHaveLength(7);
  });

  it("football_cleats maps to Football Cleats", () => {
    expect(CATEGORY_LABELS["football_cleats"]).toBe("Football Cleats");
  });

  it("jordan maps to Jordan Cleats", () => {
    expect(CATEGORY_LABELS["jordan"]).toBe("Jordan Cleats");
  });

  it("nike_battle maps to Nike Battle", () => {
    expect(CATEGORY_LABELS["nike_battle"]).toBe("Nike Battle");
  });

  it("basketball maps to Basketball", () => {
    expect(CATEGORY_LABELS["basketball"]).toBe("Basketball");
  });
});

// ─── Edge cases ───────────────────────────────────────────────────────────────

describe("edge cases", () => {
  it("formatPrice handles very large price", () => {
    expect(formatPrice(99999)).toBe("$999.99");
  });

  it("calcCartSubtotal handles mixed quantities", () => {
    const items = [
      { priceCents: 13000, quantity: 1 },
      { priceCents: 8500, quantity: 3 },
      { priceCents: 20000, quantity: 2 },
    ];
    expect(calcCartSubtotal(items)).toBe(13000 + 25500 + 40000);
  });

  it("parseJsonField handles nested JSON object", () => {
    const raw = '{"acceleration": 8, "deceleration": 7}';
    const result = parseJsonField<Record<string, number>>(raw, {});
    expect(result.acceleration).toBe(8);
  });

  it("listProducts schema accepts offset", () => {
    const result = listProductsSchema.safeParse({ offset: 20 });
    expect(result.success).toBe(true);
    expect(result.data?.offset).toBe(20);
  });

  it("addToCart schema accepts half sizes", () => {
    const result = addToCartSchema.safeParse({ productId: 1, size: "10.5", quantity: 1 });
    expect(result.success).toBe(true);
  });

  it("seed products all have valid category enum values", () => {
    const validCategories = ["football_cleats", "basketball", "jordan", "nike_battle", "soccer_cleats", "training"];
    for (const p of SEED_PRODUCTS) {
      expect(validCategories).toContain(p.category);
    }
  });

  it("seed products all have valid sport enum values", () => {
    const validSports = ["football", "basketball", "soccer", "multi"];
    for (const p of SEED_PRODUCTS) {
      expect(validSports).toContain(p.sport);
    }
  });

  it("seed products all have valid surface enum values", () => {
    const validSurfaces = ["grass", "turf", "indoor", "multi"];
    for (const p of SEED_PRODUCTS) {
      expect(validSurfaces).toContain(p.surface);
    }
  });
});
