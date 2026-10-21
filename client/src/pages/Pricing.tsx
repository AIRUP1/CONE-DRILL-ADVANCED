// ============================================================
// Pricing Page — Cone Drill Builder
// Tiers: Free | Coach Pro $29/mo | Elite $79/mo
// Annual: $19/mo | $59/mo  — 30-day free trial on paid plans
// ============================================================

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check, X, Zap, Crown, Star, ArrowLeft, CreditCard,
  Shield, RefreshCw, Gift, Timer, Clock
} from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const PLAN_ICONS = {
  free: <Star size={24} className="text-gray-400" />,
  pro: <Zap size={24} className="text-[#aaff00]" />,
  elite: <Crown size={24} className="text-yellow-400" />,
};

const PLAN_COLORS = {
  free: {
    border: "border-gray-700",
    bg: "bg-gray-900/60",
    badge: "bg-gray-700 text-gray-300",
    glow: "",
    cta: "border border-gray-600 text-gray-400 hover:border-gray-400 hover:text-white",
    ctaText: "text-gray-400",
  },
  pro: {
    border: "border-[#aaff00]/50",
    bg: "bg-[#aaff00]/5",
    badge: "bg-[#aaff00]/20 text-[#aaff00]",
    glow: "shadow-[0_0_40px_rgba(170,255,0,0.15)]",
    cta: "bg-[#aaff00] text-black hover:bg-[#ccff44] active:scale-95",
    ctaText: "text-black",
  },
  elite: {
    border: "border-yellow-400/50",
    bg: "bg-yellow-400/5",
    badge: "bg-yellow-400/20 text-yellow-400",
    glow: "shadow-[0_0_40px_rgba(250,204,21,0.15)]",
    cta: "bg-yellow-400 text-black hover:bg-yellow-300 active:scale-95",
    ctaText: "text-black",
  },
};

// Feature comparison rows
const FEATURE_ROWS = [
  { label: "Cone drills", free: "10 drills", pro: "20+ drills", elite: "20+ drills" },
  { label: "Sport field landscapes", free: "3", pro: "10", elite: "10" },
  { label: "Custom drill builder", free: false, pro: true, elite: true },
  { label: "Equipment overlays", free: false, pro: true, elite: true },
  { label: "Progression system", free: false, pro: true, elite: true },
  { label: "AI video analysis", free: "3 credits", pro: "50/mo", elite: "Unlimited" },
  { label: "AI Coach chat", free: false, pro: true, elite: true },
  { label: "Performance timer history", free: false, pro: true, elite: true },
  { label: "PDF drill card export", free: false, pro: true, elite: true },
  { label: "Shoe store checkout", free: true, pro: true, elite: true },
  { label: "Team management", free: false, pro: false, elite: "Up to 25 athletes" },
  { label: "Priority support", free: false, pro: false, elite: "24h response" },
  { label: "Custom branding", free: false, pro: false, elite: true },
  { label: "Early feature access", free: false, pro: false, elite: true },
];

function FeatureValue({ val }: { val: boolean | string }) {
  if (val === false) return <X size={16} className="text-gray-600 mx-auto" />;
  if (val === true) return <Check size={16} className="text-[#aaff00] mx-auto" />;
  return <span className="text-gray-300 text-xs text-center block">{val}</span>;
}

