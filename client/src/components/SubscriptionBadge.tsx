// SubscriptionBadge — shows current plan + upgrade CTA in the simulator header

import { Crown, Zap, Star, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

const PLAN_CONFIG = {
  free: {
    icon: <Star size={12} className="text-gray-400" />,
    label: "FREE",
    color: "text-gray-400",
    bg: "bg-gray-800/80 border-gray-600",
    showUpgrade: true,
  },
  pro: {
    icon: <Zap size={12} className="text-[#aaff00]" />,
    label: "PRO",
    color: "text-[#aaff00]",
    bg: "bg-[#aaff00]/10 border-[#aaff00]/40",
    showUpgrade: false,
  },
  elite: {
    icon: <Crown size={12} className="text-yellow-400" />,
    label: "ELITE",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10 border-yellow-400/40",
    showUpgrade: false,
  },
};

export default function SubscriptionBadge() {
  const [, navigate] = useLocation();
  const { data: sub } = trpc.stripe.getSubscription.useQuery(undefined, {
    retry: false,
    staleTime: 60_000,
  });

  const plan = sub?.plan ?? "free";
  const config = PLAN_CONFIG[plan as keyof typeof PLAN_CONFIG] ?? PLAN_CONFIG.free;

  if (config.showUpgrade) {
    return (
      <button
        onClick={() => navigate("/pricing")}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold tracking-wider transition-all hover:scale-105 ${config.bg} ${config.color}`}
      >
        {config.icon}
        <span>{config.label}</span>
        <ChevronRight size={10} />
        <span className="text-[#aaff00]">UPGRADE</span>
      </button>
    );
  }

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold tracking-wider ${config.bg} ${config.color}`}>
      {config.icon}
      <span>{config.label}</span>
    </div>
  );
}
