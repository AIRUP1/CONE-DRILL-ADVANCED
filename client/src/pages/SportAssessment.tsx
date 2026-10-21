import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  AudioLines,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock3,
  Gauge,
  Loader2,
  LockKeyhole,
  PlayCircle,
  RefreshCw,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  UsersRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { DRILLS } from "@/lib/drillData";
import {
  ASSESSMENT_METRICS,
  ASSESSMENT_STAGES,
  AGE_BENCHMARKS,
  DEFAULT_BENCHMARK_PROFILE,
  GENDER_BENCHMARKS,
  SPORT_ASSESSMENT_PROFILES,
  createAssessmentSummary,
  formatAssessmentValue,
  getBenchmarkTargets,
  type BenchmarkAgeBand,
  type BenchmarkGender,
  type AssessmentMetricId,
  type AssessmentSport,
} from "@shared/sportAssessment";

type MetricForm = Record<AssessmentMetricId, string>;

const EMPTY_METRICS: MetricForm = {
  forty_yard_dash: "",
  shuttle_5_10_5: "",
  short_shuttle: "",
  vertical_jump: "",
  broad_jump: "",
};

function scoreTone(score: number) {
  if (score >= 85) return "#AAFF00";
  if (score >= 70) return "#A855F7";
  if (score >= 55) return "#F59E0B";
  return "#38BDF8";
}

function formatDelta(delta: number) {
  if (delta === 0) return "Same as last baseline";
  return `${delta > 0 ? "+" : ""}${delta} points vs. last baseline`;
}