export default function Pricing() {
  const [, navigate] = useLocation();
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const { data: subscription } = trpc.stripe.getSubscription.useQuery(undefined, {
    retry: false,
    enabled: isAuthenticated,
  });
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation();
  const redeemCode = trpc.promoCode.redeemCode.useMutation();

  const handleUpgrade = async (planId: "pro" | "elite") => {
    if (!isAuthenticated) {
      toast.info("Sign in to start your free trial");
      window.location.href = getLoginUrl("/pricing");
      return;
    }
    setLoadingPlan(planId);
    try {
      const result = await createCheckout.mutateAsync({
        planId,
        billing,
        origin: window.location.origin,
      });
      if (result.checkoutUrl) {
        const trialMsg = result.trialDays > 0
          ? `Starting your ${result.trialDays}-day free trial — redirecting to checkout...`
          : "Redirecting to secure checkout...";
        toast.info(trialMsg);
        window.open(result.checkoutUrl, "_blank");
      }
    } catch {
      toast.error("Please sign in to upgrade your plan");
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentPlan = subscription?.plan ?? "free";
  const isTrialing = subscription?.isTrialing ?? false;
  const trialDaysLeft = subscription?.trialDaysLeft ?? 0;
  const hasUsedTrial = subscription?.hasUsedTrial ?? false;

  const getDisplayPrice = (planId: string, monthly: number, annual: number) => {
    if (monthly === 0) return { main: "Free", sub: "forever" };
    if (billing === "monthly") {
      return { main: `$${monthly / 100}`, sub: "/mo" };
    }
    // annual: show per-month equivalent
    const monthlyEquiv = planId === "pro" ? 19 : 59;
    return { main: `$${monthlyEquiv}`, sub: "/mo, billed annually" };
  };

  const getSavingsPct = (monthly: number, annualTotal: number) => {
    if (monthly === 0) return 0;
    const annualIfMonthly = monthly * 12;
    return Math.round(((annualIfMonthly - annualTotal) / annualIfMonthly) * 100);
  };

  const plans = [
    {
      id: "free" as const,
      name: "Free",
      tagline: "Start training today",
      priceMonthly: 0,
      priceAnnual: 0,
      features: [
        "10 standard cone drills",
        "3 sport field landscapes",
        "Basic athlete simulation",
        "3 AI video analysis credits",
        "Day/Night field lighting",
        "Shoe store browsing",
        "Shareable drill links",
      ],
    },
    {
      id: "pro" as const,
      name: "Coach Pro",
      tagline: "Everything a serious coach needs",
      priceMonthly: 2900,
      priceAnnual: 22800,
      features: [
        "All 20+ cone drills across 9 sports",
        "All 10 sport field landscapes",
        "Equipment overlays (Ladder, Hurdles, Sled)",
        "Progression system (Beginner → Elite)",
        "Custom drill builder",
        "50 AI video analysis credits/month",
        "AI Coach — unlimited chat",
        "Performance timer with full history",
        "Unlimited video uploads",
        "PDF drill card export",
        "Shoe store checkout",
      ],
    },
    {
      id: "elite" as const,
      name: "Elite",
      tagline: "Built for coaches and teams",
      priceMonthly: 7900,
      priceAnnual: 70800,
      features: [
        "Everything in Coach Pro",
        "Unlimited AI video analysis",
        "Team management (up to 25 athletes)",
        "Custom branding on drill cards",
        "Session analytics & athlete tracking",
        "Priority support (24h response)",
        "Early access to new features",
        "Bulk drill export (CSV/PDF)",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e14] text-white overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Back</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[#aaff00] rounded flex items-center justify-center">
            <span className="text-black font-black text-xs">CD</span>
          </div>
          <span className="font-bold text-sm tracking-wider">CONE DRILL BUILDER</span>
        </div>
        <button
          onClick={() => navigate("/simulator")}
          className="text-sm text-[#aaff00] hover:text-[#ccff44] transition-colors font-medium"
        >
          Open Simulator →
        </button>
      </div>

      {/* Trial status banner (if currently trialing) */}
      {isTrialing && trialDaysLeft > 0 && (
        <div className="bg-[#aaff00]/10 border-b border-[#aaff00]/30 px-4 py-3 text-center">
          <div className="flex items-center justify-center gap-2 text-[#aaff00] text-sm font-semibold">
            <Timer size={16} />
            <span>You have <strong>{trialDaysLeft} days</strong> left in your free trial — enjoy full access!</span>
          </div>
        </div>
      )}

      {/* Hero */}
      <div className="text-center pt-14 pb-10 px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-[#aaff00]/10 border border-[#aaff00]/30 rounded-full px-4 py-1.5 mb-6"
        >
          <Gift size={14} className="text-[#aaff00]" />
          <span className="text-[#aaff00] text-xs font-semibold tracking-widest uppercase">
            30-Day Free Trial — No Credit Card Risk
          </span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-6xl font-black tracking-tight mb-4"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          UNLOCK ELITE
          <br />
          <span className="text-[#aaff00]">TRAINING TOOLS</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400 text-lg max-w-xl mx-auto"
        >
          Start your 30-day free trial today. Cancel anytime — no charge until your trial ends.
        </motion.p>

        {/* Billing Toggle */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-4 mt-8"
        >
          <button
            onClick={() => setBilling("monthly")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              billing === "monthly"
                ? "bg-[#aaff00] text-black"
                : "bg-white/10 text-gray-400 hover:text-white"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("annual")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
              billing === "annual"
                ? "bg-[#aaff00] text-black"
                : "bg-white/10 text-gray-400 hover:text-white"
            }`}
          >
            Annual
            <span className="bg-yellow-400 text-black text-xs font-bold px-2 py-0.5 rounded-full">
              SAVE 35%
            </span>
          </button>
        </motion.div>
      </div>

      {/* Plan Cards */}
      <div className="max-w-6xl mx-auto px-4 pb-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, i) => {
          const colors = PLAN_COLORS[plan.id];
          const isCurrentPlan = currentPlan === plan.id;
          const isPro = plan.id === "pro";
          const isElite = plan.id === "elite";
          const { main, sub } = getDisplayPrice(plan.id, plan.priceMonthly, plan.priceAnnual);
          const savings = getSavingsPct(plan.priceMonthly, plan.priceAnnual);
          const showTrial = !hasUsedTrial && plan.id !== "free";

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className={`relative rounded-2xl border ${colors.border} ${colors.bg} ${colors.glow} p-6 flex flex-col`}
            >
              {/* Badges */}
              {isPro && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-[#aaff00] text-black text-xs font-black px-4 py-1 rounded-full tracking-wider uppercase">
                    Most Popular
                  </span>
                </div>
              )}
              {isElite && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-yellow-400 text-black text-xs font-black px-4 py-1 rounded-full tracking-wider uppercase">
                    Best Value
                  </span>
                </div>
              )}

              {/* Plan header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {PLAN_ICONS[plan.id]}
                  <div>
                    <h3 className="font-black text-xl tracking-wide" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                      {plan.name.toUpperCase()}
                    </h3>
                    <p className="text-gray-400 text-xs">{plan.tagline}</p>
                  </div>
                </div>
                {isCurrentPlan && (
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${colors.badge}`}>
                    {isTrialing ? "TRIALING" : "CURRENT"}
                  </span>
                )}
              </div>

              {/* Price */}
              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">{main}</span>
                  {sub && <span className="text-gray-400 text-sm">{sub}</span>}
                </div>
                {billing === "annual" && savings > 0 && (
                  <p className="text-green-400 text-xs mt-1">
                    Save {savings}% vs monthly
                  </p>
                )}
                {/* 30-day trial callout */}
                {showTrial && (
                  <div className="mt-2 flex items-center gap-1.5 bg-white/5 rounded-lg px-3 py-1.5">
                    <Clock size={12} className="text-[#aaff00] shrink-0" />
                    <span className="text-[#aaff00] text-xs font-semibold">30-day free trial included</span>
                  </div>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-2 mb-6 flex-1">
                {plan.features.map((feature, fi) => (
                  <li key={fi} className="flex items-start gap-2.5 text-sm">
                    <Check
                      size={14}
                      className={`mt-0.5 shrink-0 ${
                        isPro ? "text-[#aaff00]" : isElite ? "text-yellow-400" : "text-gray-500"
                      }`}
                    />
                    <span className={plan.id === "free" ? "text-gray-400" : "text-gray-200"}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              {plan.id === "free" ? (
                <button
                  onClick={() => navigate("/simulator")}
                  className="w-full py-3 rounded-xl border border-gray-600 text-gray-400 font-semibold text-sm hover:border-gray-400 hover:text-white transition-all"
                >
                  {isCurrentPlan ? "Current Plan" : "Get Started Free"}
                </button>
              ) : (
                <button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={                  (isCurrentPlan && !isTrialing) || loadingPlan === plan.id}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                    isCurrentPlan && !isTrialing
                      ? "bg-gray-700 text-gray-400 cursor-default"
                      : colors.cta
                  }`}
                >
                  {loadingPlan === plan.id ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) :                   (isCurrentPlan && !isTrialing) ? (
                    "Current Plan"
                  ) : showTrial ? (
                    <>
                      <Gift size={16} />
                      Start Free Trial
                    </>
                  ) : (
                    <>
                      <CreditCard size={16} />
                      Upgrade to {plan.name}
                    </>
                  )}
                </button>
              )}

              {/* Trial fine print */}
              {showTrial && (
                <p className="text-gray-500 text-xs text-center mt-2">
                  Free for 30 days, then {main}{billing === "monthly" ? "/mo" : "/mo (billed annually)"}. Cancel anytime.
                </p>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Feature Comparison Toggle */}
      <div className="max-w-6xl mx-auto px-4 pb-4 text-center">
        <button
          onClick={() => setShowComparison(!showComparison)}
          className="text-sm text-gray-400 hover:text-white transition-colors underline underline-offset-4"
        >
          {showComparison ? "Hide" : "Show"} full feature comparison
        </button>
      </div>

      {/* Feature Comparison Table */}
      {showComparison && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto px-4 pb-12"
        >
          <div className="rounded-2xl border border-white/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="text-left px-4 py-3 text-gray-400 font-semibold w-1/2">Feature</th>
                  <th className="text-center px-4 py-3 text-gray-400 font-semibold">Free</th>
                  <th className="text-center px-4 py-3 text-[#aaff00] font-semibold">Coach Pro</th>
                  <th className="text-center px-4 py-3 text-yellow-400 font-semibold">Elite</th>
                </tr>
              </thead>
              <tbody>
                {FEATURE_ROWS.map((row, i) => (
                  <tr
                    key={i}
                    className={`border-b border-white/5 ${i % 2 === 0 ? "bg-white/[0.02]" : ""}`}
                  >
                    <td className="px-4 py-3 text-gray-300">{row.label}</td>
                    <td className="px-4 py-3 text-center"><FeatureValue val={row.free} /></td>
                    <td className="px-4 py-3 text-center"><FeatureValue val={row.pro} /></td>
                    <td className="px-4 py-3 text-center"><FeatureValue val={row.elite} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* FAQ */}
      <div className="max-w-3xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-black text-center mb-8" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
          FREQUENTLY ASKED QUESTIONS
        </h2>
        <div className="space-y-4">
          {[
            {
              q: "How does the 30-day free trial work?",
              a: "When you start a trial, you get full access to your chosen plan for 30 days at no charge. Your card is saved but not charged until the trial ends. You can cancel anytime before day 30 and pay nothing.",
            },
            {
              q: "Can I switch plans during my trial?",
              a: "Yes. You can upgrade from Coach Pro to Elite at any time. Downgrades take effect at the end of your current billing period.",
            },
            {
              q: "What happens when my trial ends?",
              a: "Your subscription automatically converts to the paid plan at the rate you selected (monthly or annual). You'll receive an email reminder 3 days before your trial expires.",
            },
            {
              q: "Can I cancel anytime?",
              a: "Absolutely. Cancel from your subscription management page or the Stripe billing portal. You keep access until the end of your current period.",
            },
            {
              q: "Is my payment information secure?",
              a: "All payments are processed by Stripe, a PCI-DSS Level 1 certified provider. We never store your card details.",
            },
          ].map((item, i) => (
            <div key={i} className="rounded-xl border border-white/10 p-5">
              <p className="font-semibold text-white mb-2">{item.q}</p>
              <p className="text-gray-400 text-sm leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Promo / Bypass Code Redemption */}
      <div className="max-w-xl mx-auto px-4 pb-12">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Gift size={18} className="text-[#aaff00]" />
            <h3 className="text-white font-semibold">Have a promo or access code?</h3>
          </div>
          <p className="text-gray-400 text-sm mb-4">
            Enter a promo code, bypass code, or referral code to unlock a plan without a credit card.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. COACH2026 or ADMIN-BYPASS"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 font-mono text-sm focus:outline-none focus:border-[#aaff00]/50"
            />
            <button
              disabled={!promoInput.trim() || promoLoading}
              onClick={async () => {
                if (!isAuthenticated) {
                  toast.info("Sign in first to redeem a code");
                  window.location.href = getLoginUrl("/pricing");
                  return;
                }
                setPromoLoading(true);
                try {
                  const result = await redeemCode.mutateAsync({ code: promoInput.trim() });
                  toast.success(`Code applied! ${result.plan === "pro" ? "Coach Pro" : result.plan === "elite" ? "Elite" : "Free"} plan activated.`);
                  setPromoInput("");
                } catch (err: unknown) {
                  toast.error(err instanceof Error ? err.message : "Invalid or expired code");
                } finally {
                  setPromoLoading(false);
                }
              }}
              className="px-5 py-2.5 rounded-xl bg-[#aaff00] text-black font-bold text-sm hover:bg-[#ccff44] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {promoLoading ? <RefreshCw size={14} className="animate-spin" /> : null}
              Apply
            </button>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="border-t border-white/10 py-10 px-4">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-8 text-gray-500 text-sm">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-[#aaff00]" />
            <span>Secured by Stripe</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw size={16} className="text-[#aaff00]" />
            <span>Cancel anytime</span>
          </div>
          <div className="flex items-center gap-2">
            <Gift size={16} className="text-[#aaff00]" />
            <span>30-day free trial</span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard size={16} className="text-[#aaff00]" />
            <span>Test card: 4242 4242 4242 4242</span>
          </div>
        </div>
      </div>
    </div>
  );
}
