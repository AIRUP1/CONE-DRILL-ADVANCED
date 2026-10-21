import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Clock3,
  CreditCard,
  Crown,
  Gift,
  Gauge,
  KeyRound,
  Loader2,
  LockKeyhole,
  Pause,
  Play,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  UsersRound,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ASSESSMENT_STAGES, type AssessmentSport } from "@shared/sportAssessment";

type Plan = "free" | "pro" | "elite";

const PLAN_COPY: Record<Plan, { name: string; icon: typeof Sparkles; color: string; accent: string; summary: string }> = {
  free: {
    name: "Free Training",
    icon: Sparkles,
    color: "#94a3b8",
    accent: "rgba(148,163,184,0.12)",
    summary: "Core simulator access and a starting set of performance tools.",
  },
  pro: {
    name: "Coach Pro",
    icon: Zap,
    color: "#AAFF00",
    accent: "rgba(170,255,0,0.12)",
    summary: "Expanded drills, analytics, and coaching tools are unlocked.",
  },
  elite: {
    name: "Elite",
    icon: Crown,
    color: "#fbbf24",
    accent: "rgba(251,191,36,0.12)",
    summary: "Full platform access for advanced athletes, coaches, and teams.",
  },
};

function formatDate(value: number | Date | null | undefined) {
  if (!value) return null;
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function AthleteProfile() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth();
  const utils = trpc.useUtils();
  const [accessCode, setAccessCode] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const { data: subscription, isLoading: subscriptionLoading } = trpc.stripe.getSubscription.useQuery(undefined, {
    enabled: !!user,
    retry: false,
  });
  const { data: profile } = trpc.progressionAssessment.getProfile.useQuery(undefined, { enabled: !!user });
  const { data: reminders } = trpc.assessmentReminder.getSettings.useQuery(undefined, { enabled: !!user });
  const { data: teams } = trpc.assessmentTeam.listMyTeams.useQuery(undefined, { enabled: !!user });
  const { data: redemptions } = trpc.promoCode.myRedemptions.useQuery(undefined, { enabled: !!user });
  const { data: assessmentHistory } = trpc.progressionAssessment.getHistory.useQuery(
    { sport: (profile?.preferredSport ?? "Football") as AssessmentSport, limit: 3 },
    { enabled: !!user && !!profile },
  );

  const redeemCode = trpc.promoCode.redeemCode.useMutation({
    onSuccess: async (result) => {
      setAccessCode("");
      await Promise.all([
        utils.stripe.getSubscription.invalidate(),
        utils.promoCode.myRedemptions.invalidate(),
      ]);
      toast.success(`${result.plan === "pro" ? "Coach Pro" : result.plan === "elite" ? "Elite" : "Free"} access is now active.`);
    },
    onError: (error) => toast.error(error.message || "That access code could not be applied."),
  });

  const plan = (subscription?.plan ?? "free") as Plan;
  const planCopy = PLAN_COPY[plan] ?? PLAN_COPY.free;
  const PlanIcon = planCopy.icon;
  const latestAssessment = assessmentHistory?.[0];
  const currentStage = latestAssessment ? ASSESSMENT_STAGES[latestAssessment.stage] : null;

  const nextSteps = useMemo(() => {
    if (!user) return [
      { title: "Sign in securely", description: "Log in to view access status and save your training profile.", action: "Log in", path: null, icon: LockKeyhole, color: "#f97316" },
    ];

    const steps: { title: string; description: string; action: string; path: string | null; icon: typeof Gauge; color: string }[] = [];
    if (plan === "free") {
      steps.push({ title: "Unlock Cone Drill access", description: "Redeem a coach-issued access code or review plan options.", action: "Redeem code", path: "#access-code", icon: KeyRound, color: "#AAFF00" });
    }
    if (!latestAssessment) {
      steps.push({ title: "Set your first performance baseline", description: "Complete five core tests to unlock a progression score and targeted drill focus.", action: "Start assessment", path: "/assessment", icon: Gauge, color: "#38bdf8" });
    } else {
      steps.push({ title: `Maintain your ${currentStage?.label ?? "current"} stage`, description: `Your latest ${profile?.preferredSport ?? "sport"} assessment is on record. Use focused drills and retest on cadence.`, action: "View assessment", path: "/assessment", icon: TrendingUp, color: currentStage?.color ?? "#AAFF00" });
    }
    if (!reminders?.enabled) {
      steps.push({ title: "Turn on a retest cadence", description: "Choose a 4- or 6-week reminder so every testing cycle has a clear due date.", action: "Set cadence", path: "/assessment", icon: Clock3, color: "#fbbf24" });
    }
    if (!teams?.length) {
      steps.push({ title: "Join or create a team workspace", description: "Use a coach invite code or create a privacy-first workspace for comparisons.", action: "Open team hub", path: "/team-performance", icon: UsersRound, color: "#a78bfa" });
    }
    return steps.slice(0, 3);
  }, [currentStage?.color, currentStage?.label, latestAssessment, plan, profile?.preferredSport, reminders?.enabled, teams?.length, user]);

  const startVoiceGuide = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Voice guidance is not supported in this browser.");
      return;
    }
    // Style is intentionally separate from the spoken script per TTS prompt conventions.
    const style = "English, United States. Confident, friendly sports operations coach. Speak clearly and steadily, with short pauses between actions.";
    const spokenSteps = nextSteps.map((step, index) => `Step ${index + 1}: ${step.title}. ${step.description}`).join(" [short pause] ");
    const spokenText = `${user?.name || "Athlete"}, welcome to your Cone Drill profile. Your current access is ${planCopy.name}. ${spokenSteps || "Your account is ready. Explore the simulator whenever you are ready."}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = "en-US";
    utterance.rate = 0.91;
    utterance.pitch = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => { setIsSpeaking(false); toast.error("Voice guidance could not play on this device."); };
    // style metadata is not spoken; browser speech controls supply the delivery tuning above.
    void style;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }, [nextSteps, planCopy.name, user?.name]);

  const stopVoiceGuide = () => {
    if (typeof window !== "undefined") window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const activateStep = (path: string | null) => {
    if (path === "#access-code") {
      document.getElementById("access-code")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (path) navigate(path);
  };

  if (!user && !loading) {
    return <div className="min-h-screen bg-[#070b12] p-4 text-white"><div className="mx-auto flex min-h-[80vh] max-w-md flex-col items-center justify-center text-center"><div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#AAFF00]/30 bg-[#AAFF00]/10 text-[#AAFF00]"><UserRound size={30} /></div><h1 className="mt-5 text-3xl font-black">Your Cone Drill profile</h1><p className="mt-3 text-sm leading-6 text-white/50">Log in to redeem access codes, review training access, and hear your personalized next steps.</p><button onClick={() => { window.location.href = getLoginUrl("/profile"); }} className="mt-6 min-h-11 rounded-xl bg-[#AAFF00] px-5 text-sm font-black text-black active:scale-[0.97]"><LockKeyhole size={15} className="mr-2 inline" /> Log in</button></div></div>;
  }

  return (
    <div className="min-h-screen bg-[#070b12] text-white selection:bg-[#AAFF00]/30">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0b111b]/90 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3"><div className="flex min-w-0 items-center gap-3"><button onClick={() => navigate("/simulator")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/60 transition-colors hover:text-white"><ArrowLeft size={17} /></button><div className="flex items-center gap-2.5"><div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#AAFF00]/30 bg-[#AAFF00]/10 text-[#AAFF00]"><UserRound size={20} /></div><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#AAFF00]">Athlete command</p><h1 className="text-base font-black">My Profile & Access</h1></div></div></div><div className="flex items-center gap-2"><button onClick={isSpeaking ? stopVoiceGuide : startVoiceGuide} className="hidden min-h-9 items-center gap-2 rounded-lg border border-[#AAFF00]/35 bg-[#AAFF00]/10 px-3 text-xs font-black text-[#AAFF00] transition-colors hover:bg-[#AAFF00]/15 sm:flex">{isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}{isSpeaking ? "Stop guide" : "Hear next steps"}</button><button onClick={logout} className="hidden min-h-9 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-bold text-white/60 hover:text-white md:block">Sign out</button></div></div></header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-[#AAFF00]/20 bg-[radial-gradient(circle_at_90%_8%,rgba(170,255,0,0.16),transparent_36%),linear-gradient(125deg,#101924_0%,#0a1019_62%,#0d1717_100%)] p-5 sm:p-8"><div className="pointer-events-none absolute inset-0 opacity-[0.14]" style={{ backgroundImage: "linear-gradient(rgba(170,255,0,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(170,255,0,0.25) 1px, transparent 1px)", backgroundSize: "34px 34px" }} /><div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div className="flex min-w-0 items-center gap-4"><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-black/25 text-2xl font-black" style={{ color: planCopy.color }}>{(user?.name ?? "A").slice(0, 1).toUpperCase()}</div><div><p className="text-[11px] font-black uppercase tracking-[0.15em] text-[#AAFF00]">Cone Drill athlete profile</p><h2 className="mt-1 truncate text-3xl font-black tracking-[-0.04em] sm:text-4xl">{user?.name || "Your training account"}</h2><p className="mt-2 truncate text-sm text-white/52">{user?.email || "Secure Manus account"}</p></div></div><button onClick={isSpeaking ? stopVoiceGuide : startVoiceGuide} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#AAFF00]/35 bg-[#AAFF00]/10 px-4 text-sm font-black text-[#AAFF00] active:scale-[0.97] sm:hidden">{isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}{isSpeaking ? "Stop voice guide" : "Hear next steps"}</button></div></section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(330px,0.7fr)]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">Access status</p><h3 className="mt-1 text-xl font-black">Your Cone Drill access</h3></div>{subscriptionLoading ? <Loader2 size={18} className="animate-spin text-white/40" /> : <span className="rounded-full border px-2.5 py-1 text-[11px] font-black" style={{ color: planCopy.color, background: planCopy.accent, borderColor: `${planCopy.color}55` }}>{subscription?.isTrialing ? "TRIAL ACTIVE" : "ACTIVE"}</span>}</div><div className="mt-5 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center" style={{ borderColor: `${planCopy.color}45`, background: planCopy.accent }}><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-black/15" style={{ borderColor: `${planCopy.color}50`, color: planCopy.color }}><PlanIcon size={23} /></div><div className="min-w-0 flex-1"><p className="text-lg font-black" style={{ color: planCopy.color }}>{planCopy.name}</p><p className="mt-1 text-sm leading-5 text-white/58">{planCopy.summary}</p>{subscription?.isTrialing && subscription.trialDaysLeft > 0 ? <p className="mt-2 text-xs font-bold text-[#AAFF00]">{subscription.trialDaysLeft} trial day{subscription.trialDaysLeft === 1 ? "" : "s"} remaining</p> : null}</div><button onClick={() => navigate(plan === "free" ? "/pricing" : "/subscription")} className="min-h-10 shrink-0 rounded-xl border border-white/15 bg-black/20 px-3.5 text-xs font-black text-white/80 hover:bg-black/30">{plan === "free" ? "Explore plans" : "Manage plan"}</button></div>{subscription?.currentPeriodEnd ? <p className="mt-3 text-[11px] text-white/42">Current access period: {formatDate(subscription.currentPeriodEnd)}</p> : null}</div>

            <div id="access-code" className="rounded-2xl border border-[#AAFF00]/20 bg-[linear-gradient(135deg,rgba(170,255,0,0.08),rgba(13,20,32,1)_46%)] p-5"><div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#AAFF00]/35 bg-[#AAFF00]/10 text-[#AAFF00]"><KeyRound size={19} /></div><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#AAFF00]">Cone Drill access code</p><h3 className="mt-1 text-xl font-black">Unlock coach-issued access</h3><p className="mt-1 text-sm leading-5 text-white/52">Enter a valid Cone Drill promo, team, or access code. Plans activate securely on this account—no card required.</p></div></div><div className="mt-5 flex flex-col gap-2 sm:flex-row"><input value={accessCode} onChange={(event) => setAccessCode(event.target.value.toUpperCase())} onKeyDown={(event) => { if (event.key === "Enter" && accessCode.trim()) redeemCode.mutate({ code: accessCode.trim() }); }} placeholder="ENTER ACCESS CODE" className="min-h-12 flex-1 rounded-xl border border-white/15 bg-black/25 px-4 font-mono text-sm font-bold tracking-[0.12em] text-white outline-none placeholder:text-white/25 focus:border-[#AAFF00]/65" /><button onClick={() => { if (!accessCode.trim()) return toast.error("Enter an access code first."); redeemCode.mutate({ code: accessCode.trim() }); }} disabled={redeemCode.isPending || !accessCode.trim()} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#AAFF00] px-5 text-sm font-black text-black transition-transform disabled:opacity-45 active:scale-[0.97]">{redeemCode.isPending ? <Loader2 size={17} className="animate-spin" /> : <BadgeCheck size={17} />} Apply access</button></div>{redemptions?.length ? <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/8 bg-black/20 px-3 py-2.5 text-xs text-white/52"><Gift size={14} className="text-[#AAFF00]" /> Latest code activation: <span className="font-mono font-bold text-white/78">{redemptions[0].codeName}</span> · {formatDate(redemptions[0].redeemedAt)}</div> : <p className="mt-3 text-[11px] leading-4 text-white/40">Your coach or organization can issue a code from the platform’s admin access tools.</p>}</div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">Training profile</p><h3 className="mt-1 text-xl font-black">Your performance setup</h3></div><button onClick={() => navigate("/assessment")} className="min-h-10 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-xs font-black text-white/72 hover:bg-white/[0.08]">Edit assessment profile</button></div><div className="mt-4 grid gap-3 sm:grid-cols-3">{[{ label: "Primary sport", value: profile?.preferredSport ?? "Not set", icon: <Gauge size={16} />, color: "#38bdf8" }, { label: "Benchmark", value: profile ? `${profile.ageBand} · ${profile.benchmarkGender}` : "Not set", icon: <Target size={16} />, color: "#a78bfa" }, { label: "Retest cadence", value: reminders?.enabled ? `${reminders.intervalWeeks} weeks` : "Off", icon: <Clock3 size={16} />, color: "#fbbf24" }].map((item) => <div key={item.label} className="rounded-xl border border-white/8 bg-black/20 p-3"><div className="flex items-center gap-1.5" style={{ color: item.color }}>{item.icon}<span className="text-[10px] font-black uppercase tracking-[0.1em] text-white/42">{item.label}</span></div><p className="mt-2 truncate text-sm font-black text-white/82">{item.value}</p></div>)}</div>{latestAssessment ? <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/8 bg-black/20 p-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-black" style={{ color: currentStage?.color, background: `${currentStage?.color}18` }}>{latestAssessment.score}</div><div className="min-w-0"><p className="text-sm font-black text-white/82">Latest score · {currentStage?.label}</p><p className="mt-0.5 truncate text-[11px] text-white/42">Focus: {latestAssessment.focusAreas.join(" · ") || "Training focus pending"}</p></div></div> : <p className="mt-4 text-sm leading-5 text-white/45">Complete your first assessment to add a performance baseline here.</p>}</div>
          </div>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1420]"><div className="border-b border-white/8 px-5 py-4"><div className="flex items-center justify-between"><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">Your next steps</p><h3 className="mt-1 text-lg font-black">Personal training command</h3></div><button onClick={isSpeaking ? stopVoiceGuide : startVoiceGuide} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#AAFF00]/30 bg-[#AAFF00]/10 text-[#AAFF00]" aria-label="Play profile next steps">{isSpeaking ? <Pause size={15} /> : <Play size={15} />}</button></div></div><div className="p-3">{nextSteps.map((step, index) => { const Icon = step.icon; return <button key={step.title} onClick={() => activateStep(step.path)} className="group flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors hover:bg-white/[0.04]"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-black" style={{ color: step.color, background: `${step.color}14`, borderColor: `${step.color}35` }}>{index + 1}</span><span className="min-w-0 flex-1"><span className="flex items-center gap-2 text-sm font-black text-white/82"><Icon size={15} style={{ color: step.color }} /> {step.title}</span><span className="mt-1 block text-[11px] leading-4 text-white/44">{step.description}</span></span></button>; })}</div></div>
            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-5"><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">Account tools</p><div className="mt-3 grid gap-2">{[{ label: "Subscription & invoices", path: "/subscription", icon: ReceiptText }, { label: "Saved payment methods", path: "/payment-methods", icon: CreditCard }, { label: "Activity timeline", path: "/activity", icon: BookOpen }, { label: "Team performance", path: "/team-performance", icon: UsersRound }].map((item) => <button key={item.path} onClick={() => navigate(item.path)} className="flex min-h-11 items-center justify-between rounded-xl border border-white/8 bg-white/[0.025] px-3 text-left transition-colors hover:border-white/18 hover:bg-white/[0.05]"><span className="flex items-center gap-2 text-xs font-bold text-white/72"><item.icon size={15} className="text-[#AAFF00]" /> {item.label}</span><ArrowLeft size={13} className="rotate-180 text-white/32" /></button>)}</div><div className="mt-4 rounded-xl border border-white/8 bg-black/20 p-3"><div className="flex items-center gap-2 text-xs font-bold text-white/72"><ShieldCheck size={15} className="text-[#AAFF00]" /> Account protections</div><p className="mt-1.5 text-[11px] leading-4 text-white/43">Access codes are tied to your signed-in account. Team sharing remains off until you enable it in your assessment profile.</p></div></div>
            {user?.role === "admin" ? <button onClick={() => navigate("/admin")} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-amber-300/30 bg-amber-300/[0.08] text-xs font-black text-amber-200"><Crown size={15} /> Open admin access codes</button> : null}
          </aside>
        </section>
      </main>
    </div>
  );
}
