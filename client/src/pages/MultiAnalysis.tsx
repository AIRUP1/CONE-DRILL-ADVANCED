import { useState, useRef, createRef } from "react";
import {
  Upload, Plus, X, Play, BarChart2, Zap, Activity,
  ChevronRight, AlertCircle, CheckCircle, Loader2, LayoutGrid,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import SyncedVideoPlayer, { type SyncedVideoHandle } from "@/components/SyncedVideoPlayer";
import MasterPlaybackBar from "@/components/MasterPlaybackBar";
import { useSyncedPlayback } from "@/hooks/useSyncedPlayback";
import { COMBINE_DRILLS, SPRINT_MOVEMENTS } from "@shared/referenceLibrary";

// ─── Types ────────────────────────────────────────────────────────────────────

type SlotStatus = "empty" | "loaded" | "analyzing" | "done" | "error";

type AnalysisSlot = {
  id: string;
  file: File | null;
  preview: string | null;
  sport: string;
  movementType: string;
  status: SlotStatus;
  analysisId: string | null;
  formScore: number | null;
  symmetryScore: number | null;
  phases: Array<{ name: string; score: number; duration: number }>;
  topIssues: string[];
  error: string | null;
};

const SPORTS = ["Running", "Catching", "Cone Drills", "Sprint", "NFL Combine"];
const MOVEMENT_TYPES: Record<string, string[]> = {
  Running: ["Sprint", "Distance", "Hurdles", "Relay"],
  Catching: ["Wide Receiver", "Tight End", "Defensive Back", "General"],
  "Cone Drills": ["5-10-5", "T-Drill", "L-Drill", "Box Drill", "Illinois Agility"],
  Sprint: [...SPRINT_MOVEMENTS],
  "NFL Combine": COMBINE_DRILLS.filter((d) => d.official).map((d) => d.movementType),
};

const SCORE_COLOR = (score: number) => {
  if (score >= 85) return "text-green-400";
  if (score >= 70) return "text-yellow-400";
  if (score >= 55) return "text-orange-400";
  return "text-red-400";
};

const SCORE_BG = (score: number) => {
  if (score >= 85) return "from-green-500/20 to-green-500/5 border-green-500/30";
  if (score >= 70) return "from-yellow-500/20 to-yellow-500/5 border-yellow-500/30";
  if (score >= 55) return "from-orange-500/20 to-orange-500/5 border-orange-500/30";
  return "from-red-500/20 to-red-500/5 border-red-500/30";
};

function createSlot(id: string): AnalysisSlot {
  return {
    id, file: null, preview: null, sport: "Running", movementType: "Sprint",
    status: "empty", analysisId: null, formScore: null, symmetryScore: null,
    phases: [], topIssues: [], error: null,
  };
}

// ─── Slot Card ────────────────────────────────────────────────────────────────

function SlotCard({
  slot, index, videoRef,
  onFileSelect, onSportChange, onMovementChange, onRemoveFile, onRemoveSlot,
  canRemoveSlot, isPlaying, onDurationReady,
}: {
  slot: AnalysisSlot;
  index: number;
  videoRef: React.RefObject<SyncedVideoHandle | null>;
  onFileSelect: (id: string, file: File) => void;
  onSportChange: (id: string, sport: string) => void;
  onMovementChange: (id: string, movement: string) => void;
  onRemoveFile: (id: string) => void;
  onRemoveSlot: (id: string) => void;
  canRemoveSlot: boolean;
  isPlaying: boolean;
  onDurationReady: (duration: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.type.startsWith("video/") || file.type.startsWith("image/"))) {
      onFileSelect(slot.id, file);
    }
  };

  const ACCENTS = [
    "border-orange-500/30 shadow-[0_0_20px_rgba(255,107,0,0.08)]",
    "border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.08)]",
    "border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.08)]",
    "border-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.08)]",
  ];

  return (
    <div className={`relative bg-[#0d1117] border rounded-2xl overflow-hidden transition-all duration-300 ${
      slot.status === "done" ? ACCENTS[index % ACCENTS.length]
      : slot.status === "error" ? "border-red-500/30"
      : slot.status === "analyzing" ? "border-orange-500/40 shadow-[0_0_20px_rgba(255,107,0,0.1)] animate-pulse"
      : "border-white/10 hover:border-white/20"
    }`}>
      {/* Slot header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 text-xs font-bold">
            {index + 1}
          </div>
          <span className="text-white text-sm font-semibold">Video {index + 1}</span>
          {slot.status === "done" && <CheckCircle className="w-4 h-4 text-green-400" />}
          {slot.status === "analyzing" && <Loader2 className="w-4 h-4 text-orange-400 animate-spin" />}
          {slot.status === "error" && <AlertCircle className="w-4 h-4 text-red-400" />}
        </div>
        {canRemoveSlot && (
          <button onClick={() => onRemoveSlot(slot.id)} className="text-gray-500 hover:text-red-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Upload zone or SyncedVideoPlayer */}
      {slot.status === "empty" ? (
        <div className="p-4" onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} onClick={() => inputRef.current?.click()}>
          <div className="aspect-video rounded-lg border-2 border-dashed border-white/10 hover:border-orange-500/30 transition-colors flex flex-col items-center justify-center gap-2 bg-white/2 cursor-pointer">
            <Upload className="w-8 h-8 text-gray-600" />
            <p className="text-gray-500 text-xs text-center">Drop video/photo here<br />or click to browse</p>
          </div>
          <input ref={inputRef} type="file" accept="video/*,image/*" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onFileSelect(slot.id, f); }} />
        </div>
      ) : slot.status === "loaded" && slot.preview ? (
        <div className="p-4">
          {/* Use SyncedVideoPlayer for video files; plain img for photos */}
          {slot.file?.type.startsWith("video/") ? (
            <SyncedVideoPlayer
              ref={videoRef}
              src={slot.preview}
              label={`Video ${index + 1}`}
              index={index}
              isPlaying={isPlaying}
              onDurationReady={onDurationReady}
              className="w-full"
            />
          ) : (
            <div className="aspect-video rounded-lg overflow-hidden bg-black mb-3">
              <img src={slot.preview} alt="preview" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex items-center justify-between mt-2">
            <div>
              <p className="text-white text-xs font-medium truncate max-w-[180px]">{slot.file?.name}</p>
              <p className="text-gray-500 text-xs">{((slot.file?.size ?? 0) / 1024 / 1024).toFixed(1)} MB</p>
            </div>
            <button onClick={() => onRemoveFile(slot.id)} className="text-gray-500 hover:text-red-400 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : slot.status === "analyzing" ? (
        <div className="p-6 flex flex-col items-center justify-center gap-3">
          {/* Keep the SyncedVideoPlayer visible during analysis so sync still works */}
          {slot.preview && slot.file?.type.startsWith("video/") && (
            <SyncedVideoPlayer
              ref={videoRef}
              src={slot.preview}
              label={`Video ${index + 1}`}
              index={index}
              isPlaying={isPlaying}
              onDurationReady={onDurationReady}
              className="w-full mb-3"
            />
          )}
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-2 border-orange-500/20" />
            <div className="absolute inset-0 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
            <Zap className="absolute inset-0 m-auto w-6 h-6 text-orange-400" />
          </div>
          <p className="text-orange-400 text-sm font-medium">Analyzing movement...</p>
          <p className="text-gray-500 text-xs">YOLO11 + MediaPipe + AI</p>
        </div>
      ) : slot.status === "done" && slot.formScore !== null ? (
        <div className={`p-4 bg-gradient-to-b ${SCORE_BG(slot.formScore)}`}>
          {/* Keep video player visible in done state */}
          {slot.preview && slot.file?.type.startsWith("video/") && (
            <div className="mb-4">
              <SyncedVideoPlayer
                ref={videoRef}
                src={slot.preview}
                label={`Video ${index + 1}`}
                index={index}
                isPlaying={isPlaying}
                onDurationReady={onDurationReady}
                className="w-full"
              />
            </div>
          )}

          {/* Scores */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Form Score</p>
              <div className={`text-4xl font-black ${SCORE_COLOR(slot.formScore)}`}>{slot.formScore}</div>
            </div>
            {slot.symmetryScore !== null && (
              <div className="text-right">
                <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Symmetry</p>
                <div className={`text-4xl font-black ${SCORE_COLOR(slot.symmetryScore)}`}>{slot.symmetryScore}</div>
              </div>
            )}
          </div>

          {slot.phases.length > 0 && (
            <div className="space-y-2 mb-4">
              {slot.phases.slice(0, 3).map((phase) => (
                <div key={phase.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{phase.name}</span>
                    <span className={SCORE_COLOR(phase.score)}>{phase.score}</span>
                  </div>
                  <Progress value={phase.score} className="h-1.5" />
                </div>
              ))}
            </div>
          )}

          {slot.topIssues.length > 0 && (
            <div className="space-y-1 mb-4">
              {slot.topIssues.slice(0, 2).map((issue, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-gray-400">
                  <AlertCircle className="w-3 h-3 text-yellow-400 mt-0.5 shrink-0" />
                  <span className="line-clamp-1">{issue}</span>
                </div>
              ))}
            </div>
          )}

          <a href={`/results/${slot.analysisId}`}
            className="flex items-center justify-center gap-2 text-xs text-orange-400 hover:text-orange-300 transition-colors border border-orange-500/30 rounded-lg py-2">
            View Full Analysis <ChevronRight className="w-3 h-3" />
          </a>
        </div>
      ) : slot.status === "error" ? (
        <div className="p-4 text-center">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
          <p className="text-red-400 text-sm">{slot.error || "Analysis failed"}</p>
          <button onClick={() => onRemoveFile(slot.id)} className="mt-2 text-xs text-gray-400 hover:text-white transition-colors">
            Try again
          </button>
        </div>
      ) : null}

      {/* Sport/Movement selectors */}
      {(slot.status === "empty" || slot.status === "loaded") && (
        <div className="px-4 pb-4 grid grid-cols-2 gap-2">
          <div>
            <label className="text-gray-500 text-xs mb-1 block">Sport</label>
            <select value={slot.sport} onChange={(e) => onSportChange(slot.id, e.target.value)}
              className="w-full bg-[#1a1f2e] border border-white/10 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-orange-500/50">
              {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-500 text-xs mb-1 block">Movement</label>
            <select value={slot.movementType} onChange={(e) => onMovementChange(slot.id, e.target.value)}
              className="w-full bg-[#1a1f2e] border border-white/10 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-orange-500/50">
              {(MOVEMENT_TYPES[slot.sport] || []).map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Comparison Chart ─────────────────────────────────────────────────────────

function ComparisonChart({ slots }: { slots: AnalysisSlot[] }) {
  const done = slots.filter((s) => s.status === "done" && s.formScore !== null);
  if (done.length < 2) return null;

  const metrics = [
    { key: "formScore" as const, label: "Form Score" },
    { key: "symmetryScore" as const, label: "Symmetry" },
  ];

  return (
    <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-6 mt-8">
      <div className="flex items-center gap-2 mb-6">
        <BarChart2 className="w-5 h-5 text-orange-400" />
        <h2 className="text-white font-bold text-lg">Side-by-Side Comparison</h2>
        <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">{done.length} videos</Badge>
      </div>

      <div className="space-y-6">
        {metrics.map((metric) => (
          <div key={metric.key}>
            <p className="text-gray-400 text-sm mb-3">{metric.label}</p>
            <div className="space-y-2">
              {done.map((slot) => {
                const score = slot[metric.key] ?? 0;
                const best = Math.max(...done.map((s) => s[metric.key] ?? 0));
                const isBest = score === best && score > 0;
                return (
                  <div key={slot.id} className="flex items-center gap-3">
                    <div className="w-16 text-xs text-gray-400 shrink-0">Video {slots.indexOf(slot) + 1}</div>
                    <div className="flex-1 bg-white/5 rounded-full h-3 overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-700 ${isBest ? "bg-orange-500" : "bg-blue-500/60"}`}
                        style={{ width: `${score}%` }} />
                    </div>
                    <div className={`w-10 text-right text-sm font-bold ${SCORE_COLOR(score)}`}>{score}</div>
                    {isBest && <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">Best</Badge>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {done.some((s) => s.phases.length > 0) && (
        <div className="mt-6 pt-6 border-t border-white/5">
          <p className="text-gray-400 text-sm mb-4">Phase Breakdown Comparison</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500 border-b border-white/5">
                  <th className="text-left py-2 pr-4">Phase</th>
                  {done.map((s) => (
                    <th key={s.id} className="text-center py-2 px-3">Video {slots.indexOf(s) + 1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(done[0]?.phases || []).map((phase) => (
                  <tr key={phase.name} className="border-b border-white/5">
                    <td className="py-2 pr-4 text-gray-400">{phase.name}</td>
                    {done.map((s) => {
                      const p = s.phases.find((ph) => ph.name === phase.name);
                      const score = p?.score ?? 0;
                      return (
                        <td key={s.id} className={`text-center py-2 px-3 font-bold ${SCORE_COLOR(score)}`}>{score}</td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MultiAnalysis() {
  const { isAuthenticated } = useAuth();
  const [slots, setSlots] = useState<AnalysisSlot[]>([createSlot("1"), createSlot("2")]);

  const createMutation = trpc.analysis.create.useMutation();
  const utils = trpc.useUtils();

  // ── Sync playback ─────────────────────────────────────────────────────────────
  const {
    videoRefs,
    isPlaying,
    currentTime,
    duration,
    speed,
    togglePlay,
    seek,
    setSpeed,
    refreshDuration,
  } = useSyncedPlayback(slots.length);

  // Count how many slots have a video file loaded
  const videoSlots = slots.filter((s) => s.file?.type.startsWith("video/") && s.preview && s.status !== "empty");
  // Sync controls require at least 2 video slots to be meaningful
  const hasSyncableVideos = videoSlots.length >= 2;

  // ── Slot management ───────────────────────────────────────────────────────────

  const updateSlot = (id: string, updates: Partial<AnalysisSlot>) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const handleFileSelect = (id: string, file: File) => {
    const preview = URL.createObjectURL(file);
    updateSlot(id, { file, preview, status: "loaded" });
  };

  const handleRemoveFile = (id: string) => {
    updateSlot(id, { file: null, preview: null, status: "empty", formScore: null, symmetryScore: null, phases: [], topIssues: [], error: null, analysisId: null });
  };

  const handleAddSlot = () => {
    if (slots.length < 4) setSlots((prev) => [...prev, createSlot(Date.now().toString())]);
  };

  const handleRemoveSlot = (id: string) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  // ── Analysis ──────────────────────────────────────────────────────────────────

  const handleAnalyzeAll = async () => {
    if (!isAuthenticated) { window.location.href = getLoginUrl(); return; }

    const readySlots = slots.filter((s) => s.status === "loaded" && s.file);
    if (readySlots.length === 0) { toast.error("Please upload at least one video to analyze."); return; }

    readySlots.forEach((s) => updateSlot(s.id, { status: "analyzing" }));

    await Promise.allSettled(
      readySlots.map(async (slot) => {
        try {
          const file = slot.file!;

          // Step 1: Upload file to S3 via the upload endpoint
          const formData = new FormData();
          formData.append("video", file);
          formData.append("sport", slot.sport);
          formData.append("movementType", slot.movementType);

          const uploadResp = await fetch("/api/upload-video", { method: "POST", body: formData });
          if (!uploadResp.ok) throw new Error(`Upload failed: ${uploadResp.status}`);
          const uploadResult = await uploadResp.json() as { key: string; url: string };

          // Step 2: Create analysis record — server fetches from S3 for pose analysis
          const sportMap: Record<string, "running" | "catching" | "cone_drills" | "sprint" | "combine"> = {
            Running: "running", Catching: "catching", "Cone Drills": "cone_drills", Sprint: "sprint", "NFL Combine": "combine",
          };
          const result = await createMutation.mutateAsync({
            sport: sportMap[slot.sport] ?? "running",
            movementType: slot.movementType,
            videoKey: uploadResult.key,
            videoUrl: uploadResult.url,
          });

          const analysisId = result.id;
          let attempts = 0;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let pollResult: any = null;

          while (attempts < 20) {
            await new Promise((r) => setTimeout(r, 3000));
            try {
              const fetched = await utils.analysis.getById.fetch({ id: analysisId });
              if (fetched.analysis.status === "completed" && fetched.result) {
                pollResult = fetched as unknown as typeof pollResult;
                break;
              } else if (fetched.analysis.status === "failed") {
                throw new Error("Analysis failed on server");
              }
            } catch (pollErr) {
              if (pollErr instanceof Error && pollErr.message === "Analysis failed on server") throw pollErr;
            }
            attempts++;
          }

          const rawResult = (pollResult?.result as Record<string, unknown>) ?? {};
          const phases = (rawResult.phaseBreakdown as Array<{ name: string; score: number; duration: number }>) || [];
          const tips = (rawResult.coachingTips as Array<{ issue: string }>) || [];
          const symData = rawResult.symmetryAnalysis as { symmetryScore?: number } | null;

          updateSlot(slot.id, {
            status: "done",
            analysisId: analysisId.toString(),
            formScore: (rawResult.formScore as number) ?? null,
            symmetryScore: symData?.symmetryScore ?? null,
            phases,
            topIssues: tips.map((t) => t.issue),
          });
        } catch (err) {
          updateSlot(slot.id, { status: "error", error: err instanceof Error ? err.message : "Analysis failed" });
        }
      })
    );

    toast.success(`Analysis complete for ${readySlots.length} video${readySlots.length > 1 ? "s" : ""}`);
  };

  const readyCount = slots.filter((s) => s.status === "loaded").length;
  const doneCount = slots.filter((s) => s.status === "done").length;
  const analyzingCount = slots.filter((s) => s.status === "analyzing").length;

  return (
    <div className="min-h-screen bg-[#060a0f] text-white">
      {/* Page header */}
      <div className="relative border-b border-white/5 bg-gradient-to-b from-[#0d1117] to-[#060a0f]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,107,0,0.08),transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-2 text-orange-400 text-sm font-medium mb-3">
            <LayoutGrid className="w-4 h-4" />
            <span>MULTI-MOVEMENT ANALYSIS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3"
            style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em" }}>
            COMPARE <span className="text-orange-500">MULTIPLE MOVEMENTS</span>
          </h1>
          <p className="text-gray-400 text-base max-w-2xl mb-6">
            Upload 2–4 videos simultaneously and receive side-by-side AI biomechanical analysis.
            Use the synchronized playback controls to scrub all videos in lockstep.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Button onClick={handleAnalyzeAll} disabled={readyCount === 0 || analyzingCount > 0}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-[0_0_20px_rgba(255,107,0,0.3)] disabled:opacity-50">
              {analyzingCount > 0
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Analyzing {analyzingCount} video{analyzingCount > 1 ? "s" : ""}...</>
                : <><Zap className="w-4 h-4 mr-2" />Analyze {readyCount > 0 ? `${readyCount} Video${readyCount > 1 ? "s" : ""}` : "All"}</>
              }
            </Button>

            {slots.length < 4 && (
              <Button variant="outline" onClick={handleAddSlot} className="border-white/20 text-white hover:bg-white/5 rounded-xl">
                <Plus className="w-4 h-4 mr-2" />Add Video Slot
              </Button>
            )}

            {doneCount > 0 && (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <CheckCircle className="w-4 h-4" />
                {doneCount} analysis{doneCount > 1 ? "es" : ""} complete
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Video slot grid */}
        <div className={`grid gap-5 ${
          slots.length === 1 ? "grid-cols-1 max-w-md" :
          slots.length === 2 ? "grid-cols-1 sm:grid-cols-2" :
          slots.length === 3 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" :
          "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        }`}>
          {slots.map((slot, i) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              index={i}
              videoRef={videoRefs[i] as React.RefObject<SyncedVideoHandle | null>}
              onFileSelect={handleFileSelect}
              onSportChange={(id, sport) => updateSlot(id, { sport, movementType: MOVEMENT_TYPES[sport]?.[0] || "" })}
              onMovementChange={(id, movementType) => updateSlot(id, { movementType })}
              onRemoveFile={handleRemoveFile}
              onRemoveSlot={handleRemoveSlot}
              canRemoveSlot={slots.length > 1}
              isPlaying={isPlaying}
              onDurationReady={refreshDuration}
            />
          ))}
        </div>

        {/* ── Master Sync Playback Bar ─────────────────────────────────────────── */}
        <MasterPlaybackBar
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          speed={speed}
          videoCount={videoSlots.length}
          hasVideos={hasSyncableVideos}
          onTogglePlay={togglePlay}
          onSeek={seek}
          onSpeedChange={setSpeed}
          onSkipBack={() => seek(Math.max(0, currentTime - 5))}
          onSkipForward={() => seek(Math.min(duration, currentTime + 5))}
        />

        {/* Comparison chart */}
        <ComparisonChart slots={slots} />

        {/* Instructions */}
        {doneCount === 0 && analyzingCount === 0 && (
          <div className="mt-10 bg-[#0d1117] border border-white/5 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-orange-400" />
              How Multi-Movement Analysis Works
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[
                { step: "1", title: "Upload Videos", desc: "Add 2–4 videos or photos. Mix different sports, athletes, or sessions." },
                { step: "2", title: "Select Sport & Movement", desc: "Choose sport and movement type per slot so the AI tailors its analysis." },
                { step: "3", title: "Sync Playback", desc: "Use the master control bar to play, pause, scrub, and speed-control all videos simultaneously." },
                { step: "4", title: "Analyze & Compare", desc: "Run YOLO11 + MediaPipe + AI on all videos. Results appear side-by-side with a comparison chart." },
              ].map((item) => (
                <div key={item.step} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 font-bold text-sm shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold mb-1">{item.title}</p>
                    <p className="text-gray-500 text-xs leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
