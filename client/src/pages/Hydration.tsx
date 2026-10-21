// ============================================================
// Hydration & Water Tracker
// Features:
//   • Live "Time to Drink!" alert banner with countdown timer
//   • Browser Notification API integration
//   • Animated SVG progress ring (oz consumed vs. daily goal)
//   • Quick-add buttons (+8, +12, +16, +24 oz, custom)
//   • Today's intake log with delete
//   • 7-day history bar chart (Recharts)
//   • Smart goal calculator (weight × 0.5 oz + activity bonus)
//   • Hydration status indicator (Dehydrated → Optimal)
//   • Urine color guide
//   • Athlete tips panel (pre/during/post workout)
//   • Settings panel (goal, weight, activity, reminder interval)
// ============================================================

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Droplets, Bell, BellOff, Settings, ChevronLeft, Plus,
  Trash2, Zap, AlertTriangle, CheckCircle2, BarChart3,
  BookOpen, X, Loader2, RefreshCw, Timer
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine
} from "recharts";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Link } from "wouter";

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = "dashboard" | "history" | "tips" | "settings";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ozToMl(oz: number) { return Math.round(oz * 29.5735); }

function formatTime(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function getStatusColor(pct: number) {
  if (pct < 25) return "#ef4444";
  if (pct < 50) return "#f97316";
  if (pct < 75) return "#eab308";
  if (pct < 100) return "#22c55e";
  if (pct < 130) return "#06b6d4";
  return "#8b5cf6";
}

function getStatusLabel(pct: number) {
  if (pct < 25) return "Dehydrated";
  if (pct < 50) return "Low";
  if (pct < 75) return "Getting There";
  if (pct < 100) return "Good";
  if (pct < 130) return "Optimal";
  return "Over-hydrated";
}

// ─── SVG Progress Ring ────────────────────────────────────────────────────────

function ProgressRing({
  pct, totalOz, goalOz, unit
}: { pct: number; totalOz: number; goalOz: number; unit: string }) {
  const r = 80;
  const circ = 2 * Math.PI * r;
  const filled = Math.min(1, pct / 100) * circ;
  const color = getStatusColor(pct);
  const label = getStatusLabel(pct);
  const displayVal = unit === "ml" ? ozToMl(totalOz) : totalOz;
  const displayGoal = unit === "ml" ? ozToMl(goalOz) : goalOz;
  const unitLabel = unit === "ml" ? "ml" : "oz";

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={200} height={200} viewBox="0 0 200 200">
        {/* Background ring */}
        <circle cx={100} cy={100} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={14} />
        {/* Progress ring */}
        <circle
          cx={100} cy={100} r={r}
          fill="none"
          stroke={color}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circ}`}
          strokeDashoffset={circ * 0.25}
          style={{ transition: "stroke-dasharray 0.6s ease, stroke 0.4s ease" }}
        />
        {/* Center text */}
        <text x={100} y={90} textAnchor="middle" fill="white" fontSize={28} fontWeight="bold" fontFamily="Barlow Condensed, sans-serif">
          {displayVal}
        </text>
        <text x={100} y={112} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize={13} fontFamily="Barlow Condensed, sans-serif">
          of {displayGoal} {unitLabel}
        </text>
        <text x={100} y={132} textAnchor="middle" fill={color} fontSize={12} fontWeight="bold" fontFamily="Barlow Condensed, sans-serif">
          {label.toUpperCase()}
        </text>
      </svg>
      <div className="text-xs text-white/40 font-mono">{Math.min(100, pct)}% of daily goal</div>
    </div>
  );
}

// ─── Urine Color Guide ────────────────────────────────────────────────────────

const URINE_COLORS = [
  { color: "#FFFDE7", label: "Clear", meaning: "Over-hydrated", status: "warning" },
  { color: "#FFF9C4", label: "Pale Yellow", meaning: "Excellent", status: "good" },
  { color: "#FFF176", label: "Light Yellow", meaning: "Well Hydrated", status: "good" },
  { color: "#FFEE58", label: "Yellow", meaning: "Normal", status: "ok" },
  { color: "#FFD600", label: "Dark Yellow", meaning: "Drink More", status: "warn" },
  { color: "#F9A825", label: "Amber", meaning: "Dehydrated", status: "bad" },
  { color: "#E65100", label: "Orange", meaning: "Very Dehydrated", status: "bad" },
  { color: "#BF360C", label: "Brown", meaning: "See a Doctor", status: "critical" },
];

function UrineColorGuide() {
  return (
    <div className="bg-[#0F1318] border border-white/8 rounded-2xl p-5">
      <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
        <Droplets className="w-4 h-4 text-cyan-400" />
        Urine Color Hydration Guide
      </h3>
      <div className="grid grid-cols-4 gap-2">
        {URINE_COLORS.map((u) => (
          <div key={u.label} className="flex flex-col items-center gap-1">
            <div
              className="w-8 h-8 rounded-full border border-white/10"
              style={{ backgroundColor: u.color }}
            />
            <span className="text-[10px] text-white/50 text-center leading-tight">{u.label}</span>
            <span className={`text-[9px] font-bold text-center ${
              u.status === "good" ? "text-green-400" :
              u.status === "ok" ? "text-yellow-400" :
              u.status === "warn" ? "text-orange-400" :
              u.status === "bad" ? "text-red-400" :
              u.status === "critical" ? "text-red-600" :
              "text-purple-400"
            }`}>{u.meaning}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Quick Add Buttons ────────────────────────────────────────────────────────

const QUICK_AMOUNTS = [8, 12, 16, 24];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Hydration() {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [customOz, setCustomOz] = useState("");
  const [customNote, setCustomNote] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    weightLbs: 150,
    activityLevel: "moderate" as "sedentary" | "moderate" | "active" | "athlete",
    reminderIntervalMin: 30,
    unit: "oz" as "oz" | "ml",
    useSmartGoal: true,
    dailyGoalOz: 64,
  });

  // Live alert countdown
  const [msUntilAlert, setMsUntilAlert] = useState<number | null>(null);
  const [alertFiring, setAlertFiring] = useState(false);
  const lastDrinkRef = useRef<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const utils = trpc.useUtils();

  // ── Data queries ──────────────────────────────────────────────────────────

  const { data: todayData, isLoading: todayLoading } = trpc.hydration.getTodayLog.useQuery(
    undefined,
    { enabled: isAuthenticated, refetchInterval: 60_000 }
  );

  const { data: settings, isLoading: settingsLoading } = trpc.hydration.getSettings.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: history } = trpc.hydration.getHistory.useQuery(
    { days: 7 },
    { enabled: isAuthenticated && activeTab === "history" }
  );

  const { data: stats } = trpc.hydration.getStats.useQuery(
    undefined,
    { enabled: isAuthenticated && activeTab === "history" }
  );

  const { data: tips } = trpc.hydration.getTips.useQuery();

  // ── Mutations ─────────────────────────────────────────────────────────────

  const logIntake = trpc.hydration.logIntake.useMutation({
    onSuccess: () => {
      utils.hydration.getTodayLog.invalidate();
      utils.hydration.getStats.invalidate();
      lastDrinkRef.current = new Date();
      setAlertFiring(false);
      toast.success("Hydration logged! 💧");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteEntry = trpc.hydration.deleteEntry.useMutation({
    onSuccess: () => {
      utils.hydration.getTodayLog.invalidate();
      utils.hydration.getStats.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const upsertSettings = trpc.hydration.upsertSettings.useMutation({
    onSuccess: (data) => {
      utils.hydration.getSettings.invalidate();
      utils.hydration.getTodayLog.invalidate();
      toast.success(`Settings saved! Smart goal: ${data.smartGoalOz} oz`);
      setShowSettings(false);
    },
    onError: (e) => toast.error(e.message),
  });

  // ── Sync settings form when data loads ───────────────────────────────────

  useEffect(() => {
    if (settings) {
      setSettingsForm({
        weightLbs: settings.weightLbs,
        activityLevel: settings.activityLevel as "sedentary" | "moderate" | "active" | "athlete",
        reminderIntervalMin: settings.reminderIntervalMin,
        unit: settings.unit as "oz" | "ml",
        useSmartGoal: true,
        dailyGoalOz: settings.dailyGoalOz,
      });
    }
  }, [settings]);

  // ── Check notification permission ─────────────────────────────────────────

  useEffect(() => {
    if ("Notification" in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  // ── Live countdown timer ──────────────────────────────────────────────────

  const reminderMs = (settings?.reminderIntervalMin ?? 30) * 60 * 1000;

  const resetCountdown = useCallback(() => {
    lastDrinkRef.current = new Date();
    setAlertFiring(false);
    setMsUntilAlert(reminderMs);
  }, [reminderMs]);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Seed lastDrink from most recent log entry
    if (todayData?.entries && todayData.entries.length > 0) {
      const latest = todayData.entries[0]; // ordered desc
      lastDrinkRef.current = new Date(latest.loggedAt);
    } else {
      lastDrinkRef.current = new Date();
    }

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      if (!lastDrinkRef.current) return;
      const elapsed = Date.now() - lastDrinkRef.current.getTime();
      const remaining = reminderMs - elapsed;
      setMsUntilAlert(Math.max(0, remaining));

      if (remaining <= 0 && !alertFiring) {
        setAlertFiring(true);
        // Fire browser notification if permitted
        if (notifPermission === "granted") {
          new Notification("💧 Time to Drink Water!", {
            body: "You haven't had water in a while. Stay hydrated for peak performance!",
            icon: "/favicon.ico",
          });
        }
      }
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isAuthenticated, todayData, reminderMs, notifPermission, alertFiring]);

  // ── Request notification permission ──────────────────────────────────────

  const requestNotifPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Browser notifications not supported.");
      return;
    }
    const result = await Notification.requestPermission();
    setNotifPermission(result);
    if (result === "granted") {
      toast.success("Notifications enabled! You'll get drink reminders.");
      upsertSettings.mutate({ notificationsEnabled: "yes" });
    } else {
      toast.error("Notification permission denied.");
    }
  };

  // ── Quick add handler ─────────────────────────────────────────────────────

  const handleQuickAdd = (oz: number, note?: string) => {
    if (!isAuthenticated) { toast.error("Please log in to track hydration."); return; }
    logIntake.mutate({ amountOz: oz, note });
  };

  const handleCustomAdd = () => {
    const oz = parseInt(customOz);
    if (isNaN(oz) || oz < 1 || oz > 128) {
      toast.error("Enter a valid amount (1–128 oz).");
      return;
    }
    handleQuickAdd(oz, customNote || undefined);
    setCustomOz("");
    setCustomNote("");
    setShowCustom(false);
  };

  // ── Derived values ────────────────────────────────────────────────────────

  const unit = settings?.unit ?? "oz";
  const totalOz = todayData?.totalOz ?? 0;
  const goalOz = todayData?.goalOz ?? settings?.dailyGoalOz ?? 64;
  const pct = todayData?.pct ?? 0;
  const remaining = todayData?.remaining ?? goalOz;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#0A0D12] text-white">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0A0D12]/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/simulator">
              <button className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-xs transition-colors">
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Simulator</span>
              </button>
            </Link>
            <div className="w-px h-5 bg-white/10" />
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-cyan-400" />
              <span className="font-bold text-white" style={{ fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.06em" }}>
                HYDRATION TRACKER
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={() => notifPermission === "granted" ? null : requestNotifPermission()}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  notifPermission === "granted"
                    ? "bg-cyan-500/15 border border-cyan-500/30 text-cyan-300"
                    : "bg-white/5 border border-white/10 text-white/40 hover:text-white/70"
                }`}
              >
                {notifPermission === "granted" ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{notifPermission === "granted" ? "Alerts On" : "Enable Alerts"}</span>
              </button>
            )}
            {isAuthenticated && (
              <button
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-white/40 hover:text-white/70 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Settings</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Live Alert Banner ── */}
      <AnimatePresence>
        {alertFiring && isAuthenticated && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div
              className="relative flex items-center justify-between px-4 py-3 border-b"
              style={{
                background: "linear-gradient(90deg, rgba(6,182,212,0.15) 0%, rgba(6,182,212,0.05) 100%)",
                borderColor: "rgba(6,182,212,0.4)",
              }}
            >
              {/* Pulsing dot */}
              <span className="absolute left-4 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400" />
              </span>
              <div className="ml-8 flex items-center gap-3">
                <Droplets className="w-5 h-5 text-cyan-300 animate-bounce" />
                <div>
                  <p className="text-cyan-200 font-bold text-sm" style={{ fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.06em" }}>
                    💧 TIME TO DRINK WATER!
                  </p>
                  <p className="text-cyan-300/60 text-xs">
                    You haven't had water in {settings?.reminderIntervalMin ?? 30} minutes. Dehydration reduces performance by up to 20%.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleQuickAdd(8, "Alert reminder")}
                  disabled={logIntake.isPending}
                  className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-lg text-xs transition-colors"
                >
                  {logIntake.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Drink 8 oz"}
                </button>
                <button onClick={() => setAlertFiring(false)} className="text-white/30 hover:text-white/60 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Content ── */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* ── Tab Nav ── */}
        <div className="flex gap-1 mb-6 bg-[#0F1318] border border-white/8 rounded-xl p-1">
          {(["dashboard", "history", "tips"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all capitalize ${
                activeTab === tab
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                  : "text-white/40 hover:text-white/70"
              }`}
              style={{ fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.05em" }}
            >
              {tab === "dashboard" && <Droplets className="w-3.5 h-3.5" />}
              {tab === "history" && <BarChart3 className="w-3.5 h-3.5" />}
              {tab === "tips" && <BookOpen className="w-3.5 h-3.5" />}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* DASHBOARD TAB */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === "dashboard" && (
          <div className="space-y-5">
            {!isAuthenticated && (
              <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5 text-center">
                <Droplets className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                <p className="text-white font-bold mb-1">Track Your Hydration</p>
                <p className="text-white/40 text-sm mb-4">Log in to track daily intake, set goals, and get live drink reminders.</p>
                <a href="/api/oauth/login" className="inline-flex items-center gap-2 px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-xl text-sm transition-colors">
                  Log In to Start Tracking
                </a>
              </div>
            )}

            {isAuthenticated && (
              <>
                {/* Progress Ring + Status */}
                <div className="bg-[#0F1318] border border-white/8 rounded-2xl p-6">
                  <div className="flex flex-col lg:flex-row items-center gap-6">
                    {/* Ring */}
                    <div className="flex-shrink-0">
                      {todayLoading ? (
                        <div className="w-[200px] h-[200px] flex items-center justify-center">
                          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
                        </div>
                      ) : (
                        <ProgressRing pct={pct} totalOz={totalOz} goalOz={goalOz} unit={unit} />
                      )}
                    </div>

                    {/* Stats */}
                    <div className="flex-1 w-full">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                        <div className="bg-[#0A0D12] rounded-xl p-3 text-center">
                          <div className="text-xl font-bold text-cyan-300" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>
                            {unit === "ml" ? ozToMl(remaining) : remaining}
                          </div>
                          <div className="text-xs text-white/40">{unit} remaining</div>
                        </div>
                        <div className="bg-[#0A0D12] rounded-xl p-3 text-center">
                          <div className="text-xl font-bold text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>
                            {todayData?.entries.length ?? 0}
                          </div>
                          <div className="text-xs text-white/40">drinks today</div>
                        </div>
                        <div className="bg-[#0A0D12] rounded-xl p-3 text-center col-span-2 sm:col-span-1">
                          <div className="text-xl font-bold text-white flex items-center justify-center gap-1" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>
                            <Timer className="w-4 h-4 text-cyan-400" />
                            {msUntilAlert !== null ? formatTime(msUntilAlert) : "--:--"}
                          </div>
                          <div className="text-xs text-white/40">next reminder</div>
                        </div>
                      </div>

                      {/* Quick Add */}
                      <div>
                        <p className="text-xs text-white/40 mb-2 font-semibold uppercase tracking-wider">Quick Add</p>
                        <div className="flex flex-wrap gap-2">
                          {QUICK_AMOUNTS.map((oz) => (
                            <button
                              key={oz}
                              onClick={() => handleQuickAdd(oz)}
                              disabled={logIntake.isPending}
                              className="flex items-center gap-1.5 px-3 py-2 bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 rounded-xl text-sm font-bold hover:bg-cyan-500/25 transition-colors disabled:opacity-50"
                            >
                              <Droplets className="w-3.5 h-3.5" />
                              +{unit === "ml" ? ozToMl(oz) : oz} {unit}
                            </button>
                          ))}
                          <button
                            onClick={() => setShowCustom((v) => !v)}
                            className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border border-white/10 text-white/60 rounded-xl text-sm font-bold hover:bg-white/10 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Custom
                          </button>
                        </div>

                        {/* Custom input */}
                        <AnimatePresence>
                          {showCustom && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="flex items-center gap-2 mt-3">
                                <input
                                  type="number"
                                  min={1} max={128}
                                  placeholder={`Amount (${unit})`}
                                  value={customOz}
                                  onChange={(e) => setCustomOz(e.target.value)}
                                  className="w-28 bg-[#0A0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/40"
                                />
                                <input
                                  type="text"
                                  placeholder="Note (optional)"
                                  value={customNote}
                                  onChange={(e) => setCustomNote(e.target.value)}
                                  className="flex-1 bg-[#0A0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/40"
                                />
                                <button
                                  onClick={handleCustomAdd}
                                  disabled={logIntake.isPending}
                                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-lg text-sm transition-colors disabled:opacity-50"
                                >
                                  {logIntake.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add"}
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Today's Log */}
                {todayData && todayData.entries.length > 0 && (
                  <div className="bg-[#0F1318] border border-white/8 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                        Today's Log
                      </h3>
                      <button
                        onClick={() => utils.hydration.getTodayLog.invalidate()}
                        className="text-white/30 hover:text-white/60 transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                      {todayData.entries.map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between py-2 px-3 bg-[#0A0D12] rounded-lg">
                          <div className="flex items-center gap-2">
                            <Droplets className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                            <span className="text-sm font-bold text-cyan-300">
                              +{unit === "ml" ? ozToMl(entry.amountOz) : entry.amountOz} {unit}
                            </span>
                            {entry.note && <span className="text-xs text-white/30">· {entry.note}</span>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-white/30">
                              {new Date(entry.loggedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            <button
                              onClick={() => deleteEntry.mutate({ id: entry.id })}
                              className="text-white/20 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Urine Color Guide */}
                <UrineColorGuide />
              </>
            )}

            {/* Public tips teaser */}
            {!isAuthenticated && (
              <UrineColorGuide />
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* HISTORY TAB */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === "history" && (
          <div className="space-y-5">
            {!isAuthenticated ? (
              <div className="bg-[#0F1318] border border-white/8 rounded-2xl p-8 text-center">
                <BarChart3 className="w-10 h-10 text-cyan-400 mx-auto mb-3 opacity-50" />
                <p className="text-white/40">Log in to view your hydration history.</p>
              </div>
            ) : (
              <>
                {/* Stats row */}
                {stats && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "7-Day Total", value: `${unit === "ml" ? ozToMl(stats.weeklyOz) : stats.weeklyOz} ${unit}`, color: "#06b6d4" },
                      { label: "Daily Avg", value: `${unit === "ml" ? ozToMl(stats.weeklyAvgOz) : stats.weeklyAvgOz} ${unit}`, color: "#22c55e" },
                      { label: "Day Streak", value: `${stats.streak} days`, color: "#AAFF00" },
                      { label: "Total Entries", value: stats.totalEntries.toString(), color: "#f97316" },
                    ].map((s) => (
                      <div key={s.label} className="bg-[#0F1318] border border-white/8 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold mb-1" style={{ color: s.color, fontFamily: "Barlow Condensed, sans-serif" }}>
                          {s.value}
                        </div>
                        <div className="text-xs text-white/40">{s.label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Bar chart */}
                <div className="bg-[#0F1318] border border-white/8 rounded-2xl p-5">
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-cyan-400" />
                    7-Day Intake History
                  </h3>
                  {history && history.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <XAxis
                          dataKey="date"
                          tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                          tickFormatter={(d) => new Date(d + "T00:00:00").toLocaleDateString([], { weekday: "short" })}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{ background: "#0F1318", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "white" }}
                          formatter={(v: number) => [`${unit === "ml" ? ozToMl(v) : v} ${unit}`, "Intake"]}
                          labelFormatter={(d) => new Date(d + "T00:00:00").toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}
                        />
                        <ReferenceLine y={goalOz} stroke="rgba(6,182,212,0.4)" strokeDasharray="4 4" label={{ value: "Goal", fill: "rgba(6,182,212,0.6)", fontSize: 10 }} />
                        <Bar dataKey="totalOz" radius={[4, 4, 0, 0]}>
                          {history.map((entry, i) => (
                            <Cell key={i} fill={entry.totalOz >= goalOz ? "#06b6d4" : entry.totalOz > goalOz * 0.5 ? "#22c55e" : "#ef4444"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[200px] flex items-center justify-center text-white/30 text-sm">
                      No history yet — start logging your intake!
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* TIPS TAB */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === "tips" && (
          <div className="space-y-4">
            {tips ? (
              tips.map((cat) => (
                <div key={cat.category} className="bg-[#0F1318] border border-white/8 rounded-2xl p-5">
                  <h3 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: cat.color, fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.05em" }}>
                    <span className="text-xl">{cat.icon}</span>
                    {cat.category.toUpperCase()}
                  </h3>
                  <ul className="space-y-2">
                    {cat.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-white/70">
                        <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: cat.color }} />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
              </div>
            )}

            {/* Electrolyte reminder card */}
            <div className="bg-[#0F1318] border border-yellow-500/20 rounded-2xl p-5">
              <h3 className="text-base font-bold text-yellow-300 mb-2 flex items-center gap-2" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>
                <Zap className="w-4 h-4" />
                ELECTROLYTE REMINDER
              </h3>
              <p className="text-white/60 text-sm">
                After 60+ minutes of cone drill training, plain water alone isn't enough. Replenish sodium, potassium, and magnesium to prevent cramping and maintain neuromuscular control. Look for sports drinks with 100–200mg sodium per 8 oz, or add a pinch of sea salt and a squeeze of lemon to your water.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* SETTINGS MODAL */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.75)" }}
            onClick={(e) => { if (e.target === e.currentTarget) setShowSettings(false); }}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="w-full max-w-md bg-[#0F1318] border border-white/10 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-cyan-400" />
                  Hydration Settings
                </h2>
                <button onClick={() => setShowSettings(false)} className="text-white/30 hover:text-white/60 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Weight */}
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Body Weight (lbs)</label>
                  <input
                    type="number" min={50} max={500}
                    value={settingsForm.weightLbs}
                    onChange={(e) => setSettingsForm((f) => ({ ...f, weightLbs: parseInt(e.target.value) || 150 }))}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/40"
                  />
                  <p className="text-xs text-white/30 mt-1">Smart goal: {Math.round(settingsForm.weightLbs * 0.5)} oz base</p>
                </div>

                {/* Activity Level */}
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Activity Level</label>
                  <select
                    value={settingsForm.activityLevel}
                    onChange={(e) => setSettingsForm((f) => ({ ...f, activityLevel: e.target.value as typeof f.activityLevel }))}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/40"
                  >
                    <option value="sedentary">Sedentary (+0 oz)</option>
                    <option value="moderate">Moderate (+8 oz)</option>
                    <option value="active">Active (+16 oz)</option>
                    <option value="athlete">Athlete (+24 oz)</option>
                  </select>
                </div>

                {/* Reminder Interval */}
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Reminder Interval</label>
                  <select
                    value={settingsForm.reminderIntervalMin}
                    onChange={(e) => setSettingsForm((f) => ({ ...f, reminderIntervalMin: parseInt(e.target.value) }))}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/40"
                  >
                    {[15, 20, 30, 45, 60, 90].map((m) => (
                      <option key={m} value={m}>Every {m} minutes</option>
                    ))}
                  </select>
                </div>

                {/* Unit */}
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Display Unit</label>
                  <div className="flex gap-2">
                    {(["oz", "ml"] as const).map((u) => (
                      <button
                        key={u}
                        onClick={() => setSettingsForm((f) => ({ ...f, unit: u }))}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
                          settingsForm.unit === u
                            ? "bg-cyan-500/20 border border-cyan-500/40 text-cyan-300"
                            : "bg-[#0A0D12] border border-white/10 text-white/40"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Smart goal preview */}
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-3">
                  <p className="text-xs text-cyan-300 font-semibold mb-1">Smart Goal Preview</p>
                  <p className="text-2xl font-bold text-cyan-200" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>
                    {Math.round(settingsForm.weightLbs * 0.5) + (settingsForm.activityLevel === "sedentary" ? 0 : settingsForm.activityLevel === "moderate" ? 8 : settingsForm.activityLevel === "active" ? 16 : 24)} oz / day
                  </p>
                  <p className="text-xs text-cyan-400/60">Based on your weight × 0.5 oz + activity bonus</p>
                </div>

                <button
                  onClick={() => upsertSettings.mutate({ ...settingsForm, useSmartGoal: true })}
                  disabled={upsertSettings.isPending}
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-xl text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {upsertSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Save Settings
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
