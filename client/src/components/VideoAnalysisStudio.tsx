// ============================================================
// VideoAnalysisStudio
// Upload a training video -> AI analyzes movement patterns ->
// Returns: drill type, cone positions, coaching cues, key moments
// Also supports image frame analysis and copy-paste share link
// ============================================================

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, Video, Zap, Copy, Check, AlertCircle,
  ChevronDown, ChevronUp, Target, Activity,
  Clock, TrendingUp, MapPin, Camera, FileVideo,
  X, Play, BarChart3, MessageSquare
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

// --- Types ----------------------------------------------------
interface MovementPhase {
  phase: string;
  movement: string;
  description: string;
  timestamp: string;
}

interface ConePosition {
  label: string;
  x: number;
  y: number;
  order: number;
}

interface KeyMoment {
  timestamp: string;
  event: string;
  importance: "high" | "medium" | "low";
}

interface PerformanceMetrics {
  estimatedDistance: string;
  directionChanges: number;
  dominantMovement: string;
  intensityLevel: string;
}

interface DrillAnalysis {
  athleteSummary: string;
  movementBreakdown: MovementPhase[];
  detectedDrillType: string;
  detectedSport: string;
  conePositions: ConePosition[];
  keyMoments: KeyMoment[];
  coachingCues: string[];
  performanceMetrics: PerformanceMetrics;
}

interface VideoAnalysisStudioProps {
  onDrillDetected?: (drillName: string, cones: ConePosition[]) => void;
  shareUrl?: string;
}

// --- Movement color map ---------------------------------------
const MOVEMENT_COLORS: Record<string, string> = {
  Sprint: "#AAFF00",
  Backpedal: "#F59E0B",
  Shuffle: "#3B82F6",
  Crossover: "#8B5CF6",
  Carioca: "#EC4899",
  "Drop Step": "#14B8A6",
  Cut: "#F97316",
  Deceleration: "#EF4444",
  Acceleration: "#22C55E",
};

const IMPORTANCE_COLORS = {
  high: "#EF4444",
  medium: "#F59E0B",
  low: "#6B7280",
};

