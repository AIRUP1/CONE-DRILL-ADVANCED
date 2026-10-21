// ============================================================
// PerformanceTimer — Athletic Performance Testing Suite
// Metrics: 40-Yard Dash | 5-10-5 Shuttle | Short Shuttle | Vertical Jump | Broad Jump
// Features:
//   • Live high-precision stopwatch with split recording
//   • NFL Combine benchmarks by position
//   • Percentile ranking
//   • Personal records board with PR badge
//   • 10-attempt history chart (Recharts)
// ============================================================

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Timer, Play, Square, RotateCcw, Trophy, TrendingUp,
  ChevronRight, Star, Zap, Target, ArrowRight, Trash2,
  Activity, Flag, Ruler
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";

// ─── TYPES ───────────────────────────────────────────────────────────────────
type TestType = "forty_yard_dash" | "shuttle_5_10_5" | "short_shuttle" | "vertical_jump" | "broad_jump";
type NFLPosition = "QB" | "RB" | "WR" | "TE" | "OL" | "DL" | "LB" | "DB" | "K";
type TimerState = "idle" | "ready" | "running" | "paused" | "done";

interface Split {
  label: string;
  timeMs: number;
}

const TEST_TABS: { id: TestType; label: string; short: string; icon: React.ReactNode; color: string; isJump: boolean }[] = [
  { id: "forty_yard_dash",  label: "40-Yard Dash",       short: "40yd",    icon: <Zap className="w-4 h-4" />,      color: "#f59e0b", isJump: false },
  { id: "shuttle_5_10_5",   label: "5-10-5 Shuttle",     short: "5-10-5",  icon: <Activity className="w-4 h-4" />, color: "#3b82f6", isJump: false },
  { id: "short_shuttle",    label: "L-Drill (3-Cone)",   short: "L-Drill", icon: <Flag className="w-4 h-4" />,     color: "#8b5cf6", isJump: false },
  { id: "vertical_jump",    label: "Vertical Jump",      short: "Vert",    icon: <TrendingUp className="w-4 h-4" />, color: "#10b981", isJump: true },
  { id: "broad_jump",       label: "Broad Jump",         short: "Broad",   icon: <Ruler className="w-4 h-4" />,    color: "#ec4899", isJump: true },
];

const NFL_POSITIONS: NFLPosition[] = ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "DB", "K"];