export default function SportAssessment() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const [sport, setSport] = useState<AssessmentSport>("Football");
  const [position, setPosition] = useState(SPORT_ASSESSMENT_PROFILES.Football.positions[0]);
  const [metricForm, setMetricForm] = useState<MetricForm>(EMPTY_METRICS);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ageBand, setAgeBand] = useState<BenchmarkAgeBand>(DEFAULT_BENCHMARK_PROFILE.ageBand);
  const [benchmarkGender, setBenchmarkGender] = useState<BenchmarkGender>(DEFAULT_BENCHMARK_PROFILE.gender);
  const [teamShareOptIn, setTeamShareOptIn] = useState(false);
  const [intervalWeeks, setIntervalWeeks] = useState<4 | 6>(4);
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [progressNotifications, setProgressNotifications] = useState(true);

  const profile = SPORT_ASSESSMENT_PROFILES[sport];
  const calibratedTargets = useMemo(
    () => getBenchmarkTargets(sport, { ageBand, gender: benchmarkGender }),
    [ageBand, benchmarkGender, sport],
  );
  const { data: athleteProfile } = trpc.progressionAssessment.getProfile.useQuery(undefined, { enabled: !!user });
  const { data: reminderSettings } = trpc.assessmentReminder.getSettings.useQuery(undefined, { enabled: !!user });
  const { data: timerSnapshot, isFetching: isSnapshotLoading } = trpc.progressionAssessment.getTimerSnapshot.useQuery(
    undefined,
    { enabled: !!user },
  );
  const { data: history, refetch: refetchHistory } = trpc.progressionAssessment.getHistory.useQuery(
    { sport, limit: 8 },
    { enabled: !!user },
  );
  const saveAssessment = trpc.progressionAssessment.saveAssessment.useMutation({
    onSuccess: async (result) => {
      await refetchHistory();
      toast.success(`${result.sport} assessment saved — ${result.score}/100 ${ASSESSMENT_STAGES[result.stage].label}`);
    },
    onError: () => toast.error("Assessment could not be saved. Check all five test results and try again."),
  });
  const saveAthleteProfile = trpc.progressionAssessment.updateProfile.useMutation({
    onSuccess: () => toast.success("Benchmark and team sharing preferences saved."),
    onError: () => toast.error("Profile preferences could not be saved."),
  });
  const saveReminderSettings = trpc.assessmentReminder.saveSettings.useMutation({
    onSuccess: (result) => {
      toast.success(result.deploymentRequired
        ? "Reminder settings saved. Publish this update to activate your recurring reminder."
        : result.enabled ? "Assessment reminder cadence is active." : "Assessment reminders are paused.");
    },
    onError: () => toast.error("Reminder settings could not be saved."),
  });

  useEffect(() => {
    setPosition(profile.positions[0]);
  }, [profile.positions]);

  useEffect(() => {
    if (!athleteProfile) return;
    setSport(athleteProfile.preferredSport as AssessmentSport);
    setAgeBand(athleteProfile.ageBand as BenchmarkAgeBand);
    setBenchmarkGender(athleteProfile.benchmarkGender as BenchmarkGender);
    setTeamShareOptIn(athleteProfile.teamShareOptIn === 1 || athleteProfile.teamShareOptIn === true);
  }, [athleteProfile]);

  useEffect(() => {
    if (!reminderSettings) return;
    setIntervalWeeks(reminderSettings.intervalWeeks === 6 ? 6 : 4);
    setRemindersEnabled(reminderSettings.enabled === 1 || reminderSettings.enabled === true);
    setProgressNotifications(reminderSettings.progressNotifications === 1 || reminderSettings.progressNotifications === true);
  }, [reminderSettings]);

  useEffect(() => () => {
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  }, []);

  const metricValues = useMemo(() => {
    const parsed = Object.fromEntries(
      ASSESSMENT_METRICS.map((metric) => [metric.id, Number(metricForm[metric.id])]),
    ) as Record<AssessmentMetricId, number>;
    return Object.values(parsed).every((value) => Number.isFinite(value) && value > 0) ? parsed : null;
  }, [metricForm]);

  const summary = useMemo(
    () => (metricValues ? createAssessmentSummary(sport, metricValues, { ageBand, gender: benchmarkGender }) : null),
    [ageBand, benchmarkGender, metricValues, sport],
  );
  const stageInfo = summary ? ASSESSMENT_STAGES[summary.stage] : null;
  const latestSaved = history?.[0];
  const previousScore = latestSaved?.score;
  const scoreDelta = summary && previousScore !== undefined ? summary.score - previousScore : null;
  const recommendedDrills = profile.drillIds
    .map((drillId) => DRILLS.find((drill) => drill.id === drillId))
    .filter((drill): drill is NonNullable<typeof drill> => Boolean(drill));

  const updateMetric = (metricId: AssessmentMetricId, value: string) => {
    setMetricForm((current) => ({ ...current, [metricId]: value }));
  };

  const loadTimerResults = useCallback(() => {
    if (!timerSnapshot) {
      toast.message("No saved timer results yet. Run a test in Performance Timer first.");
      return;
    }
    const values = ASSESSMENT_METRICS.reduce<MetricForm>((next, metric) => {
      const value = timerSnapshot[metric.id];
      next[metric.id] = typeof value === "number" ? String(value) : next[metric.id];
      return next;
    }, { ...EMPTY_METRICS });
    setMetricForm(values);
    const count = Object.values(timerSnapshot).filter((value) => typeof value === "number").length;
    toast.success(`${count} latest timer result${count === 1 ? "" : "s"} loaded into this assessment.`);
  }, [timerSnapshot]);

  const startVoiceGuide = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Voice guidance is not supported in this browser.");
      return;
    }

    const stageLine = summary && stageInfo
      ? `Your current score is ${summary.score} out of 100, placing you in the ${stageInfo.label} stage. Focus on ${summary.focusAreas.join(" and ")}.`
      : `Enter all five results to calculate your ${sport} progression score and focused next steps.`;
    const spokenText = `Welcome to your ${sport} performance assessment. ${profile.assessmentNote} Record your 40-yard dash, 5-10-5 shuttle, L-drill, vertical jump, and broad jump. ${stageLine}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = "en-US";
    utterance.rate = 0.92;
    utterance.pitch = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => {
      setIsSpeaking(false);
      toast.error("Voice guidance could not play. Try your device's browser audio settings.");
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }, [profile.assessmentNote, sport, stageInfo, summary]);

  const stopVoiceGuide = () => {
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const saveCurrentAssessment = () => {
    if (!metricValues || !summary) {
      toast.error("Enter all five assessment results before saving your progression baseline.");
      return;
    }
    saveAssessment.mutate({ sport, position, metricValues, ageBand, benchmarkGender });
  };

  const saveProfilePreferences = () => {
    if (!user) {
      window.location.href = getLoginUrl("/assessment");
      return;
    }
    saveAthleteProfile.mutate({ preferredSport: sport, ageBand, benchmarkGender, teamShareOptIn });
  };

  const saveReminderPreferences = () => {
    if (!user) {
      window.location.href = getLoginUrl("/assessment");
      return;
    }
    saveReminderSettings.mutate({
      sport,
      intervalWeeks,
      enabled: remindersEnabled,
      progressNotifications,
    });
  };

  return (
    <div className="min-h-screen bg-[#070b12] text-white selection:bg-[#AAFF00]/30">
      <div className="border-b border-white/10 bg-[#0b111b]/90 backdrop-blur-xl sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => navigate("/simulator")}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/60 transition-colors hover:border-white/25 hover:text-white"
              aria-label="Back to simulator"
            >
              <ArrowLeft size={17} />
            </button>
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#AAFF00]/30 bg-[#AAFF00]/10 text-[#AAFF00]">
                <Gauge size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#AAFF00]">Progression Lab</p>
                <h1 className="truncate text-base font-black tracking-tight text-white">Sport Assessment</h1>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/performance")}
              className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-bold text-white/70 transition-colors hover:bg-white/[0.08] sm:flex"
            >
              <Timer size={14} className="text-amber-300" /> Performance Timer
            </button>
            <button
              onClick={() => navigate("/team-performance")}
              className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-bold text-white/70 transition-colors hover:bg-white/[0.08] md:flex"
            >
              <UsersRound size={14} className="text-violet-300" /> Team view
            </button>
            {user ? (
              <span className="hidden max-w-36 truncate text-xs text-white/45 md:inline">{user.name ?? "Signed in athlete"}</span>
            ) : (
              <button
                onClick={() => { window.location.href = getLoginUrl("/assessment"); }}
                className="flex min-h-9 items-center gap-1.5 rounded-lg bg-[#f97316] px-3 text-xs font-black text-black transition-transform active:scale-[0.97]"
              >
                <LockKeyhole size={13} /> Log in to track
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-[#AAFF00]/20 bg-[radial-gradient(circle_at_82%_0%,rgba(170,255,0,0.15),transparent_34%),linear-gradient(125deg,#101924_0%,#0a1019_55%,#0b141b_100%)] p-5 md:p-8">
          <div className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ backgroundImage: "linear-gradient(rgba(170,255,0,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(170,255,0,0.25) 1px, transparent 1px)", backgroundSize: "34px 34px" }} />
          <div className="relative grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#AAFF00]">
                <CircleDot size={14} /> Assessment-to-progression system
              </div>
              <h2 className="max-w-3xl text-3xl font-black tracking-[-0.04em] text-white sm:text-5xl">
                Turn your testing into a <span className="text-[#AAFF00]">sport-ready progression plan.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-white/58 md:text-base">
                Select your sport, assess five performance qualities, and save a repeatable baseline. The platform identifies the two movement qualities that deserve your next training block.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 lg:max-w-72 lg:justify-end">
              {[
                ["5", "core tests"],
                ["2", "focus areas"],
                ["1", "clear stage"],
              ].map(([value, label]) => (
                <div key={label} className="min-w-[85px] rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                  <div className="text-xl font-black text-white">{value}</div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/40">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/38">Choose your sport profile</p>
              <p className="mt-1 text-sm text-white/55">Targets are training references, not official scouting standards.</p>
            </div>
            <span className="hidden rounded-full border border-white/10 bg-white/[0.035] px-3 py-1 text-[11px] font-bold text-white/45 sm:inline">{Object.keys(SPORT_ASSESSMENT_PROFILES).length} profiles</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
            {(Object.keys(SPORT_ASSESSMENT_PROFILES) as AssessmentSport[]).map((item) => {
              const itemProfile = SPORT_ASSESSMENT_PROFILES[item];
              const selected = sport === item;
              return (
                <button
                  key={item}
                  onClick={() => setSport(item)}
                  className="flex min-w-max items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-all active:scale-[0.98]"
                  style={{
                    borderColor: selected ? `${itemProfile.color}88` : "rgba(255,255,255,0.10)",
                    background: selected ? `${itemProfile.color}16` : "rgba(255,255,255,0.025)",
                    boxShadow: selected ? `0 0 22px ${itemProfile.color}18` : "none",
                  }}
                >
                  <span className="text-lg">{itemProfile.icon}</span>
                  <span className="text-xs font-black" style={{ color: selected ? itemProfile.color : "rgba(255,255,255,0.64)" }}>{item}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-6 grid gap-4 xl:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2"><Target size={16} style={{ color: profile.color }} /><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/45">Personal benchmark profile</p></div>
                <h3 className="mt-1 text-lg font-black text-white">Compare against the right training band.</h3>
                <p className="mt-1 max-w-xl text-xs leading-5 text-white/45">Age and benchmark selections calibrate your on-screen target bands. They are coaching references, not official recruiting or medical standards.</p>
              </div>
              <button onClick={() => navigate("/team-performance")} className="flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-violet-300/25 bg-violet-300/[0.08] px-3 text-xs font-black text-violet-200 transition-colors hover:bg-violet-300/[0.14]"><UsersRound size={14} /> Team hub</button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.1em] text-white/40">Age band</span><select value={ageBand} onChange={(event) => setAgeBand(event.target.value as BenchmarkAgeBand)} className="min-h-11 w-full rounded-xl border border-white/12 bg-[#111b29] px-3 text-sm font-bold text-white outline-none focus:border-[#AAFF00]/60">{(Object.entries(AGE_BENCHMARKS) as [BenchmarkAgeBand, typeof AGE_BENCHMARKS[BenchmarkAgeBand]][]).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
              <label className="block"><span className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.1em] text-white/40">Benchmark group</span><select value={benchmarkGender} onChange={(event) => setBenchmarkGender(event.target.value as BenchmarkGender)} className="min-h-11 w-full rounded-xl border border-white/12 bg-[#111b29] px-3 text-sm font-bold text-white outline-none focus:border-[#AAFF00]/60">{(Object.entries(GENDER_BENCHMARKS) as [BenchmarkGender, typeof GENDER_BENCHMARKS[BenchmarkGender]][]).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
            </div>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-white/8 bg-black/20 p-3 transition-colors hover:border-white/15">
              <input type="checkbox" checked={teamShareOptIn} onChange={(event) => setTeamShareOptIn(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#AAFF00]" />
              <span><span className="block text-xs font-bold text-white/78">Share assessment summaries with coaches on teams I join</span><span className="mt-0.5 block text-[11px] leading-4 text-white/42">Opt in only if you want a team owner to compare your latest score, stage, and focus areas. You can revoke this anytime.</span></span>
            </label>
            <div className="mt-4 flex justify-end"><button onClick={saveProfilePreferences} disabled={saveAthleteProfile.isPending} className="min-h-10 rounded-xl border px-3.5 text-xs font-black transition-all disabled:opacity-50 active:scale-[0.97]" style={{ borderColor: `${profile.color}55`, background: `${profile.color}14`, color: profile.color }}>{saveAthleteProfile.isPending ? "Saving..." : user ? "Save benchmark profile" : "Log in to save"}</button></div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-4 sm:p-5">
            <div className="flex items-start gap-2"><Clock3 size={16} className="mt-0.5 text-amber-300" /><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/45">Assessment cadence</p><h3 className="mt-1 text-lg font-black text-white">Keep testing cycles consistent.</h3><p className="mt-1 text-xs leading-5 text-white/45">When enabled after publishing, a secure daily check delivers one in-app reminder when your next 4- or 6-week retest date arrives.</p></div></div>
            <div className="mt-4 flex gap-2"><button onClick={() => setIntervalWeeks(4)} className="min-h-10 flex-1 rounded-xl border text-xs font-black transition-all" style={{ borderColor: intervalWeeks === 4 ? "#fbbf2488" : "rgba(255,255,255,0.1)", background: intervalWeeks === 4 ? "rgba(251,191,36,0.12)" : "rgba(255,255,255,0.025)", color: intervalWeeks === 4 ? "#fbbf24" : "rgba(255,255,255,0.55)" }}>Every 4 weeks</button><button onClick={() => setIntervalWeeks(6)} className="min-h-10 flex-1 rounded-xl border text-xs font-black transition-all" style={{ borderColor: intervalWeeks === 6 ? "#fbbf2488" : "rgba(255,255,255,0.1)", background: intervalWeeks === 6 ? "rgba(251,191,36,0.12)" : "rgba(255,255,255,0.025)", color: intervalWeeks === 6 ? "#fbbf24" : "rgba(255,255,255,0.55)" }}>Every 6 weeks</button></div>
            <div className="mt-3 space-y-2"><label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/8 bg-black/20 px-3 py-2.5"><span><span className="block text-xs font-bold text-white/75">Retest reminders</span><span className="block text-[10px] text-white/40">Creates a recurring assessment notification.</span></span><input type="checkbox" checked={remindersEnabled} onChange={(event) => setRemindersEnabled(event.target.checked)} className="h-4 w-4 accent-amber-300" /></label><label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/8 bg-black/20 px-3 py-2.5"><span><span className="block text-xs font-bold text-white/75">Progress notifications</span><span className="block text-[10px] text-white/40">Get an in-app update after score-to-score changes.</span></span><input type="checkbox" checked={progressNotifications} onChange={(event) => setProgressNotifications(event.target.checked)} className="h-4 w-4 accent-amber-300" /></label></div>
            <div className="mt-4 flex items-center justify-between gap-3"><p className="text-[10px] leading-4 text-white/38">{reminderSettings?.nextReminderAt ? `Next due: ${new Date(reminderSettings.nextReminderAt).toLocaleDateString()}` : `Your next date is set from your latest ${sport} assessment.`}</p><button onClick={saveReminderPreferences} disabled={saveReminderSettings.isPending} className="min-h-10 shrink-0 rounded-xl bg-amber-300 px-3.5 text-xs font-black text-black transition-transform disabled:opacity-50 active:scale-[0.97]">{saveReminderSettings.isPending ? "Saving..." : user ? "Save cadence" : "Log in to save"}</button></div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-4 sm:p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{profile.icon}</span>
                    <h3 className="text-xl font-black text-white">{sport} baseline</h3>
                  </div>
                  <p className="mt-1 max-w-xl text-sm leading-5 text-white/50">{profile.emphasis}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={isSpeaking ? stopVoiceGuide : startVoiceGuide}
                    className="flex min-h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-black transition-all active:scale-[0.97]"
                    style={{ borderColor: `${profile.color}55`, background: `${profile.color}10`, color: profile.color }}
                  >
                    {isSpeaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
                    {isSpeaking ? "Stop voice guide" : "Voice guide"}
                  </button>
                  {user && (
                    <button
                      onClick={loadTimerResults}
                      disabled={isSnapshotLoading}
                      className="flex min-h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-xs font-black text-white/75 transition-colors hover:bg-white/[0.08] disabled:opacity-50"
                    >
                      {isSnapshotLoading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
                      Use Timer Results
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-white/8 bg-black/20 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <AudioLines size={16} style={{ color: profile.color }} />
                  <div>
                    <p className="text-xs font-bold text-white/75">Voice-guided protocol</p>
                    <p className="text-[11px] leading-4 text-white/40">English (US) · calm, confident coaching cadence · device-native audio</p>
                  </div>
                </div>
                <p className="max-w-md text-[11px] leading-4 text-white/48">{profile.assessmentNote}</p>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_0.7fr]">
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.1em] text-white/40">Position or role</span>
                  <select
                    value={position}
                    onChange={(event) => setPosition(event.target.value)}
                    className="min-h-11 w-full rounded-xl border border-white/12 bg-[#111b29] px-3 text-sm font-bold text-white outline-none transition-colors focus:border-[#AAFF00]/60"
                  >
                    {profile.positions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white/40"><Target size={13} /> Retest rhythm</div>
                  <div className="mt-1 text-sm font-black text-white">Every {intervalWeeks} weeks</div>
                  <p className="mt-1 text-[11px] leading-4 text-white/42">Compare like-for-like conditions to make progression clear.</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {ASSESSMENT_METRICS.map((metric, index) => {
                  const target = calibratedTargets[metric.id];
                  const value = metricForm[metric.id];
                  const metricScore = summary?.metrics[index]?.score;
                  return (
                    <motion.div
                      key={metric.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      className="rounded-xl border border-white/10 bg-[#101a28] p-3"
                    >
                      <div className="flex min-h-10 items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.08em] text-white/82">{metric.shortLabel}</p>
                          <p className="mt-0.5 text-[10px] leading-3 text-white/36">{metric.dimension}</p>
                        </div>
                        {metricScore !== undefined && (
                          <span className="rounded-full px-1.5 py-0.5 text-[10px] font-black" style={{ color: scoreTone(metricScore), background: `${scoreTone(metricScore)}20` }}>{metricScore}</span>
                        )}
                      </div>
                      <div className="mt-3 flex items-end gap-1">
                        <input
                          inputMode="decimal"
                          type="number"
                          min="0"
                          step={metric.unit === "sec" ? "0.01" : "1"}
                          value={value}
                          onChange={(event) => updateMetric(metric.id, event.target.value)}
                          placeholder="—"
                          className="min-h-11 w-full border-b border-white/15 bg-transparent text-2xl font-black tracking-tight text-white outline-none placeholder:text-white/20 focus:border-[#AAFF00]"
                          aria-label={`${metric.label} result`}
                        />
                        <span className="mb-2 text-[10px] font-bold text-white/36">{metric.unit}</span>
                      </div>
                      <div className="mt-3 space-y-1 text-[10px]">
                        <div className="flex justify-between text-white/36"><span>Avg</span><span>{formatAssessmentValue(metric.id, target.average)}</span></div>
                        <div className="flex justify-between" style={{ color: profile.color }}><span>Strong</span><span>{formatAssessmentValue(metric.id, target.strong)}</span></div>
                        <div className="flex justify-between text-white/62"><span>Elite</span><span>{formatAssessmentValue(metric.id, target.elite)}</span></div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {!user && !loading && (
                <div className="mt-5 flex flex-col gap-3 rounded-xl border border-orange-400/25 bg-orange-400/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5"><LockKeyhole size={17} className="mt-0.5 text-orange-300" /><p className="text-sm leading-5 text-orange-50/80">Log in to pull your Timer results and save each sport assessment to your progression history.</p></div>
                  <button onClick={() => { window.location.href = getLoginUrl("/assessment"); }} className="min-h-10 shrink-0 rounded-lg bg-orange-400 px-3.5 text-xs font-black text-black active:scale-[0.97]">Log in</button>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.15em] text-white/40">Recommended training field</p>
                  <h3 className="mt-1 text-lg font-black text-white">Build the qualities below your target band.</h3>
                </div>
                <button onClick={() => navigate("/simulator")} className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-xs font-black text-white/70 transition-colors hover:bg-white/[0.08]">
                  Open Simulator <ChevronRight size={14} />
                </button>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {recommendedDrills.map((drill, index) => (
                  <button
                    key={drill.id}
                    onClick={() => navigate(`/simulator?drill=${encodeURIComponent(drill.id)}`)}
                    className="group flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.025] p-3 text-left transition-all hover:-translate-y-0.5 hover:border-white/18 hover:bg-white/[0.05]"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black" style={{ color: drill.color, background: `${drill.color}18`, border: `1px solid ${drill.color}38` }}>{String(index + 1).padStart(2, "0")}</div>
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-white/82">{drill.name}</p><p className="mt-0.5 truncate text-[11px] text-white/38">{drill.category} · {drill.metrics.directionChanges} direction changes</p></div>
                    <PlayCircle size={16} className="shrink-0 text-white/25 transition-colors group-hover:text-[#AAFF00]" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1420]">
              <div className="border-b border-white/8 px-5 py-4">
                <div className="flex items-center justify-between"><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">Live progression score</p><h3 className="mt-1 text-lg font-black text-white">Your current baseline</h3></div><Sparkles size={18} style={{ color: summary ? scoreTone(summary.score) : profile.color }} /></div>
              </div>
              <div className="p-5">
                {summary && stageInfo ? (
                  <>
                    <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-full p-3" style={{ background: `conic-gradient(${scoreTone(summary.score)} ${summary.score * 3.6}deg, rgba(255,255,255,0.08) 0deg)` }}>
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#0d1420]">
                        <span className="text-5xl font-black tracking-[-0.06em] text-white">{summary.score}</span>
                        <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">out of 100</span>
                      </div>
                    </div>
                    <div className="mt-5 rounded-xl border p-3.5" style={{ borderColor: `${stageInfo.color}55`, background: `${stageInfo.color}10` }}>
                      <div className="flex items-center justify-between gap-3"><span className="text-sm font-black" style={{ color: stageInfo.color }}>{stageInfo.label} stage</span>{scoreDelta !== null && <span className="text-[11px] font-bold" style={{ color: scoreDelta >= 0 ? "#AAFF00" : "#FB7185" }}>{formatDelta(scoreDelta)}</span>}</div>
                      <p className="mt-1.5 text-xs leading-5 text-white/62">{stageInfo.description}</p>
                    </div>
                    <div className="mt-4"><p className="text-[11px] font-black uppercase tracking-[0.12em] text-white/40">Next block focus</p><div className="mt-2 flex flex-wrap gap-2">{summary.focusAreas.map((area) => <span key={area} className="rounded-full border px-2.5 py-1 text-xs font-bold" style={{ color: profile.color, background: `${profile.color}10`, borderColor: `${profile.color}42` }}>{area}</span>)}</div></div>
                  </>
                ) : (
                  <div className="py-8 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]" style={{ color: profile.color }}><Gauge size={28} /></div><h4 className="mt-4 text-base font-black text-white">Ready for your baseline</h4><p className="mx-auto mt-2 max-w-xs text-sm leading-5 text-white/45">Enter all five results to reveal your stage, score, and next two training priorities.</p></div>
                )}
                <button
                  onClick={saveCurrentAssessment}
                  disabled={!user || !summary || saveAssessment.isPending}
                  className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-black text-black transition-all disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
                  style={{ background: profile.color, boxShadow: summary ? `0 8px 24px ${profile.color}25` : "none" }}
                >
                  {saveAssessment.isPending ? <Loader2 className="animate-spin" size={17} /> : <CheckCircle2 size={17} />}
                  {user ? (saveAssessment.isPending ? "Saving baseline..." : "Save assessment baseline") : "Log in to save progress"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-5">
              <div className="flex items-center justify-between"><div className="flex items-center gap-2"><TrendingUp size={16} className="text-[#AAFF00]" /><h3 className="text-sm font-black text-white">Assessment history</h3></div>{history && history.length > 0 && <span className="text-xs font-bold text-white/35">{history.length} saved</span>}</div>
              {!user ? (
                <p className="mt-4 text-sm leading-5 text-white/42">Your saved score history appears here after you log in and complete an assessment.</p>
              ) : history && history.length > 0 ? (
                <div className="mt-4 space-y-2">
                  {history.slice(0, 4).map((entry, index) => {
                    const entryStage = ASSESSMENT_STAGES[entry.stage];
                    return <div key={entry.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5"><div className="flex items-center gap-2.5"><span className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black" style={{ color: entryStage.color, background: `${entryStage.color}17` }}>{entry.score}</span><div><p className="text-xs font-bold text-white/75">{entry.position} · {entryStage.label}</p><p className="text-[10px] text-white/35">{new Date(entry.createdAt).toLocaleDateString()}</p></div></div>{index === 0 && <Trophy size={15} className="text-amber-300" />}</div>;
                  })}
                </div>
              ) : (
                <p className="mt-4 text-sm leading-5 text-white/42">No {sport} assessments saved yet. Your first baseline establishes the comparison point for the next testing cycle.</p>
              )}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