// --- Mini cone diagram from analysis -------------------------
function ConeDiagramPreview({ cones }: { cones: ConePosition[] }) {
  if (!cones.length) return null;
  return (
    <div
      className="relative rounded-sm overflow-hidden"
      style={{
        width: "100%",
        paddingBottom: "60%",
        background: "rgba(20,30,15,0.9)",
        border: "1px solid rgba(170,255,0,0.15)",
      }}
    >
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 100 60"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Field grid */}
        <defs>
          <pattern id="vgrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.3" />
          </pattern>
        </defs>
        <rect width="100" height="60" fill="url(#vgrid)" />

        {/* Path lines */}
        {cones.length > 1 && (
          <polyline
            points={cones
              .sort((a, b) => a.order - b.order)
              .map((c) => `${c.x},${c.y * 0.6}`)
              .join(" ")}
            fill="none"
            stroke="#AAFF00"
            strokeWidth="0.8"
            strokeDasharray="2,1"
            opacity="0.6"
          />
        )}

        {/* Cones */}
        {cones.map((cone, i) => (
          <g key={i}>
            <polygon
              points={`${cone.x},${cone.y * 0.6 - 2.5} ${cone.x - 1.8},${cone.y * 0.6 + 1.5} ${cone.x + 1.8},${cone.y * 0.6 + 1.5}`}
              fill="#F97316"
              stroke="#FF6B00"
              strokeWidth="0.3"
            />
            <text
              x={cone.x}
              y={cone.y * 0.6 + 5}
              textAnchor="middle"
              fontSize="3"
              fill="rgba(255,255,255,0.6)"
              fontFamily="monospace"
            >
              {cone.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// --- Main Component -------------------------------------------
export default function VideoAnalysisStudio({
  onDrillDetected,
  shareUrl,
}: VideoAnalysisStudioProps) {
  const [dragOver, setDragOver] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [context, setContext] = useState("");
  const [analysis, setAnalysis] = useState<DrillAnalysis | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>("summary");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.video.uploadAndSave.useMutation();
  const analyzeMutation = trpc.video.analyzeVideo.useMutation();

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("video/")) {
      toast.error("Please upload a video file (MP4, WebM, MOV, AVI)");
      return;
    }
    if (file.size > 120 * 1024 * 1024) {
      toast.error("Video must be under 120MB");
      return;
    }
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
    setAnalysis(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleAnalyze = async () => {
    if (!videoFile) return;

    try {
      // Step 1: Read file as base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1]); // strip data URL prefix
        };
        reader.onerror = reject;
        reader.readAsDataURL(videoFile);
      });

      toast.info("Uploading video...");

      // Step 2: Upload to S3 + save to SQL
      const uploadResult = await uploadMutation.mutateAsync({
        base64Data,
        mimeType: videoFile.type,
        fileName: videoFile.name,
        title: videoFile.name.replace(/\.[^.]+$/, "") || "Training Video",
      });
      const videoUrl = uploadResult.video?.videoUrl ?? "";

      toast.info("Analyzing movements with AI...");

      // Step 3: Analyze with AI
      const mimeType = (
        ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"].includes(videoFile.type)
          ? videoFile.type
          : "video/mp4"
      ) as "video/mp4" | "video/webm" | "video/quicktime" | "video/x-msvideo";

      const result = await analyzeMutation.mutateAsync({
        videoUrl,
        mimeType,
        context: context.trim() || undefined,
      });

      setAnalysis(result.analysis as DrillAnalysis);
      setExpandedSection("summary");
      toast.success("Analysis complete!");

      // Notify parent of detected drill
      if (onDrillDetected && result.analysis.conePositions?.length) {
        onDrillDetected(
          result.analysis.detectedDrillType,
          result.analysis.conePositions as ConePosition[]
        );
      }
    } catch (err) {
      console.error(err);
      toast.error("Analysis failed. Please try again with a shorter video.");
    }
  };

  const handleCopyAnalysis = () => {
    if (!analysis) return;
    const text = [
      `DRILL ANALYSIS REPORT`,
      `Detected Drill: ${analysis.detectedDrillType}`,
      `Sport: ${analysis.detectedSport}`,
      ``,
      `ATHLETE SUMMARY`,
      analysis.athleteSummary,
      ``,
      `PERFORMANCE METRICS`,
      `* Distance: ${analysis.performanceMetrics.estimatedDistance}`,
      `* Direction Changes: ${analysis.performanceMetrics.directionChanges}`,
      `* Dominant Movement: ${analysis.performanceMetrics.dominantMovement}`,
      `* Intensity: ${analysis.performanceMetrics.intensityLevel}`,
      ``,
      `COACHING CUES`,
      ...analysis.coachingCues.map((c, i) => `${i + 1}. ${c}`),
      ``,
      `MOVEMENT BREAKDOWN`,
      ...analysis.movementBreakdown.map(
        (m) => `[${m.timestamp}] ${m.phase} -- ${m.movement}: ${m.description}`
      ),
    ].join("\n");

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      toast.success("Analysis copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleCopyLink = () => {
    const url = shareUrl || window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setLinkCopied(true);
      toast.success("Share link copied!");
      setTimeout(() => setLinkCopied(false), 2500);
    });
  };

  const isLoading = uploadMutation.isPending || analyzeMutation.isPending;

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  // --- Render ------------------------------------------------
  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ background: "rgba(10,13,18,0.98)" }}
    >
      {/* Header */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-4 py-2.5 border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-sm flex items-center justify-center"
            style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)" }}
          >
            <Video size={12} style={{ color: "#8B5CF6" }} />
          </div>
          <span
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: "13px",
              color: "#8B5CF6",
            }}
          >
            Video Analysis Studio
          </span>
        </div>

        {/* Share link button */}
        <button
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs transition-all"
          style={{
            border: `1px solid ${linkCopied ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.12)"}`,
            color: linkCopied ? "#AAFF00" : "rgba(255,255,255,0.5)",
            background: linkCopied ? "rgba(170,255,0,0.08)" : "transparent",
            fontFamily: "Barlow Condensed, sans-serif",
            fontWeight: 700,
          }}
          title="Copy shareable link"
        >
          {linkCopied ? <Check size={11} /> : <Copy size={11} />}
          {linkCopied ? "Copied!" : "Share Link"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Upload zone */}
        <div className="p-3">
          <div
            className="relative rounded-sm transition-all cursor-pointer"
            style={{
              border: `2px dashed ${dragOver ? "rgba(139,92,246,0.6)" : videoFile ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.1)"}`,
              background: dragOver
                ? "rgba(139,92,246,0.08)"
                : videoFile
                ? "rgba(139,92,246,0.04)"
                : "rgba(255,255,255,0.02)",
              minHeight: videoFile ? "auto" : "120px",
            }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !videoFile && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />

            {!videoFile ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)" }}
                >
                  <Upload size={18} style={{ color: "#8B5CF6" }} />
                </div>
                <p className="text-xs text-center" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Drop training video here or{" "}
                  <span style={{ color: "#8B5CF6" }}>browse</span>
                </p>
                <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>
                  MP4, WebM, MOV, AVI . Max 120MB
                </p>
              </div>
            ) : (
              <div className="p-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-sm flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(139,92,246,0.15)" }}
                  >
                    <FileVideo size={14} style={{ color: "#8B5CF6" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.8)" }}>
                      {videoFile.name}
                    </p>
                    <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>
                      {(videoFile.size / 1024 / 1024).toFixed(1)} MB . {videoFile.type}
                    </p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setVideoFile(null); setVideoPreviewUrl(null); setAnalysis(null); }}
                    className="p-1 rounded-sm hover:bg-white/10"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    <X size={12} />
                  </button>
                </div>
                {videoPreviewUrl && (
                  <video
                    src={videoPreviewUrl}
                    controls
                    className="w-full mt-2 rounded-sm"
                    style={{ maxHeight: "120px", background: "#000" }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Context input */}
          <div className="mt-2">
            <input
              type="text"
              placeholder="Optional: describe the drill (e.g. '5-10-5 shuttle, football')"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className="w-full px-3 py-1.5 rounded-sm text-xs bg-transparent outline-none"
              style={{
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.7)",
                fontFamily: "Inter, sans-serif",
              }}
            />
          </div>

          {/* Analyze button */}
          <motion.button
            onClick={handleAnalyze}
            disabled={!videoFile || isLoading}
            className="w-full mt-2 flex items-center justify-center gap-2 py-2 rounded-sm text-sm font-bold disabled:opacity-40 transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              background: isLoading ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.15)",
              border: `1px solid ${isLoading ? "rgba(139,92,246,0.5)" : "rgba(139,92,246,0.35)"}`,
              color: "#8B5CF6",
              boxShadow: "0 0 12px rgba(139,92,246,0.15)",
            }}
            whileTap={{ scale: 0.98 }}
          >
            {isLoading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Zap size={14} />
                </motion.div>
                {uploadMutation.isPending ? "Uploading..." : "Analyzing Movements..."}
              </>
            ) : (
              <>
                <Activity size={14} />
                Analyze Video
              </>
            )}
          </motion.button>

          {/* Error display */}
          {(uploadMutation.isError || analyzeMutation.isError) && (
            <div
              className="mt-2 flex items-start gap-2 p-2 rounded-sm text-xs"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#EF4444" }}
            >
              <AlertCircle size={12} className="flex-shrink-0 mt-0.5" />
              <span>Analysis failed. Ensure the video is under 120MB and in a supported format.</span>
            </div>
          )}
        </div>

        {/* Analysis Results */}
        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-3 pb-3 space-y-2"
            >
              {/* Detected drill badge */}
              <div
                className="flex items-center justify-between p-2.5 rounded-sm"
                style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)" }}
              >
                <div>
                  <p className="text-[10px] uppercase tracking-widest" style={{ color: "rgba(139,92,246,0.7)", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700 }}>
                    Detected Drill
                  </p>
                  <p className="text-sm font-bold mt-0.5" style={{ color: "#8B5CF6", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 800, letterSpacing: "0.04em" }}>
                    {analysis.detectedDrillType}
                  </p>
                  <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>{analysis.detectedSport}</p>
                </div>
                <button
                  onClick={handleCopyAnalysis}
                  className="flex items-center gap-1 px-2 py-1 rounded-sm text-[10px] transition-all"
                  style={{
                    border: `1px solid ${copied ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.1)"}`,
                    color: copied ? "#AAFF00" : "rgba(255,255,255,0.4)",
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                  }}
                >
                  {copied ? <Check size={10} /> : <Copy size={10} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              {/* Metrics row */}
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: "Distance", value: analysis.performanceMetrics.estimatedDistance, icon: <MapPin size={10} />, color: "#AAFF00" },
                  { label: "Cuts", value: String(analysis.performanceMetrics.directionChanges), icon: <Target size={10} />, color: "#F59E0B" },
                  { label: "Intensity", value: analysis.performanceMetrics.intensityLevel, icon: <TrendingUp size={10} />, color: "#EF4444" },
                  { label: "Top Move", value: analysis.performanceMetrics.dominantMovement, icon: <Activity size={10} />, color: "#3B82F6" },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="p-2 rounded-sm"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div className="flex items-center gap-1 mb-0.5" style={{ color: m.color }}>
                      {m.icon}
                      <span className="text-[9px] uppercase tracking-widest" style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700 }}>{m.label}</span>
                    </div>
                    <p className="text-xs font-bold truncate" style={{ color: "rgba(255,255,255,0.85)" }}>{m.value}</p>
                  </div>
                ))}
              </div>

              {/* Cone diagram */}
              {analysis.conePositions.length > 0 && (
                <div>
                  <p className="text-[9px] uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700 }}>
                    Detected Cone Layout
                  </p>
                  <ConeDiagramPreview cones={analysis.conePositions} />
                  {onDrillDetected && (
                    <button
                      onClick={() => onDrillDetected(analysis.detectedDrillType, analysis.conePositions)}
                      className="w-full mt-1.5 py-1 rounded-sm text-[10px] transition-all"
                      style={{
                        border: "1px solid rgba(170,255,0,0.25)",
                        color: "#AAFF00",
                        background: "rgba(170,255,0,0.06)",
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                      }}
                    >
                      ↗ Apply to Field Canvas
                    </button>
                  )}
                </div>
              )}

              {/* Collapsible sections */}
              {[
                {
                  id: "summary",
                  label: "Athlete Summary",
                  icon: <MessageSquare size={11} />,
                  content: (
                    <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                      {analysis.athleteSummary}
                    </p>
                  ),
                },
                {
                  id: "movements",
                  label: `Movement Breakdown (${analysis.movementBreakdown.length})`,
                  icon: <Activity size={11} />,
                  content: (
                    <div className="space-y-1.5">
                      {analysis.movementBreakdown.map((m, i) => (
                        <div
                          key={i}
                          className="flex gap-2 p-2 rounded-sm"
                          style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}
                        >
                          <div
                            className="flex-shrink-0 w-1 rounded-full"
                            style={{ background: MOVEMENT_COLORS[m.movement] ?? "#6B7280" }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span
                                className="text-[9px] px-1.5 py-0.5 rounded-sm"
                                style={{
                                  background: `${MOVEMENT_COLORS[m.movement] ?? "#6B7280"}20`,
                                  color: MOVEMENT_COLORS[m.movement] ?? "#6B7280",
                                  fontFamily: "Barlow Condensed, sans-serif",
                                  fontWeight: 700,
                                  textTransform: "uppercase",
                                }}
                              >
                                {m.movement}
                              </span>
                              <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                                <Clock size={8} className="inline mr-0.5" />{m.timestamp}
                              </span>
                            </div>
                            <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                              <span style={{ color: "rgba(255,255,255,0.7)" }}>{m.phase}</span> -- {m.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  id: "coaching",
                  label: `Coaching Cues (${analysis.coachingCues.length})`,
                  icon: <Target size={11} />,
                  content: (
                    <div className="space-y-1">
                      {analysis.coachingCues.map((cue, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 text-xs"
                          style={{ color: "rgba(255,255,255,0.65)" }}
                        >
                          <span
                            className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5"
                            style={{ background: "rgba(170,255,0,0.12)", color: "#AAFF00" }}
                          >
                            {i + 1}
                          </span>
                          {cue}
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  id: "moments",
                  label: `Key Moments (${analysis.keyMoments.length})`,
                  icon: <BarChart3 size={11} />,
                  content: (
                    <div className="space-y-1">
                      {analysis.keyMoments.map((m, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-[10px]"
                        >
                          <span
                            className="flex-shrink-0 w-1.5 h-1.5 rounded-full"
                            style={{ background: IMPORTANCE_COLORS[m.importance] }}
                          />
                          <span style={{ color: "rgba(255,255,255,0.35)" }}>{m.timestamp}</span>
                          <span style={{ color: "rgba(255,255,255,0.65)" }}>{m.event}</span>
                        </div>
                      ))}
                    </div>
                  ),
                },
              ].map((section) => (
                <div
                  key={section.id}
                  className="rounded-sm overflow-hidden"
                  style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between px-3 py-2 transition-all hover:bg-white/5"
                    style={{ background: "rgba(255,255,255,0.02)" }}
                  >
                    <div className="flex items-center gap-1.5" style={{ color: "rgba(255,255,255,0.6)" }}>
                      {section.icon}
                      <span
                        className="text-[10px]"
                        style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}
                      >
                        {section.label}
                      </span>
                    </div>
                    {expandedSection === section.id
                      ? <ChevronUp size={12} style={{ color: "rgba(255,255,255,0.3)" }} />
                      : <ChevronDown size={12} style={{ color: "rgba(255,255,255,0.3)" }} />}
                  </button>
                  <AnimatePresence>
                    {expandedSection === section.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden"
                      >
                        <div className="px-3 py-2 border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                          {section.content}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!analysis && !isLoading && !videoFile && (
          <div className="px-3 pb-4">
            <div
              className="rounded-sm p-3"
              style={{ background: "rgba(139,92,246,0.04)", border: "1px solid rgba(139,92,246,0.1)" }}
            >
              <p
                className="text-[10px] uppercase tracking-widest mb-2"
                style={{ color: "rgba(139,92,246,0.6)", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700 }}
              >
                What the AI detects
              </p>
              {[
                { icon: <Activity size={10} />, text: "Sprint, shuffle, backpedal, cut patterns" },
                { icon: <Target size={10} />, text: "Cone drill type & layout positions" },
                { icon: <MapPin size={10} />, text: "Direction changes & distance estimates" },
                { icon: <MessageSquare size={10} />, text: "Coaching cues & improvement points" },
                { icon: <Camera size={10} />, text: "Key moments & intensity level" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 mb-1.5 text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>
                  <span style={{ color: "rgba(139,92,246,0.6)" }}>{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
