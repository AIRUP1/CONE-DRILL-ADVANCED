// ============================================================
// Stripe Products & Pricing Configuration
// Cone Drill Builder — Premium Subscription Tiers
// Pricing: Free | Coach Pro $29/mo | Elite $79/mo
// Annual:  Free | Coach Pro $19/mo ($228/yr) | Elite $59/mo ($708/yr)
// All paid plans include a 30-day free trial.
// ============================================================

export type PlanId = "free" | "pro" | "elite";

export interface PlanConfig {
  id: PlanId;
  name: string;
  tagline: string;
  description: string;
  priceMonthly: number;   // in cents
  priceAnnual: number;    // in cents (per year total)
  monthlyEquivalentAnnual: number; // per-month cost when billed annually (cents)
  stripePriceIdMonthly: string | null;
  stripePriceIdAnnual: string | null;
  features: string[];
  notIncluded: string[];
  trialDays: number;
  videoCredits: number; // -1 = unlimited
  limits: {
    drills: number | "unlimited";
    customDrills: number | "unlimited";
    videoUploads: number | "unlimited";
    videoAnalysis: number | "unlimited";
    equipment: boolean;
    progression: boolean;
    shareLinks: boolean;
    exportPdf: boolean;
    aiCoach: boolean;
    performanceHistory: boolean;
    shoeStore: boolean;
  };
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Start training today",
    description: "Core drills and field simulation — no credit card required",
    priceMonthly: 0,
    priceAnnual: 0,
    monthlyEquivalentAnnual: 0,
    stripePriceIdMonthly: null,
    stripePriceIdAnnual: null,
    trialDays: 0,
    videoCredits: 3,
    features: [
      "10 standard cone drills",
      "3 sport field landscapes",
      "Basic athlete simulation",
      "3 AI video analysis credits",
      "Day/Night field lighting",
      "Shoe store browsing",
      "Shareable drill links",
    ],
    notIncluded: [
      "Custom drill builder",
      "Equipment overlays",
      "Progression system",
      "AI Coach chat",
      "Performance timer history",
      "Unlimited video analysis",
    ],
    limits: {
      drills: 10,
      customDrills: 0,
      videoUploads: 3,
      videoAnalysis: 3,
      equipment: false,
      progression: false,
      shareLinks: true,
      exportPdf: false,
      aiCoach: false,
      performanceHistory: false,
      shoeStore: true,
    },
  },

  pro: {
    id: "pro",
    name: "Coach Pro",
    tagline: "Everything a serious coach needs",
    description: "Full drill library, AI coaching, equipment overlays, and progression plans",
    priceMonthly: 2900,   // $29/mo
    priceAnnual: 22800,   // $19/mo × 12 = $228/yr
    monthlyEquivalentAnnual: 1900, // $19/mo
    stripePriceIdMonthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID ?? null,
    stripePriceIdAnnual: process.env.STRIPE_PRO_ANNUAL_PRICE_ID ?? null,
    trialDays: 30,
    videoCredits: 50,
    features: [
      "All 20+ cone drills across 9 sports",
      "All 10 sport field landscapes",
      "Equipment overlays (Ladder, Hurdles, Sled, Prowler, Bands)",
      "Progression system (Beginner → Elite)",
      "Custom drill builder",
      "50 AI video analysis credits/month",
      "AI Coach — unlimited chat",
      "Performance timer with full history",
      "Unlimited video uploads",
      "Shareable drill links",
      "PDF drill card export",
      "Shoe store checkout",
    ],
    notIncluded: [
      "Team management",
      "Custom branding",
      "Priority support",
    ],
    limits: {
      drills: "unlimited",
      customDrills: "unlimited",
      videoUploads: "unlimited",
      videoAnalysis: 50,
      equipment: true,
      progression: true,
      shareLinks: true,
      exportPdf: true,
      aiCoach: true,
      performanceHistory: true,
      shoeStore: true,
    },
  },

  elite: {
    id: "elite",
    name: "Elite",
    tagline: "Built for coaches and teams",
    description: "Unlimited everything — team management, priority support, and early access",
    priceMonthly: 7900,   // $79/mo
    priceAnnual: 70800,   // $59/mo × 12 = $708/yr
    monthlyEquivalentAnnual: 5900, // $59/mo
    stripePriceIdMonthly: process.env.STRIPE_ELITE_MONTHLY_PRICE_ID ?? null,
    stripePriceIdAnnual: process.env.STRIPE_ELITE_ANNUAL_PRICE_ID ?? null,
    trialDays: 30,
    videoCredits: -1, // unlimited
    features: [
      "Everything in Coach Pro",
      "Unlimited AI video analysis",
      "Team management (up to 25 athletes)",
      "Custom branding on drill cards",
      "Session analytics & athlete tracking",
      "Priority support (24h response)",
      "Early access to new drills & features",
      "Bulk drill export (CSV/PDF)",
      "White-label drill cards",
    ],
    notIncluded: [],
    limits: {
      drills: "unlimited",
      customDrills: "unlimited",
      videoUploads: "unlimited",
      videoAnalysis: "unlimited",
      equipment: true,
      progression: true,
      shareLinks: true,
      exportPdf: true,
      aiCoach: true,
      performanceHistory: true,
      shoeStore: true,
    },
  },
};

export const PLAN_ORDER: PlanId[] = ["free", "pro", "elite"];

export function getPlan(planId: string): PlanConfig {
  return PLANS[planId as PlanId] ?? PLANS.free;
}

export function isPlanAtLeast(userPlan: PlanId, requiredPlan: PlanId): boolean {
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(requiredPlan);
}

/** Format cents as "$X.XX" */
export function formatPrice(cents: number): string {
  return "$" + (cents / 100).toFixed(0);
}
