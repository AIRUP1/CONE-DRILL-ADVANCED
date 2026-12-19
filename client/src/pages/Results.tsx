import { trpc } from "@/lib/trpc";
import PrinciplesPanel from "@/components/PrinciplesPanel";
import BuilderLink from "@/components/BuilderLink";
import { useParams, Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
  Play,
  RefreshCw,
  Target,
  TrendingUp,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { SymmetryAnalysis, type SymmetryData } from "@/components/SymmetryAnalysis";
import PoseOverlay from "@/components/PoseOverlay";
import VideoEditor from "@/components/VideoEditor";
import TechnicalAnalysisPanel, { type TechnicalAnalysis } from "@/components/TechnicalAnalysisPanel";
import { BookOpen, Database, Edit3, ExternalLink, Film } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PhaseItem {
  phase: string;
  score: number;
  description: string;
  observation: string;
}
interface JointAngle {
  joint: string;
  observed: number;
  optimal: string;
  status: "optimal" | "slight_deviation" | "needs_work";
}
interface MuscleActivation {
  muscle: string;
  activation: "low" | "moderate" | "high" | "very_high";
  role: string;
}
interface KeyMetric {
  label: string;
  value: string;
  benchmark: string;
  status: "excellent" | "good" | "average" | "below_average";
}
interface CoachingTip {
  category: "critical" | "important" | "minor";
  error: string;
  fix: string;
  drill: string;
  exrxUrl?: string;
  exrxExercise?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function gradeColor(grade: string) {
  if (grade?.startsWith("A")) return "text-emerald-400";
  if (grade?.startsWith("B")) return "text-[oklch(0.72_0.22_35)]";
  if (grade?.startsWith("C")) return "text-yellow-400";
  return "text-red-400";
}

function scoreColor(score: number) {
  if (score >= 85) return "oklch(0.72 0.22 150)";
  if (score >= 70) return "oklch(0.72 0.22 35)";
  if (score >= 55) return "oklch(0.80 0.18 80)";
  return "oklch(0.65 0.22 25)";
}

function activationColor(level: string) {
  const map: Record<string, string> = {
    very_high: "bg-red-500/20 text-red-400 border-red-500/30",
    high: "bg-[oklch(0.72_0.22_35/0.2)] text-[oklch(0.72_0.22_35)] border-[oklch(0.72_0.22_35/0.3)]",
    moderate: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    low: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  };
  return map[level] ?? map.moderate;
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    optimal: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    slight_deviation: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    needs_work: "bg-red-500/15 text-red-400 border-red-500/30",
    excellent: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    good: "bg-[oklch(0.72_0.22_35/0.15)] text-[oklch(0.72_0.22_35)] border-[oklch(0.72_0.22_35/0.3)]",
    average: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    below_average: "bg-red-500/15 text-red-400 border-red-500/30",
  };
  return map[status] ?? map.average;
}

function tipIcon(category: string) {
  if (category === "critical") return <AlertTriangle className="w-4 h-4 text-red-400" />;
  if (category === "important") return <Info className="w-4 h-4 text-yellow-400" />;
  return <CheckCircle2 className="w-4 h-4 text-blue-400" />;
}

function tipBorder(category: string) {
  if (category === "critical") return "border-red-500/30 bg-red-500/5";
  if (category === "important") return "border-yellow-500/30 bg-yellow-500/5";
  return "border-blue-500/30 bg-blue-500/5";
}

// ─── Score Ring SVG ───────────────────────────────────────────────────────────

function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = scoreColor(score);

  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="160" height="160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="oklch(0.18 0.02 260)" strokeWidth="10" />
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="score-ring transition-all duration-1000"
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="text-center z-10">
        <div className="font-display text-4xl" style={{ color }}>
          {score}
        </div>
        <div className={cn("font-display text-xl font-bold", gradeColor(grade))}>{grade}</div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Results() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "0");
  const [pollingEnabled, setPollingEnabled] = useState(true);
  const [showEditor, setShowEditor] = useState(false);

  const { data, isLoading, refetch } = trpc.analysis.getById.useQuery(
    { id },
    {
      enabled: !!id,
      refetchInterval: pollingEnabled ? 3000 : false,
    }
  );

  useEffect(() => {
    if (data?.analysis.status === "completed" || data?.analysis.status === "failed") {
      setPollingEnabled(false);
    }
  }, [data?.analysis.status]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-[oklch(0.72_0.22_35)] animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading analysis...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Analysis not found.</p>
          <Link href="/analyze">
            <Button variant="outline">New Analysis</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { analysis, result } = data;
  const isProcessing = analysis.status === "processing" || analysis.status === "pending";
  const isFailed = analysis.status === "failed";

  const phaseBreakdown = (result?.phaseBreakdown as PhaseItem[]) ?? [];
  const jointAngles = (result?.jointAngles as JointAngle[]) ?? [];
  const muscleActivation = (result?.muscleActivation as MuscleActivation[]) ?? [];
  const keyMetrics = (result?.keyMetrics as KeyMetric[]) ?? [];
  const coachingTips = (result?.coachingTips as CoachingTip[]) ?? [];
  const technicalAnalysis = result?.technicalAnalysis as TechnicalAnalysis | null | undefined;
  const symmetryAnalysis = result?.symmetryAnalysis as SymmetryData | null | undefined;
  const poseKeypoints = result?.poseKeypoints as Record<string, unknown> | null | undefined;
  const poseVideoInfo = result?.poseVideoInfo as Record<string, unknown> | null | undefined;
  const annotatedFrameUrl = result?.annotatedFrameUrl as string | null | undefined;
  const mediapipeFrameUrl = result?.mediapipeFrameUrl as string | null | undefined;
  const hasPoseData = !!(annotatedFrameUrl || mediapipeFrameUrl || poseKeypoints);

  const SPORT_LABELS: Record<string, string> = { cone_drills: "Cone Drills", combine: "NFL Combine" };
  const sportLabel = SPORT_LABELS[analysis.sport] ?? analysis.sport.charAt(0).toUpperCase() + analysis.sport.slice(1);

  return (
    <div className="min-h-screen pt-24 pb-16 bg-animated-mesh">
      <div className="container max-w-5xl">
        {/* Back + Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/history">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Activity className="w-3.5 h-3.5 text-[oklch(0.72_0.22_35)]" />
              <span className="tracking-widest uppercase">{sportLabel}</span>
              <ChevronRight className="w-3 h-3" />
              <span>{analysis.movementType}</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl text-foreground">
              ANALYSIS <span className="gradient-text-orange">RESULTS</span>
            </h1>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            {new Date(analysis.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Processing State */}
        {isProcessing && (
          <div className="surface-card rounded-2xl p-12 text-center border-[oklch(0.60_0.22_250/0.3)] mb-8">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full border-2 border-[oklch(0.60_0.22_250/0.2)] animate-spin-slow" />
              <div className="absolute inset-2 rounded-full border-2 border-t-[oklch(0.60_0.22_250)] border-transparent animate-spin" />
              <Brain className="w-8 h-8 text-[oklch(0.60_0.22_250)] absolute inset-0 m-auto" />
            </div>
            <h2 className="font-display text-3xl text-foreground mb-3">AI ANALYZING YOUR MOVEMENT</h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Our biomechanical AI is processing your {analysis.movementType.toLowerCase()} video.
              This typically takes 15–30 seconds.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-[oklch(0.60_0.22_250)]">
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </div>
          </div>
        )}

        {/* Failed State */}
        {isFailed && (
          <div className="surface-card rounded-2xl p-12 text-center border-red-500/30 mb-8">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="font-display text-3xl text-foreground mb-3">ANALYSIS FAILED</h2>
            <p className="text-muted-foreground mb-6">
              Something went wrong during analysis. Please try again.
            </p>
            <Button
              onClick={() => refetch()}
              variant="outline"
              className="border-red-500/30 text-red-400 hover:bg-red-500/10"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">

            <PrinciplesPanel sport={analysis.sport} movementType={analysis.movementType} />
            <BuilderLink label="Design a drill from these results in Cone Drill Builder" />

            {/* Video Player + CapCut Editor */}
            {analysis.videoUrl && (
              <div className="surface-card rounded-2xl overflow-hidden border-[oklch(0.60_0.22_250/0.2)]">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-white/5">
                  <div className="w-7 h-7 rounded-lg bg-[oklch(0.60_0.22_250/0.15)] border border-[oklch(0.60_0.22_250/0.3)] flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 text-[oklch(0.60_0.22_250)]" />
                  </div>
                  <h2 className="font-display text-xl text-foreground">UPLOADED VIDEO</h2>
                  <span className="text-xs text-muted-foreground">{analysis.movementType}</span>
                  <div className="ml-auto flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowEditor((v) => !v)}
                      className={`border-white/20 text-xs font-bold gap-1.5 transition-all ${
                        showEditor
                          ? "bg-orange-500 border-orange-500 text-white shadow-[0_0_12px_rgba(249,115,22,0.4)]"
                          : "text-white/70 hover:text-white hover:border-orange-500/50"
                      }`}
                    >
                      {showEditor ? <Film className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                      {showEditor ? "Close Editor" : "Open Editor"}
                    </Button>
                  </div>
                </div>

                {/* Simple player when editor is closed */}
                {!showEditor && (
                  <div className="relative bg-black aspect-video">
                    <video
                      src={analysis.videoUrl}
                      controls
                      className="w-full h-full object-contain"
                      preload="metadata"
                    />
                  </div>
                )}

                {/* CapCut-style editor */}
                {showEditor && (
                  <div className="p-4 bg-[oklch(0.06_0.01_280)]">
                    <VideoEditor
                      videoUrl={analysis.videoUrl}
                      annotatedFrameUrl={annotatedFrameUrl}
                      mediapipeFrameUrl={mediapipeFrameUrl}
                      onExport={(editData) => {
                        console.log("Edit saved:", editData);
                      }}
                    />
                  </div>
                )}
              </div>
            )}
            {/* Pose Estimation Panel */}
            {hasPoseData && (
              <div className="surface-card rounded-2xl p-6 border-[oklch(0.60_0.22_280/0.2)]">
                <PoseOverlay
                  annotatedFrameUrl={annotatedFrameUrl}
                  mediapipeFrameUrl={mediapipeFrameUrl}
                  poseKeypoints={poseKeypoints as Parameters<typeof PoseOverlay>[0]["poseKeypoints"]}
                  poseVideoInfo={poseVideoInfo as Parameters<typeof PoseOverlay>[0]["poseVideoInfo"]}
                />
              </div>
            )}

            {/* Overview Card */}
            <div className="surface-card rounded-2xl p-8 border-[oklch(0.72_0.22_35/0.2)]">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                <ScoreRing score={Math.round(result.formScore ?? 0)} grade={result.overallGrade ?? "B"} />
                <div className="flex-1">
                  <h2 className="font-display text-2xl text-foreground mb-3">OVERALL ASSESSMENT</h2>
                  <p className="text-muted-foreground leading-relaxed mb-6">{result.summary}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {keyMetrics.slice(0, 4).map((m) => (
                      <div key={m.label} className="bg-surface-2 rounded-xl p-3 border border-white/5">
                        <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">{m.label}</div>
                        <div className="font-bold text-foreground text-lg">{m.value}</div>
                        <div className={cn("text-xs px-1.5 py-0.5 rounded border inline-block mt-1", statusBadge(m.status))}>
                          {m.status.replace("_", " ")}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Evidence-labelled technical report */}
            {technicalAnalysis && <TechnicalAnalysisPanel analysis={technicalAnalysis} />}

            {/* Phase Breakdown */}
            {phaseBreakdown.length > 0 && (
              <div className="surface-card rounded-2xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-[oklch(0.72_0.22_35/0.15)] border border-[oklch(0.72_0.22_35/0.3)] flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-[oklch(0.72_0.22_35)]" />
                  </div>
                  <h2 className="font-display text-2xl text-foreground">PHASE BREAKDOWN</h2>
                </div>
                <div className="space-y-4">
                  {phaseBreakdown.map((phase) => (
                    <div key={phase.phase} className="bg-surface-2 rounded-xl p-5 border border-white/5">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-foreground">{phase.phase}</h3>
                        <span
                          className="font-display text-xl"
                          style={{ color: scoreColor(phase.score) }}
                        >
                          {phase.score}
                        </span>
                      </div>
                      <Progress
                        value={phase.score}
                        className="h-1.5 mb-3 bg-surface-3"
                      />
                      <p className="text-xs text-muted-foreground mb-1">{phase.description}</p>
                      <p className="text-sm text-foreground/80 italic">"{phase.observation}"</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Joint Angles + Muscle Activation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Joint Angles */}
              {jointAngles.length > 0 && (
                <div className="surface-card rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-[oklch(0.60_0.22_250/0.15)] border border-[oklch(0.60_0.22_250/0.3)] flex items-center justify-center">
                      <Target className="w-4 h-4 text-[oklch(0.60_0.22_250)]" />
                    </div>
                    <h2 className="font-display text-xl text-foreground">JOINT ANGLES</h2>
                  </div>
                  <div className="space-y-3">
                    {jointAngles.map((j) => (
                      <div key={j.joint} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div>
                          <div className="font-medium text-foreground text-sm">{j.joint}</div>
                          <div className="text-xs text-muted-foreground">Optimal: {j.optimal}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold text-foreground">{j.observed}°</div>
                          <span className={cn("text-xs px-2 py-0.5 rounded border", statusBadge(j.status))}>
                            {j.status.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Muscle Activation */}
              {muscleActivation.length > 0 && (
                <div className="surface-card rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-[oklch(0.80_0.18_200/0.15)] border border-[oklch(0.80_0.18_200/0.3)] flex items-center justify-center">
                      <Zap className="w-4 h-4 text-[oklch(0.80_0.18_200)]" />
                    </div>
                    <h2 className="font-display text-xl text-foreground">MUSCLE ACTIVATION</h2>
                  </div>
                  <div className="space-y-3">
                    {muscleActivation.map((m) => (
                      <div key={m.muscle} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div>
                          <div className="font-medium text-foreground text-sm">{m.muscle}</div>
                          <div className="text-xs text-muted-foreground">{m.role}</div>
                        </div>
                        <span className={cn("text-xs px-2 py-1 rounded border capitalize", activationColor(m.activation))}>
                          {m.activation.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Coaching Tips */}
            {coachingTips.length > 0 && (
              <div className="surface-card rounded-2xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-[oklch(0.72_0.22_35/0.15)] border border-[oklch(0.72_0.22_35/0.3)] flex items-center justify-center">
                    <Activity className="w-4 h-4 text-[oklch(0.72_0.22_35)]" />
                  </div>
                  <h2 className="font-display text-2xl text-foreground">COACHING TIPS & CORRECTIONS</h2>
                </div>
                <div className="space-y-4">
                  {coachingTips.map((tip, i) => (
                    <div key={i} className={cn("rounded-xl p-5 border", tipBorder(tip.category))}>
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex-shrink-0">{tipIcon(tip.category)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                              {tip.category}
                            </span>
                          </div>
                          <p className="font-semibold text-foreground mb-2">{tip.error}</p>
                          <p className="text-sm text-muted-foreground mb-2">
                            <span className="text-[oklch(0.72_0.22_35)] font-medium">Fix: </span>
                            {tip.fix}
                          </p>
                          {tip.drill && (
                            <p className="text-xs text-muted-foreground">
                              <span className="text-[oklch(0.60_0.22_250)] font-medium">Drill: </span>
                              {tip.drill}
                            </p>
                          )}
                          {/* ExRx Reference Links */}
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {tip.exrxUrl && (
                              <a
                                href={tip.exrxUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-medium text-cyan-400 transition-all hover:bg-cyan-500/20 hover:border-cyan-500/50"
                              >
                                <BookOpen size={10} />
                                {tip.exrxExercise ?? "ExRx Reference"}
                                <ExternalLink size={9} />
                              </a>
                            )}
                            <Link href="/exrx">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/40 transition-all hover:border-white/20 hover:text-white/60 cursor-pointer">
                                <Database size={9} />
                                Exercise DB
                              </span>
                            </Link>
                            <Link href="/biomechanics">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/40 transition-all hover:border-white/20 hover:text-white/60 cursor-pointer">
                                <Activity size={9} />
                                Biomechanics
                              </span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Symmetry Analysis */}
            {symmetryAnalysis && (
              <SymmetryAnalysis data={symmetryAnalysis} />
            )}

            {/* Actions */}
            <div className="flex gap-4">
              <Link href="/analyze" className="flex-1">
                <Button className="w-full bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold glow-orange">
                  <Zap className="w-4 h-4 mr-2" />
                  Analyze Another Video
                </Button>
              </Link>
              <Link href="/history">
                <Button variant="outline" className="border-white/15 hover:bg-white/5">
                  View History
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Missing import
function Brain({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-1.07-4.58A3 3 0 0 1 4.5 9.5a3 3 0 0 1 1.5-2.6 2.5 2.5 0 0 1 3.5-4.4z" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 1.07-4.58A3 3 0 0 0 19.5 9.5a3 3 0 0 0-1.5-2.6 2.5 2.5 0 0 0-3.5-4.4z" />
    </svg>
  );
}
