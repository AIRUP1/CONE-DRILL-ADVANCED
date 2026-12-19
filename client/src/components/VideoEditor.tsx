import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Scissors,
  Type,
  Circle,
  ArrowRight,
  Download,
  Layers,
  Zap,
  Eye,
  EyeOff,
  Trash2,
  ChevronDown,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type OverlayType = "none" | "yolo" | "mediapipe" | "both";
type AnnotationTool = "arrow" | "circle" | "text" | null;

interface Annotation {
  id: string;
  tool: "arrow" | "circle" | "text";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  text?: string;
  color: string;
  timeMs: number;
}

interface VideoEditorProps {
  videoUrl: string;
  durationMs?: number;
  annotatedFrameUrl?: string | null;
  mediapipeFrameUrl?: string | null;
  onExport?: (editData: {
    trimStartMs: number;
    trimEndMs: number;
    playbackSpeed: number;
    overlayType: OverlayType;
    annotations: Annotation[];
    exportResolution: "720p" | "1080p" | "4k";
  }) => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2];
const ANNOTATION_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#ef4444", "#a855f7", "#ffffff"];

// ─── Component ────────────────────────────────────────────────────────────────

export default function VideoEditor({
  videoUrl,
  durationMs,
  annotatedFrameUrl,
  mediapipeFrameUrl,
  onExport,
}: VideoEditorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMs, setCurrentMs] = useState(0);
  const [totalMs, setTotalMs] = useState(durationMs ?? 0);
  const [trimStartMs, setTrimStartMs] = useState(0);
  const [trimEndMs, setTrimEndMs] = useState(durationMs ?? 0);
  const [speed, setSpeed] = useState(1);
  const [overlayType, setOverlayType] = useState<OverlayType>("none");
  const [showOverlayFrame, setShowOverlayFrame] = useState(false);
  const [activeTool, setActiveTool] = useState<AnnotationTool>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [annotationColor, setAnnotationColor] = useState("#f97316");
  const [exportResolution, setExportResolution] = useState<"720p" | "1080p" | "4k">("1080p");
  const [isExporting, setIsExporting] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isDraggingTrimStart, setIsDraggingTrimStart] = useState(false);
  const [isDraggingTrimEnd, setIsDraggingTrimEnd] = useState(false);

  // ── Sync video metadata ──────────────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onLoaded = () => {
      const dur = Math.round(video.duration * 1000);
      setTotalMs(dur);
      setTrimEndMs(dur);
    };
    const onTimeUpdate = () => {
      const ms = Math.round(video.currentTime * 1000);
      setCurrentMs(ms);
      // Loop within trim region
      if (ms >= trimEndMs) {
        video.currentTime = trimStartMs / 1000;
      }
    };
    const onEnded = () => setIsPlaying(false);

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
    };
  }, [trimStartMs, trimEndMs]);

  // ── Playback speed ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed]);

  // ── Play / pause ─────────────────────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      if (currentMs < trimStartMs || currentMs >= trimEndMs) {
        video.currentTime = trimStartMs / 1000;
      }
      video.play();
      setIsPlaying(true);
    }
  }, [isPlaying, currentMs, trimStartMs, trimEndMs]);

  // ── Seek ─────────────────────────────────────────────────────────────────────
  const seekTo = useCallback((ms: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = ms / 1000;
      setCurrentMs(ms);
    }
  }, []);

  // ── Timeline click seek ──────────────────────────────────────────────────────
  const handleTimelineClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isDraggingTrimStart || isDraggingTrimEnd) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      seekTo(Math.round(pct * totalMs));
    },
    [totalMs, seekTo, isDraggingTrimStart, isDraggingTrimEnd]
  );

  // ── Format time ──────────────────────────────────────────────────────────────
  const fmt = (ms: number) => {
    const s = ms / 1000;
    const m = Math.floor(s / 60);
    const sec = (s % 60).toFixed(1);
    return `${String(m).padStart(2, "0")}:${sec.padStart(4, "0")}`;
  };

  // ── Canvas annotation drawing ────────────────────────────────────────────────
  const drawAnnotations = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    canvas.width = video.clientWidth;
    canvas.height = video.clientHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const visibleAnnotations = annotations.filter(
      (a) => Math.abs(a.timeMs - currentMs) < 500
    );

    for (const ann of visibleAnnotations) {
      ctx.strokeStyle = ann.color;
      ctx.fillStyle = ann.color;
      ctx.lineWidth = 3;

      if (ann.tool === "circle") {
        ctx.beginPath();
        ctx.arc(ann.x * canvas.width, ann.y * canvas.height, 30, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ann.tool === "arrow" && ann.x2 !== undefined && ann.y2 !== undefined) {
        const x1 = ann.x * canvas.width;
        const y1 = ann.y * canvas.height;
        const x2 = ann.x2 * canvas.width;
        const y2 = ann.y2 * canvas.height;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        // Arrowhead
        const angle = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 15 * Math.cos(angle - 0.4), y2 - 15 * Math.sin(angle - 0.4));
        ctx.lineTo(x2 - 15 * Math.cos(angle + 0.4), y2 - 15 * Math.sin(angle + 0.4));
        ctx.closePath();
        ctx.fill();
      } else if (ann.tool === "text" && ann.text) {
        ctx.font = "bold 18px Inter, sans-serif";
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 6;
        ctx.fillText(ann.text, ann.x * canvas.width, ann.y * canvas.height);
        ctx.shadowBlur = 0;
      }
    }
  }, [annotations, currentMs]);

  useEffect(() => {
    drawAnnotations();
  }, [drawAnnotations]);

  // ── Canvas click for annotations ─────────────────────────────────────────────
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!activeTool) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      if (activeTool === "text") {
        const text = prompt("Enter annotation text:");
        if (!text) return;
        setAnnotations((prev) => [
          ...prev,
          { id: crypto.randomUUID(), tool: "text", x, y, text, color: annotationColor, timeMs: currentMs },
        ]);
      } else if (activeTool === "circle") {
        setAnnotations((prev) => [
          ...prev,
          { id: crypto.randomUUID(), tool: "circle", x, y, color: annotationColor, timeMs: currentMs },
        ]);
      } else if (activeTool === "arrow") {
        setAnnotations((prev) => [
          ...prev,
          { id: crypto.randomUUID(), tool: "arrow", x, y, x2: x + 0.1, y2: y + 0.05, color: annotationColor, timeMs: currentMs },
        ]);
      }
    },
    [activeTool, annotationColor, currentMs]
  );

  // ── Export ───────────────────────────────────────────────────────────────────
  const handleExport = async () => {
    setIsExporting(true);
    try {
      onExport?.({
        trimStartMs,
        trimEndMs,
        playbackSpeed: speed,
        overlayType,
        annotations,
        exportResolution,
      });
      toast.success("Edit saved!", {
        description: `Trim: ${fmt(trimStartMs)} → ${fmt(trimEndMs)} · ${speed}x · ${exportResolution.toUpperCase()}`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const trimPct = totalMs > 0 ? (trimStartMs / totalMs) * 100 : 0;
  const trimWidthPct = totalMs > 0 ? ((trimEndMs - trimStartMs) / totalMs) * 100 : 100;
  const playheadPct = totalMs > 0 ? (currentMs / totalMs) * 100 : 0;

  const overlayFrameUrl =
    overlayType === "yolo" || overlayType === "both"
      ? annotatedFrameUrl
      : overlayType === "mediapipe"
      ? mediapipeFrameUrl
      : null;

  return (
    <div className="flex flex-col bg-[oklch(0.08_0.01_280)] rounded-2xl border border-white/10 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 flex-wrap">
        <span className="text-xs font-bold tracking-widest text-white/40 uppercase mr-2">Studio</span>

        {/* Annotation tools */}
        {[
          { tool: "arrow" as AnnotationTool, icon: <ArrowRight className="w-3.5 h-3.5" />, label: "Arrow" },
          { tool: "circle" as AnnotationTool, icon: <Circle className="w-3.5 h-3.5" />, label: "Circle" },
          { tool: "text" as AnnotationTool, icon: <Type className="w-3.5 h-3.5" />, label: "Text" },
        ].map(({ tool, icon, label }) => (
          <button
            key={label}
            onClick={() => setActiveTool(activeTool === tool ? null : tool)}
            title={label}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTool === tool
                ? "bg-orange-500 text-white shadow-[0_0_8px_rgba(249,115,22,0.4)]"
                : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            {icon} {label}
          </button>
        ))}

        {/* Color picker */}
        <div className="flex items-center gap-1 ml-1">
          {ANNOTATION_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setAnnotationColor(c)}
              className={`w-5 h-5 rounded-full transition-transform ${annotationColor === c ? "scale-125 ring-2 ring-white/60" : "hover:scale-110"}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="flex-1" />

        {/* Overlay toggle */}
        <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
          {(["none", "yolo", "mediapipe", "both"] as OverlayType[]).map((o) => (
            <button
              key={o}
              onClick={() => setOverlayType(o)}
              className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all ${
                overlayType === o ? "bg-orange-500 text-white" : "text-white/40 hover:text-white"
              }`}
            >
              {o === "none" ? "Off" : o === "both" ? "Both" : o === "yolo" ? "YOLO" : "MP"}
            </button>
          ))}
        </div>

        {/* Show overlay frame */}
        {overlayFrameUrl && (
          <button
            onClick={() => setShowOverlayFrame((v) => !v)}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
            title="Toggle skeleton overlay"
          >
            {showOverlayFrame ? <Eye className="w-4 h-4 text-orange-400" /> : <EyeOff className="w-4 h-4 text-white/40" />}
          </button>
        )}

        {/* Clear annotations */}
        {annotations.length > 0 && (
          <button
            onClick={() => setAnnotations([])}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 flex items-center justify-center"
            title="Clear annotations"
          >
            <Trash2 className="w-4 h-4 text-white/40 hover:text-red-400" />
          </button>
        )}
      </div>

      {/* Video viewport */}
      <div className="relative bg-black flex items-center justify-center" style={{ minHeight: 320 }}>
        <video
          ref={videoRef}
          src={videoUrl}
          className="max-h-[420px] max-w-full object-contain"
          onClick={togglePlay}
          style={{ cursor: activeTool ? "crosshair" : "pointer" }}
        />

        {/* Skeleton overlay frame */}
        {showOverlayFrame && overlayFrameUrl && (
          <img
            src={overlayFrameUrl}
            alt="Skeleton overlay"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none opacity-80"
          />
        )}

        {/* Annotation canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-auto"
          style={{ cursor: activeTool ? "crosshair" : "default" }}
          onClick={handleCanvasClick}
        />

        {/* Play/pause overlay */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors"
          >
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Play className="w-6 h-6 text-white fill-white ml-1" />
            </div>
          </button>
        )}

        {/* Overlay badge */}
        {overlayType !== "none" && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-orange-500/80 text-white text-xs font-bold border-0">
              <Layers className="w-3 h-3 mr-1" />
              {overlayType === "both" ? "YOLO + MediaPipe" : overlayType === "yolo" ? "YOLO11" : "MediaPipe"}
            </Badge>
          </div>
        )}

        {/* Active tool indicator */}
        {activeTool && (
          <div className="absolute top-3 left-3">
            <Badge className="bg-orange-500/80 text-white text-xs font-bold border-0">
              {activeTool === "arrow" ? <ArrowRight className="w-3 h-3 mr-1" /> : activeTool === "circle" ? <Circle className="w-3 h-3 mr-1" /> : <Type className="w-3 h-3 mr-1" />}
              Click to annotate
            </Badge>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="px-4 pt-4 pb-2">
        {/* Time display */}
        <div className="flex items-center justify-between text-xs font-mono text-white/50 mb-2">
          <span>{fmt(currentMs)}</span>
          <span className="text-orange-400 font-bold">
            {fmt(trimStartMs)} → {fmt(trimEndMs)} ({fmt(trimEndMs - trimStartMs)})
          </span>
          <span>{fmt(totalMs)}</span>
        </div>

        {/* Timeline track */}
        <div
          ref={timelineRef}
          className="relative h-12 bg-white/5 rounded-lg cursor-pointer select-none overflow-hidden"
          onClick={handleTimelineClick}
        >
          {/* Trim region highlight */}
          <div
            className="absolute top-0 bottom-0 bg-orange-500/20 border-x-2 border-orange-500"
            style={{ left: `${trimPct}%`, width: `${trimWidthPct}%` }}
          />

          {/* Trim start handle */}
          <div
            className="absolute top-0 bottom-0 w-3 bg-orange-500 cursor-ew-resize flex items-center justify-center z-10 hover:bg-orange-400"
            style={{ left: `calc(${trimPct}% - 6px)` }}
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsDraggingTrimStart(true);
              const onMove = (ev: MouseEvent) => {
                const rect = timelineRef.current?.getBoundingClientRect();
                if (!rect) return;
                const pct = Math.max(0, Math.min((ev.clientX - rect.left) / rect.width, trimEndMs / totalMs - 0.01));
                setTrimStartMs(Math.round(pct * totalMs));
              };
              const onUp = () => {
                setIsDraggingTrimStart(false);
                window.removeEventListener("mousemove", onMove);
                window.removeEventListener("mouseup", onUp);
              };
              window.addEventListener("mousemove", onMove);
              window.addEventListener("mouseup", onUp);
            }}
          >
            <Scissors className="w-2.5 h-2.5 text-white" />
          </div>

          {/* Trim end handle */}
          <div
            className="absolute top-0 bottom-0 w-3 bg-orange-500 cursor-ew-resize flex items-center justify-center z-10 hover:bg-orange-400"
            style={{ left: `calc(${trimPct + trimWidthPct}% - 6px)` }}
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsDraggingTrimEnd(true);
              const onMove = (ev: MouseEvent) => {
                const rect = timelineRef.current?.getBoundingClientRect();
                if (!rect) return;
                const pct = Math.max(trimStartMs / totalMs + 0.01, Math.min((ev.clientX - rect.left) / rect.width, 1));
                setTrimEndMs(Math.round(pct * totalMs));
              };
              const onUp = () => {
                setIsDraggingTrimEnd(false);
                window.removeEventListener("mousemove", onMove);
                window.removeEventListener("mouseup", onUp);
              };
              window.addEventListener("mousemove", onMove);
              window.addEventListener("mouseup", onUp);
            }}
          >
            <Scissors className="w-2.5 h-2.5 text-white" />
          </div>

          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white z-20 pointer-events-none"
            style={{ left: `${playheadPct}%` }}
          >
            <div className="w-3 h-3 rounded-full bg-white -translate-x-1 -translate-y-0.5" />
          </div>

          {/* Annotation markers */}
          {annotations.map((ann) => (
            <div
              key={ann.id}
              className="absolute top-1 w-1 h-2 rounded-full z-10"
              style={{
                left: `${(ann.timeMs / totalMs) * 100}%`,
                backgroundColor: ann.color,
              }}
            />
          ))}
        </div>
      </div>

      {/* Playback controls */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-white/10">
        {/* Transport */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => seekTo(trimStartMs)}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
          >
            <SkipBack className="w-4 h-4 text-white/70" />
          </button>
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full bg-orange-500 hover:bg-orange-600 flex items-center justify-center shadow-[0_0_12px_rgba(249,115,22,0.4)] transition-all active:scale-95"
          >
            {isPlaying ? <Pause className="w-4 h-4 text-white fill-white" /> : <Play className="w-4 h-4 text-white fill-white ml-0.5" />}
          </button>
          <button
            onClick={() => seekTo(trimEndMs)}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
          >
            <SkipForward className="w-4 h-4 text-white/70" />
          </button>
        </div>

        {/* Speed */}
        <div className="relative">
          <button
            onClick={() => setShowSpeedMenu((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-sm font-bold transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-orange-400" />
            {speed}x
            <ChevronDown className="w-3 h-3 text-white/40" />
          </button>
          {showSpeedMenu && (
            <div className="absolute bottom-full mb-1 left-0 bg-[oklch(0.12_0.02_280)] border border-white/10 rounded-lg overflow-hidden shadow-xl z-20">
              {SPEED_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => { setSpeed(s); setShowSpeedMenu(false); }}
                  className={`block w-full px-4 py-2 text-sm text-left font-semibold transition-colors ${
                    speed === s ? "bg-orange-500 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Export controls */}
        <div className="flex items-center gap-2">
          {/* Export resolution */}
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
            {(["720p", "1080p", "4k"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setExportResolution(r)}
                className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all ${
                  exportResolution === r ? "bg-orange-500 text-white" : "text-white/40 hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-4"
          >
            {isExporting ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Download className="w-3.5 h-3.5" /> Save Edit
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Annotation list */}
      {annotations.length > 0 && (
        <div className="px-4 pb-3 border-t border-white/5">
          <p className="text-xs text-white/30 font-semibold uppercase tracking-wider mt-2 mb-1.5">
            Annotations ({annotations.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {annotations.map((ann) => (
              <div
                key={ann.id}
                className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 text-xs text-white/60"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ann.color }} />
                <span className="capitalize">{ann.tool}</span>
                <span className="text-white/30">@{fmt(ann.timeMs)}</span>
                <button
                  onClick={() => setAnnotations((prev) => prev.filter((a) => a.id !== ann.id))}
                  className="text-white/30 hover:text-red-400 ml-0.5"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