// Split definitions per test type
const SPLIT_DEFS: Record<string, string[]> = {
  forty_yard_dash:  ["10 yd", "20 yd", "40 yd (Finish)"],
  shuttle_5_10_5:   ["5 yd",  "10 yd", "Finish"],
  short_shuttle:    ["Cone 2","Cone 3","Finish"],
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function msToDisplay(ms: number): string {
  const s = Math.floor(ms / 1000);
  const ms3 = ms % 1000;
  return `${s}.${String(ms3).padStart(3, "0")}`;
}

function msToSeconds(ms: number): string {
  return (ms / 1000).toFixed(2);
}

function inchesToFeetInches(inches: number): string {
  const ft = Math.floor(inches / 12);
  const rem = inches % 12;
  return `${ft}'${rem}"`;
}

function getPercentileLabel(pct: number): { label: string; color: string } {
  if (pct >= 90) return { label: "Elite",    color: "#f59e0b" };
  if (pct >= 75) return { label: "Great",    color: "#10b981" };
  if (pct >= 50) return { label: "Average",  color: "#3b82f6" };
  if (pct >= 25) return { label: "Below Avg",color: "#f97316" };
  return              { label: "Needs Work", color: "#ef4444" };
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function PerformanceTimer() {
  const { user } = useAuth();
  const [activeTest, setActiveTest] = useState<TestType>("forty_yard_dash");
  const [selectedPosition, setSelectedPosition] = useState<NFLPosition>("WR");
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [splits, setSplits] = useState<Split[]>([]);
  const [lastSplitMs, setLastSplitMs] = useState(0);

  // Jump entry state
  const [jumpInches, setJumpInches] = useState("");
  const [jumpFeet, setJumpFeet] = useState("");
  const [jumpInchesRem, setJumpInchesRem] = useState("");
  const [jumpUnit, setJumpUnit] = useState<"inches" | "cm">("inches");

  // Notes
  const [notes, setNotes] = useState("");

  // Interval ref for high-precision timer
  const startTimeRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentTab = TEST_TABS.find(t => t.id === activeTest)!;
  const isJumpTest = currentTab.isJump;
  const splitDefs = SPLIT_DEFS[activeTest] ?? [];
  const splitsDone = splits.length;
  const nextSplitLabel = splitDefs[splitsDone] ?? null;

  // ─── tRPC ─────────────────────────────────────────────────────────────────
  const { data: benchmarks } = trpc.performance.getBenchmarks.useQuery();
  const { data: history, refetch: refetchHistory } = trpc.performance.getHistory.useQuery({
    userOpenId: user?.openId ?? undefined,
    testType: activeTest,
    limit: 10,
  });
  const { data: prs, refetch: refetchPRs } = trpc.performance.getPersonalRecords.useQuery(
    { userOpenId: user?.openId ?? "" },
    { enabled: !!user?.openId }
  );
  const saveTest = trpc.performance.saveTest.useMutation({
    onSuccess: (data) => {
      if (data.isPR === "yes") {
        toast.success("🏆 New Personal Record!");
      } else {
        toast.success("Test saved!");
      }
      refetchHistory();
      refetchPRs();
    },
    onError: () => toast.error("Failed to save test"),
  });
  const deleteTest = trpc.performance.deleteTest.useMutation({
    onSuccess: () => { refetchHistory(); refetchPRs(); toast.success("Test deleted"); },
  });

  // ─── TIMER LOGIC ──────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    startTimeRef.current = performance.now() - elapsedMs;
    intervalRef.current = setInterval(() => {
      setElapsedMs(performance.now() - startTimeRef.current);
    }, 10);
    setTimerState("running");
  }, [elapsedMs]);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimerState("done");
  }, []);

  const resetTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setElapsedMs(0);
    setSplits([]);
    setLastSplitMs(0);
    setTimerState("idle");
  }, []);

  const recordSplit = useCallback(() => {
    if (timerState !== "running") return;
    const splitTime = elapsedMs - lastSplitMs;
    const label = splitDefs[splits.length] ?? `Split ${splits.length + 1}`;
    setSplits(prev => [...prev, { label, timeMs: splitTime }]);
    setLastSplitMs(elapsedMs);
    // Auto-stop on final split
    if (splits.length + 1 >= splitDefs.length) {
      stopTimer();
    }
  }, [timerState, elapsedMs, lastSplitMs, splits, splitDefs, stopTimer]);

  // Keyboard shortcut: Space = start/split/stop, R = reset
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (timerState === "idle") startTimer();
        else if (timerState === "running") {
          if (splitDefs.length > 0 && splits.length < splitDefs.length - 1) recordSplit();
          else stopTimer();
        }
      }
      if (e.code === "KeyR") resetTimer();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [timerState, startTimer, stopTimer, resetTimer, recordSplit, splitDefs, splits]);

  // Cleanup on unmount
  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  // Reset timer when switching test types
  useEffect(() => { resetTimer(); }, [activeTest]);

  // ─── SAVE LOGIC ───────────────────────────────────────────────────────────
  const handleSave = useCallback(() => {
    if (isJumpTest) {
      let totalInches = 0;
      if (jumpUnit === "inches") {
        const ft = parseInt(jumpFeet) || 0;
        const rem = parseInt(jumpInchesRem) || 0;
        totalInches = ft * 12 + rem;
      } else {
        totalInches = Math.round((parseFloat(jumpInches) || 0) / 2.54);
      }
      if (totalInches <= 0) { toast.error("Please enter a valid jump distance"); return; }
      saveTest.mutate({
        testType: activeTest,
        primaryValue: totalInches,
        position: selectedPosition,
        unit: "inches",
        notes: notes || undefined,
        userOpenId: user?.openId ?? undefined,
      });
    } else {
      if (timerState !== "done" || elapsedMs <= 0) { toast.error("Run the test first"); return; }
      saveTest.mutate({
        testType: activeTest,
        primaryValue: Math.round(elapsedMs),
        split1Ms: splits[0]?.timeMs ? Math.round(splits[0].timeMs) : undefined,
        split2Ms: splits[1]?.timeMs ? Math.round(splits[1].timeMs) : undefined,
        position: selectedPosition,
        unit: "ms",
        notes: notes || undefined,
        userOpenId: user?.openId ?? undefined,
      });
    }
    setNotes("");
  }, [isJumpTest, jumpUnit, jumpFeet, jumpInchesRem, jumpInches, activeTest, selectedPosition, notes, user, timerState, elapsedMs, splits, saveTest]);

  // ─── BENCHMARK CALC ───────────────────────────────────────────────────────
  const currentBench = useMemo(() => {
    if (!benchmarks) return null;
    return (benchmarks as any)[activeTest]?.[selectedPosition] ?? null;
  }, [benchmarks, activeTest, selectedPosition]);

  const currentValue = isJumpTest
    ? (() => {
        if (jumpUnit === "inches") {
          const ft = parseInt(jumpFeet) || 0;
          const rem = parseInt(jumpInchesRem) || 0;
          return ft * 12 + rem;
        }
        return Math.round((parseFloat(jumpInches) || 0) / 2.54);
      })()
    : (timerState === "done" ? elapsedMs / 1000 : 0);

  const percentile = useMemo(() => {
    if (!currentBench || currentValue <= 0) return null;
    const isTimeBased = !isJumpTest;
    if (isTimeBased) {
      if (currentValue <= currentBench.elite) return 95;
      if (currentValue <= currentBench.good) return 75;
      if (currentValue <= currentBench.average) return 50;
      return Math.max(5, Math.round(50 - ((currentValue - currentBench.average) / currentBench.average) * 100));
    } else {
      if (currentValue >= currentBench.elite) return 95;
      if (currentValue >= currentBench.good) return 75;
      if (currentValue >= currentBench.average) return 50;
      return Math.max(5, Math.round(50 - ((currentBench.average - currentValue) / currentBench.average) * 100));
    }
  }, [currentBench, currentValue, isJumpTest]);

  // ─── CHART DATA ───────────────────────────────────────────────────────────
  const chartData = useMemo(() => {
    if (!history) return [];
    return [...history].reverse().map((t, i) => ({
      attempt: i + 1,
      value: isJumpTest ? t.primaryValue : parseFloat((t.primaryValue / 1000).toFixed(3)),
      isPR: t.isPR === "yes",
    }));
  }, [history, isJumpTest]);

  const prValue = prs?.[activeTest]?.primaryValue;

  // ─── RENDER ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0d1120]/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-yellow-500/20 flex items-center justify-center">
              <Timer className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Performance Timer</h1>
              <p className="text-xs text-white/50">Athletic Combine Metrics</p>
            </div>
          </div>
          {/* Position selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/50 hidden sm:block">Position:</span>
            <div className="flex gap-1 flex-wrap justify-end">
              {NFL_POSITIONS.map(pos => (
                <button
                  key={pos}
                  onClick={() => setSelectedPosition(pos)}
                  className={`px-2 py-1 rounded text-xs font-bold transition-all ${
                    selectedPosition === pos
                      ? "bg-yellow-500 text-black"
                      : "bg-white/10 text-white/60 hover:bg-white/20"
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Test Type Tabs */}
      <div className="border-b border-white/10 bg-[#0d1120]/60">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto py-2">
            {TEST_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTest(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  activeTest === tab.id
                    ? "text-black font-bold"
                    : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}
                style={activeTest === tab.id ? { backgroundColor: tab.color } : {}}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.short}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── LEFT: Timer / Jump Entry ── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Timer Card */}
          <div className="bg-[#0d1120] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold" style={{ color: currentTab.color }}>
                {currentTab.label}
              </h2>
              {!isJumpTest && (
                <span className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded">
                  Space = Start / Split / Stop &nbsp;|&nbsp; R = Reset
                </span>
              )}
            </div>

            {isJumpTest ? (
              /* ── JUMP ENTRY ── */
              <div className="space-y-4">
                <div className="flex gap-3 mb-4">
                  {(["inches", "cm"] as const).map(u => (
                    <button
                      key={u}
                      onClick={() => setJumpUnit(u)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        jumpUnit === u ? "bg-white/20 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
                      }`}
                    >
                      {u === "inches" ? "Feet & Inches" : "Centimeters"}
                    </button>
                  ))}
                </div>

                {jumpUnit === "inches" ? (
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <label className="text-xs text-white/50 mb-1 block">Feet</label>
                      <input
                        type="number" min="0" max="15"
                        value={jumpFeet}
                        onChange={e => setJumpFeet(e.target.value)}
                        placeholder="0"
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-2xl font-bold text-center text-white focus:outline-none focus:border-yellow-400"
                      />
                    </div>
                    <div className="text-3xl font-bold text-white/30 mb-3">'</div>
                    <div className="flex-1">
                      <label className="text-xs text-white/50 mb-1 block">Inches</label>
                      <input
                        type="number" min="0" max="11"
                        value={jumpInchesRem}
                        onChange={e => setJumpInchesRem(e.target.value)}
                        placeholder="0"
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-2xl font-bold text-center text-white focus:outline-none focus:border-yellow-400"
                      />
                    </div>
                    <div className="text-3xl font-bold text-white/30 mb-3">"</div>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs text-white/50 mb-1 block">Distance (cm)</label>
                    <input
                      type="number" min="0" max="400"
                      value={jumpInches}
                      onChange={e => setJumpInches(e.target.value)}
                      placeholder="0"
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-3xl font-bold text-center text-white focus:outline-none focus:border-yellow-400"
                    />
                  </div>
                )}

                {/* Converted display */}
                {currentValue > 0 && (
                  <div className="text-center py-3 bg-white/5 rounded-xl">
                    <div className="text-3xl font-black" style={{ color: currentTab.color }}>
                      {inchesToFeetInches(currentValue)}
                    </div>
                    <div className="text-xs text-white/40 mt-1">{currentValue} inches total</div>
                  </div>
                )}

                <button
                  onClick={handleSave}
                  disabled={saveTest.isPending || currentValue <= 0}
                  className="w-full py-3 rounded-xl font-bold text-black transition-all disabled:opacity-40"
                  style={{ backgroundColor: currentTab.color }}
                >
                  {saveTest.isPending ? "Saving..." : "Save Result"}
                </button>
              </div>
            ) : (
              /* ── STOPWATCH ── */
              <div className="space-y-4">
                {/* Big timer display */}
                <div className="text-center py-6">
                  <motion.div
                    className="text-7xl font-black font-mono tracking-tight"
                    style={{ color: timerState === "running" ? currentTab.color : timerState === "done" ? "#10b981" : "white" }}
                    animate={timerState === "running" ? { opacity: [1, 0.8, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 0.5 }}
                  >
                    {msToDisplay(elapsedMs)}
                  </motion.div>
                  <div className="text-sm text-white/40 mt-1">seconds</div>
                </div>

                {/* Split display */}
                {splits.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {splits.map((split, i) => (
                      <div key={i} className="bg-white/5 rounded-lg p-3 text-center">
                        <div className="text-xs text-white/40 mb-1">{split.label}</div>
                        <div className="text-lg font-bold font-mono" style={{ color: currentTab.color }}>
                          {msToDisplay(split.timeMs)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Next split indicator */}
                {timerState === "running" && nextSplitLabel && (
                  <div className="text-center text-sm text-white/50 animate-pulse">
                    Press Space to record: <span className="font-bold text-white">{nextSplitLabel}</span>
                  </div>
                )}

                {/* Controls */}
                <div className="flex gap-3">
                  {timerState === "idle" && (
                    <button
                      onClick={startTimer}
                      className="flex-1 py-4 rounded-xl font-bold text-black text-lg flex items-center justify-center gap-2 transition-all hover:scale-105"
                      style={{ backgroundColor: currentTab.color }}
                    >
                      <Play className="w-5 h-5" /> Start
                    </button>
                  )}
                  {timerState === "running" && (
                    <>
                      {splitDefs.length > 0 && splits.length < splitDefs.length - 1 ? (
                        <button
                          onClick={recordSplit}
                          className="flex-1 py-4 rounded-xl font-bold text-white text-lg flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 transition-all"
                        >
                          <Flag className="w-5 h-5" /> Split — {nextSplitLabel}
                        </button>
                      ) : (
                        <button
                          onClick={stopTimer}
                          className="flex-1 py-4 rounded-xl font-bold text-white text-lg flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 transition-all"
                        >
                          <Square className="w-5 h-5" /> Stop
                        </button>
                      )}
                    </>
                  )}
                  {timerState === "done" && (
                    <>
                      <button
                        onClick={handleSave}
                        disabled={saveTest.isPending}
                        className="flex-1 py-4 rounded-xl font-bold text-black text-lg flex items-center justify-center gap-2 transition-all hover:scale-105"
                        style={{ backgroundColor: currentTab.color }}
                      >
                        <Trophy className="w-5 h-5" />
                        {saveTest.isPending ? "Saving..." : "Save Result"}
                      </button>
                    </>
                  )}
                  {timerState !== "idle" && (
                    <button
                      onClick={resetTimer}
                      className="px-5 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="mt-4">
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Optional notes (surface, conditions, equipment)..."
                rows={2}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/70 placeholder-white/30 focus:outline-none focus:border-white/30 resize-none"
              />
            </div>
          </div>

          {/* History Chart */}
          {chartData.length > 0 && (
            <div className="bg-[#0d1120] border border-white/10 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white/70 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Last {chartData.length} Attempts
              </h3>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="attempt" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} label={{ value: "Attempt", position: "insideBottom", offset: -2, fill: "rgba(255,255,255,0.3)", fontSize: 10 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1a2035", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                    formatter={(val: number) => [isJumpTest ? `${inchesToFeetInches(val)} (${val}")` : `${val}s`, currentTab.label]}
                  />
                  {prValue && (
                    <ReferenceLine
                      y={isJumpTest ? prValue : parseFloat((prValue / 1000).toFixed(3))}
                      stroke="#f59e0b"
                      strokeDasharray="4 2"
                      label={{ value: "PR", fill: "#f59e0b", fontSize: 10 }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={currentTab.color}
                    strokeWidth={2}
                    dot={(props: any) => {
                      const { cx, cy, payload } = props;
                      return payload.isPR
                        ? <circle key={`dot-${props.index}`} cx={cx} cy={cy} r={6} fill="#f59e0b" stroke="#0a0e1a" strokeWidth={2} />
                        : <circle key={`dot-${props.index}`} cx={cx} cy={cy} r={3} fill={currentTab.color} />;
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* History Table */}
          {history && history.length > 0 && (
            <div className="bg-[#0d1120] border border-white/10 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/10">
                <h3 className="text-sm font-bold text-white/70">Recent Attempts</h3>
              </div>
              <div className="divide-y divide-white/5">
                {history.map((t) => (
                  <div key={t.id} className="flex items-center justify-between px-5 py-3 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      {t.isPR === "yes" && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
                      <div>
                        <div className="font-mono font-bold text-white">
                          {isJumpTest
                            ? inchesToFeetInches(t.primaryValue)
                            : msToDisplay(t.primaryValue)
                          }
                        </div>
                        {t.split1Ms && (
                          <div className="text-xs text-white/40">
                            Split 1: {msToDisplay(t.split1Ms)}
                            {t.split2Ms && ` | Split 2: ${msToDisplay(t.split2Ms)}`}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {t.position && <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-white/60">{t.position}</span>}
                      <span className="text-xs text-white/30">{new Date(t.createdAt).toLocaleDateString()}</span>
                      <button
                        onClick={() => deleteTest.mutate({ id: t.id })}
                        className="text-white/20 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT: Benchmarks + PRs ── */}
        <div className="space-y-4">

          {/* Current Result vs Benchmark */}
          {currentBench && currentValue > 0 && percentile !== null && (
            <div className="bg-[#0d1120] border border-white/10 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white/70 mb-4 flex items-center gap-2">
                <Target className="w-4 h-4" /> Your Result vs {selectedPosition} Benchmarks
              </h3>
              <div className="text-center mb-4">
                <div className="text-4xl font-black font-mono" style={{ color: currentTab.color }}>
                  {isJumpTest ? inchesToFeetInches(currentValue) : `${currentValue.toFixed(2)}s`}
                </div>
                <div className="mt-2">
                  <span
                    className="px-3 py-1 rounded-full text-sm font-bold"
                    style={{ backgroundColor: getPercentileLabel(percentile).color + "30", color: getPercentileLabel(percentile).color }}
                  >
                    {getPercentileLabel(percentile).label} — {percentile}th percentile
                  </span>
                </div>
              </div>
              {/* Percentile bar */}
              <div className="h-3 bg-white/10 rounded-full overflow-hidden mb-4">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: currentTab.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${percentile}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
              {/* Benchmark tiers */}
              <div className="space-y-2">
                {[
                  { label: "Elite", value: currentBench.elite, color: "#f59e0b" },
                  { label: "Good",  value: currentBench.good,  color: "#10b981" },
                  { label: "Avg",   value: currentBench.average, color: "#3b82f6" },
                ].map(tier => (
                  <div key={tier.label} className="flex items-center justify-between text-sm">
                    <span className="text-white/50">{tier.label}</span>
                    <span className="font-mono font-bold" style={{ color: tier.color }}>
                      {isJumpTest ? inchesToFeetInches(tier.value) : `${tier.value}s`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NFL Benchmarks Reference */}
          {currentBench && (
            <div className="bg-[#0d1120] border border-white/10 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white/70 mb-3 flex items-center gap-2">
                <ChevronRight className="w-4 h-4" /> NFL Combine — {selectedPosition} Standards
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Elite (Top 10%)",   value: currentBench.elite,   color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
                  { label: "Good (Top 25%)",    value: currentBench.good,    color: "#10b981", bg: "rgba(16,185,129,0.1)" },
                  { label: "Average (50th %)",  value: currentBench.average, color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
                ].map(tier => (
                  <div key={tier.label} className="flex items-center justify-between px-3 py-2 rounded-lg" style={{ backgroundColor: tier.bg }}>
                    <span className="text-xs text-white/60">{tier.label}</span>
                    <span className="font-mono font-bold text-sm" style={{ color: tier.color }}>
                      {isJumpTest
                        ? `${inchesToFeetInches(tier.value)} (${tier.value}")`
                        : `${tier.value}s`
                      }
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-white/30 mt-3">Source: NFL Combine historical averages</p>
            </div>
          )}

          {/* Personal Records Board */}
          <div className="bg-[#0d1120] border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white/70 mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-400" /> Personal Records
            </h3>
            {!user ? (
              <p className="text-xs text-white/40 text-center py-4">Log in to track your PRs</p>
            ) : (
              <div className="space-y-2">
                {TEST_TABS.map(tab => {
                  const pr = prs?.[tab.id];
                  return (
                    <div
                      key={tab.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg transition-all cursor-pointer ${
                        activeTest === tab.id ? "bg-white/10" : "bg-white/5 hover:bg-white/8"
                      }`}
                      onClick={() => setActiveTest(tab.id)}
                    >
                      <div className="flex items-center gap-2">
                        <span style={{ color: tab.color }}>{tab.icon}</span>
                        <span className="text-xs text-white/60">{tab.short}</span>
                      </div>
                      {pr ? (
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-white">
                            {tab.isJump
                              ? inchesToFeetInches(pr.primaryValue)
                              : msToDisplay(pr.primaryValue)
                            }
                          </span>
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        </div>
                      ) : (
                        <span className="text-xs text-white/30">No data</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-[#0d1120] border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white/70 mb-3">How to Use</h3>
            {isJumpTest ? (
              <div className="space-y-2 text-xs text-white/50">
                <p>1. Perform the {currentTab.label}.</p>
                <p>2. Enter your measured distance above.</p>
                <p>3. Click <strong className="text-white">Save Result</strong> to log it.</p>
                <p>4. Compare against NFL Combine benchmarks for your position.</p>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-white/50">
                <p>1. Click <strong className="text-white">Start</strong> (or press Space) when the athlete begins.</p>
                {splitDefs.length > 0 && <p>2. Press Space at each split marker ({splitDefs.slice(0, -1).join(", ")}).</p>}
                <p>{splitDefs.length > 0 ? "3." : "2."} Press Space or <strong className="text-white">Stop</strong> at the finish line.</p>
                <p>{splitDefs.length > 0 ? "4." : "3."} Click <strong className="text-white">Save Result</strong> to log it.</p>
                <p className="text-white/30">Press R to reset at any time.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
