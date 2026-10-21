// ============================================================
// Subscription Management Page — Cone Drill Builder
// Shows current plan, trial countdown, billing portal, cancel
// ============================================================

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft, Zap, Crown, Star, Clock, CheckCircle,
  AlertTriangle, ExternalLink, XCircle, RefreshCw, CreditCard
} from "lucide-react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const PLAN_ICONS = {
  free: <Star size={20} className="text-gray-400" />,
  pro: <Zap size={20} className="text-[#aaff00]" />,
  elite: <Crown size={20} className="text-yellow-400" />,
};

const PLAN_LABELS: Record<string, string> = {
  free: "Free",
  pro: "Coach Pro",
  elite: "Elite",
};

const STATUS_COLORS: Record<string, string> = {
  trialing: "text-[#aaff00] bg-[#aaff00]/10 border-[#aaff00]/30",
  active: "text-green-400 bg-green-400/10 border-green-400/30",
  past_due: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  canceled: "text-red-400 bg-red-400/10 border-red-400/30",
  incomplete: "text-orange-400 bg-orange-400/10 border-orange-400/30",
};

export default function SubscriptionManage() {
  const [, navigate] = useLocation();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);

  const { data: subscription, isLoading, refetch } = trpc.stripe.getSubscription.useQuery(
    undefined,
    { enabled: isAuthenticated, retry: false }
  );
  const cancelSub = trpc.stripe.cancelSubscription.useMutation();
  const getBillingPortal = trpc.stripe.getBillingPortalUrl.useMutation();

  if (!authLoading && !isAuthenticated) {
    window.location.href = getLoginUrl("/subscription");
    return null;
  }

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <RefreshCw size={24} className="text-[#aaff00] animate-spin" />
      </div>
    );
  }

  const plan = subscription?.plan ?? "free";
  const status = subscription?.status ?? "active";
  const isTrialing = subscription?.isTrialing ?? false;
  const trialDaysLeft = subscription?.trialDaysLeft ?? 0;
  const trialEndsAt = subscription?.trialEndsAt;
  const currentPeriodEnd = subscription?.currentPeriodEnd;
  const planConfig = subscription?.planConfig;

  const formatDate = (ms: number | null | undefined) => {
    if (!ms) return "—";
    return new Date(ms).toLocaleDateString("en-US", {
      month: "long", day: "numeric", year: "numeric"
    });
  };

  const handleCancel = async () => {
    if (!cancelConfirm) {
      setCancelConfirm(true);
      return;
    }
    setCanceling(true);
    try {
      await cancelSub.mutateAsync();
      toast.success("Subscription canceled. You'll keep access until the end of your period.");
      setCancelConfirm(false);
      refetch();
    } catch {
      toast.error("Failed to cancel. Please try again or use the billing portal.");
    } finally {
      setCanceling(false);
    }
  };

  const handleBillingPortal = async () => {
    setPortalLoading(true);
    try {
      const result = await getBillingPortal.mutateAsync({ origin: window.location.origin });
      window.open(result.portalUrl, "_blank");
    } catch {
      toast.error("Billing portal unavailable. Please contact support.");
    } finally {
      setPortalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] text-white">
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
          onClick={() => navigate("/pricing")}
          className="text-sm text-[#aaff00] hover:text-[#ccff44] transition-colors font-medium"
        >
          View Plans →
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-1" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
            SUBSCRIPTION
          </h1>
          <p className="text-gray-400 text-sm">Manage your plan, billing, and trial status.</p>
        </div>

        {/* Current Plan Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {PLAN_ICONS[plan as keyof typeof PLAN_ICONS] ?? PLAN_ICONS.free}
              <div>
                <p className="font-black text-xl" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                  {PLAN_LABELS[plan] ?? "Free"} PLAN
                </p>
                <p className="text-gray-400 text-xs">{planConfig?.description}</p>
              </div>
            </div>
            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${STATUS_COLORS[status] ?? STATUS_COLORS.active}`}>
              {status.toUpperCase().replace("_", " ")}
            </span>
          </div>

          {/* Trial countdown */}
          {isTrialing && trialDaysLeft > 0 && (
            <div className="flex items-center gap-3 bg-[#aaff00]/10 border border-[#aaff00]/30 rounded-xl px-4 py-3">
              <Clock size={18} className="text-[#aaff00] shrink-0" />
              <div>
                <p className="text-[#aaff00] font-bold text-sm">
                  {trialDaysLeft} day{trialDaysLeft !== 1 ? "s" : ""} remaining in your free trial
                </p>
                <p className="text-gray-400 text-xs">
                  Trial ends {formatDate(trialEndsAt)} — you won't be charged until then
                </p>
              </div>
            </div>
          )}

          {/* Past due warning */}
          {status === "past_due" && (
            <div className="flex items-center gap-3 bg-yellow-400/10 border border-yellow-400/30 rounded-xl px-4 py-3">
              <AlertTriangle size={18} className="text-yellow-400 shrink-0" />
              <div>
                <p className="text-yellow-400 font-bold text-sm">Payment past due</p>
                <p className="text-gray-400 text-xs">
                  Please update your payment method to keep your subscription active.
                </p>
              </div>
            </div>
          )}

          {/* Billing info */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="bg-white/5 rounded-xl p-3">
              <p className="text-gray-500 text-xs mb-1">Monthly price</p>
              <p className="font-bold text-white">
                {planConfig?.priceMonthly
                  ? `$${planConfig.priceMonthly / 100}/mo`
                  : "Free"}
              </p>
            </div>
            <div className="bg-white/5 rounded-xl p-3">
              <p className="text-gray-500 text-xs mb-1">
                {isTrialing ? "Trial ends" : "Next billing date"}
              </p>
              <p className="font-bold text-white">
                {isTrialing
                  ? formatDate(trialEndsAt)
                  : formatDate(currentPeriodEnd)}
              </p>
            </div>
          </div>

          {/* Plan features summary */}
          {planConfig && planConfig.features.length > 0 && (
            <div className="pt-2">
              <p className="text-gray-500 text-xs mb-2 uppercase tracking-widest">Included in your plan</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {planConfig.features.slice(0, 6).map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-gray-300">
                    <CheckCircle size={12} className="text-[#aaff00] shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          {/* Upgrade CTA (only for free or trialing) */}
          {(plan === "free" || isTrialing) && (
            <button
              onClick={() => navigate("/pricing")}
              className="w-full py-3 rounded-xl bg-[#aaff00] text-black font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#ccff44] transition-all"
            >
              <Zap size={16} />
              {isTrialing ? "Upgrade Before Trial Ends" : "Upgrade to Coach Pro — $29/mo"}
            </button>
          )}

          {/* Billing Portal (for paid subscribers) */}
          {plan !== "free" && (
            <button
              onClick={handleBillingPortal}
              disabled={portalLoading}
              className="w-full py-3 rounded-xl border border-white/20 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:border-white/40 transition-all"
            >
              {portalLoading ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <>
                  <CreditCard size={16} />
                  Manage Billing & Payment Method
                  <ExternalLink size={14} className="text-gray-400" />
                </>
              )}
            </button>
          )}

          {/* Saved Cards / Card on File */}
          <Link href="/payment-methods">
            <button className="w-full py-3 rounded-xl border border-white/10 text-white/70 font-semibold text-sm flex items-center justify-center gap-2 hover:border-[#AAFF00]/30 hover:text-[#AAFF00] transition-all">
              <CreditCard size={16} />
              Manage Saved Cards
            </button>
          </Link>

          {/* Cancel */}
          {plan !== "free" && status !== "canceled" && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <XCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-sm">Cancel Subscription</p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    {isTrialing
                      ? "Cancel now and you won't be charged — you keep access until your trial ends."
                      : "You'll keep access until the end of your current billing period."}
                  </p>
                </div>
              </div>
              {cancelConfirm ? (
                <div className="flex gap-3">
                  <button
                    onClick={handleCancel}
                    disabled={canceling}
                    className="flex-1 py-2 rounded-lg bg-red-500 text-white font-bold text-sm hover:bg-red-400 transition-all flex items-center justify-center gap-2"
                  >
                    {canceling ? <RefreshCw size={14} className="animate-spin" /> : "Yes, Cancel"}
                  </button>
                  <button
                    onClick={() => setCancelConfirm(false)}
                    className="flex-1 py-2 rounded-lg border border-white/20 text-gray-400 font-semibold text-sm hover:text-white transition-all"
                  >
                    Keep Plan
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleCancel}
                  className="w-full py-2 rounded-lg border border-red-500/40 text-red-400 font-semibold text-sm hover:border-red-500 hover:text-red-300 transition-all"
                >
                  Cancel Subscription
                </button>
              )}
            </div>
          )}

          {/* Canceled state */}
          {status === "canceled" && (
            <div className="rounded-xl border border-gray-700 bg-gray-900/60 p-4 text-center">
              <p className="text-gray-400 text-sm">Your subscription has been canceled.</p>
              <button
                onClick={() => navigate("/pricing")}
                className="mt-3 px-6 py-2 rounded-lg bg-[#aaff00] text-black font-bold text-sm hover:bg-[#ccff44] transition-all"
              >
                Resubscribe
              </button>
            </div>
          )}
        </motion.div>

        {/* Support note */}
        <p className="text-gray-600 text-xs text-center">
          Need help? Use the test card <span className="font-mono text-gray-400">4242 4242 4242 4242</span> in sandbox mode.
          For billing issues, use the Manage Billing button above.
        </p>
      </div>
    </div>
  );
}
