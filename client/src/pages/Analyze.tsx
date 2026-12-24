import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import {
  Activity,
  CheckCircle2,
  ChevronRight,
  FileVideo,
  Loader2,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import CaptureStudio from "@/components/CaptureStudio";
import { Camera } from "lucide-react";
import BuilderLink from "@/components/BuilderLink";
import { COMBINE_DRILLS, SPRINT_MOVEMENTS } from "@shared/referenceLibrary";

const SPORTS = [
  {
    id: "running",
    label: "Running",
    icon: "🏃",
    description: "Stride mechanics, posture, cadence, foot strike analysis",
    movements: ["Sprint Form", "Distance Running", "Acceleration Phase", "Deceleration Phase"],
  },
  {
    id: "catching",
    label: "Catching",
    icon: "🏈",
    description: "Hand positioning, body alignment, absorption mechanics",
    movements: ["High Ball Catch", "Low Ball Catch", "Over-the-Shoulder", "Contested Catch"],
  },
  {
    id: "cone_drills",
    label: "Cone Drills",
    icon: "🔶",
    description: "Agility, change of direction, lateral speed, footwork",
    movements: ["5-10-5 Shuttle", "T-Drill", "L-Drill", "Box Drill", "Illinois Agility"],
  },
  {
    id: "sprint",
    label: "Straight-Line Sprint",
    icon: "⚡",
    description: "100 m / 40-yd technique: drive phase, max velocity, step frequency (elite race film or your own)",
    movements: [...SPRINT_MOVEMENTS],
  },
  {
    id: "combine",
    label: "NFL Combine Drills",
    icon: "🏟️",
    description: "40-yd dash, 5-10-5 shuttle, 3-cone, vertical jump, broad jump",
    movements: COMBINE_DRILLS.filter((d) => d.official).map((d) => d.movementType),
  },
] as const;

type SportId = (typeof SPORTS)[number]["id"];

const ACCEPTED_TYPES = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/avi", "video/webm", "image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 500; // 4K files can be large

export default function Analyze() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();

  const [selectedSport, setSelectedSport] = useState<SportId | null>(null);
  const [selectedMovement, setSelectedMovement] = useState<string | null>(null);
  // Calibration: without it, speed/distance are reported as "not measurable" (by design).
  const [pxPerM, setPxPerM] = useState<string>("");
  const [cameraStatic, setCameraStatic] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [showCaptureStudio, setShowCaptureStudio] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createAnalysis = trpc.analysis.create.useMutation({
    onSuccess: (data) => {
      toast.success("Analysis started!", { description: "Redirecting to your results..." });
      navigate(`/results/${data.id}`);
    },
    onError: (err) => {
      toast.error("Analysis failed", { description: err.message });
      setUploading(false);
      setUploadProgress(0);
    },
  });

  const validateFile = (f: File): string | null => {
    if (!ACCEPTED_TYPES.includes(f.type)) {
      return "Please upload an MP4, MOV, or AVI file.";
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      return `File must be under ${MAX_SIZE_MB}MB.`;
    }
    return null;
  };

  const handleFile = (f: File) => {
    const err = validateFile(f);
    if (err) {
      toast.error("Invalid file", { description: err });
      return;
    }
    setFile(f);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };
  const onDragLeave = () => setDragOver(false);

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    if (!file || !selectedSport || !selectedMovement) {
      toast.error("Please complete all steps before analyzing.");
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    // Upload file via XHR for progress tracking
    const formData = new FormData();
    formData.append("video", file);
    formData.append("sport", selectedSport);
    formData.append("movementType", selectedMovement);

    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 80) + 10;
        setUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status === 200) {
        setUploadProgress(90);
        const result = JSON.parse(xhr.responseText);

        // Server fetches file from S3 directly for pose analysis — no base64 needed here
        setUploadProgress(95);
        createAnalysis.mutate({
          sport: selectedSport,
          movementType: selectedMovement,
          videoKey: result.key,
          videoUrl: result.url,
          ...(Number(pxPerM) > 0 ? { pxPerM: Number(pxPerM) } : {}),
          cameraStatic,
        });
      } else {
        toast.error("Upload failed", { description: "Please try again." });
        setUploading(false);
        setUploadProgress(0);
      }
    };

    xhr.onerror = () => {
      toast.error("Network error during upload.");
      setUploading(false);
      setUploadProgress(0);
    };

    xhr.open("POST", "/api/upload-video");
    xhr.send(formData);
  };

  const sport = SPORTS.find((s) => s.id === selectedSport);
  const step = !selectedSport ? 1 : !selectedMovement ? 2 : !file ? 3 : 4;

  return (
    <div className="min-h-screen pt-24 pb-16 bg-animated-mesh">
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <Activity className="w-3.5 h-3.5 text-[oklch(0.72_0.22_35)]" />
            <span className="tracking-widest uppercase">Movement Analysis</span>
          </div>
          <h1 className="font-display text-5xl md:text-6xl text-foreground mb-3">
            ANALYZE YOUR <span className="gradient-text-orange">MOVEMENT</span>
          </h1>
          <p className="text-muted-foreground">
            Complete the steps below to receive your AI-powered biomechanical analysis.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 mb-10">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300",
                  step > s
                    ? "bg-[oklch(0.72_0.22_35)] text-black"
                    : step === s
                    ? "bg-[oklch(0.72_0.22_35/0.2)] border border-[oklch(0.72_0.22_35)] text-[oklch(0.72_0.22_35)]"
                    : "bg-surface-2 border border-white/10 text-muted-foreground"
                )}
              >
                {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
              {s < 4 && (
                <div
                  className={cn(
                    "h-px w-12 md:w-20 transition-all duration-300",
                    step > s ? "bg-[oklch(0.72_0.22_35)]" : "bg-white/10"
                  )}
                />
              )}
            </div>
          ))}
          <div className="ml-3 text-sm text-muted-foreground">
            {["Select Sport", "Choose Movement", "Upload Video", "Review & Analyze"][step - 1]}
          </div>
        </div>

        {/* Step 1: Sport Selector */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">
            Step 1 — Select Sport
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SPORTS.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedSport(s.id);
                  setSelectedMovement(null);
                }}
                className={cn(
                  "surface-card rounded-xl p-5 text-left transition-all duration-200 group",
                  selectedSport === s.id
                    ? "border-[oklch(0.72_0.22_35/0.6)] bg-[oklch(0.72_0.22_35/0.08)] glow-orange"
                    : "hover:border-white/20 hover:bg-white/5"
                )}
              >
                <div className="text-3xl mb-3">{s.icon}</div>
                <div className="font-display text-xl text-foreground mb-1">{s.label.toUpperCase()}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{s.description}</div>
                {selectedSport === s.id && (
                  <div className="mt-3 flex items-center gap-1 text-xs text-[oklch(0.72_0.22_35)] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Movement Type */}
        {selectedSport && (
          <div className="mb-8 animate-float-up">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">
              Step 2 — Choose Movement Type
            </h2>
            <div className="flex flex-wrap gap-3">
              {sport?.movements.map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMovement(m)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    selectedMovement === m
                      ? "bg-[oklch(0.72_0.22_35)] text-black font-bold"
                      : "bg-surface-2 border border-white/10 text-muted-foreground hover:text-foreground hover:border-white/20"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Calibration (sprint + Combine only) */}
        {(selectedSport === "sprint" || selectedSport === "combine") && selectedMovement && (
          <div className="mb-8 rounded-xl border border-white/10 bg-surface-2 p-4 animate-float-up">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-2">
              Optional — Calibration &amp; Camera
            </h2>
            <p className="text-xs text-muted-foreground mb-3">
              Speed, split times and jump distance are only reported when the scale is known <em>and</em> the camera is
              static. Otherwise you get timing and joint angles only. Upscaling (low-res clips) is applied
              automatically but cannot add real timing detail — film at 120 fps or higher.
              {COMBINE_DRILLS.find((d) => d.movementType === selectedMovement)?.calibration && (
                <> <strong>Tip:</strong> {COMBINE_DRILLS.find((d) => d.movementType === selectedMovement)?.calibration}</>
              )}
            </p>
            <p className="mb-3"><BuilderLink /></p>
            <div className="flex flex-wrap items-center gap-4">
              <label className="text-sm flex items-center gap-2">
                Pixels per metre
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={pxPerM}
                  onChange={(e) => setPxPerM(e.target.value)}
                  placeholder="e.g. 85"
                  className="w-28 rounded-md bg-black/30 border border-white/10 px-2 py-1 text-sm"
                />
              </label>
              <label className="text-sm flex items-center gap-2">
                <input type="checkbox" checked={cameraStatic} onChange={(e) => setCameraStatic(e.target.checked)} />
                Camera is static (tripod, no pan/zoom)
              </label>
            </div>
          </div>
        )}

        {/* CaptureStudio modal */}
        {showCaptureStudio && (
          <CaptureStudio
            onCapture={(media) => {
              // Convert captured blob to a File object
              const ext = media.type === "photo" ? "jpg" : "webm";
              const mimeType = media.type === "photo" ? "image/jpeg" : "video/webm";
              const capturedFile = new File(
                [media.blob],
                `capture-${media.resolution}-${Date.now()}.${ext}`,
                { type: mimeType }
              );
              setFile(capturedFile);
              setShowCaptureStudio(false);
              toast.success(`${media.type === "photo" ? "Photo" : "Video"} captured!`, {
                description: `${media.width}×${media.height} · ${media.resolution.toUpperCase()}`,
              });
            }}
            onClose={() => setShowCaptureStudio(false)}
          />
        )}

        {/* Step 3: Video/Photo Upload */}
        {selectedMovement && (
          <div className="mb-8 animate-float-up">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">
              Step 3 — Upload or Capture Media
            </h2>

            {!file ? (
              <div className="space-y-3">
                {/* Camera capture button */}
                <button
                  onClick={() => setShowCaptureStudio(true)}
                  className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl border-2 border-orange-500/40 bg-orange-500/5 hover:bg-orange-500/10 hover:border-orange-500/70 transition-all duration-300 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-500/25 transition-colors">
                    <Camera className="w-6 h-6 text-orange-400" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-foreground">Capture with Camera</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Record video or take photo up to 4K Ultra HD</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    {["720p", "1080p", "4K"].map((r) => (
                      <span key={r} className="px-2 py-0.5 rounded bg-orange-500/15 text-orange-400 text-xs font-bold border border-orange-500/20">{r}</span>
                    ))}
                  </div>
                </button>

                {/* File upload drop zone */}
                <div
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "relative rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-300",
                    dragOver
                      ? "border-[oklch(0.72_0.22_35)] bg-[oklch(0.72_0.22_35/0.08)] glow-orange"
                      : "border-white/15 hover:border-white/30 hover:bg-white/3"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".mp4,.mov,.avi,.webm,video/mp4,video/quicktime,video/x-msvideo,video/webm,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={onFileInput}
                  />
                  <div
                    className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all duration-300",
                      dragOver
                        ? "bg-[oklch(0.72_0.22_35/0.2)] border border-[oklch(0.72_0.22_35)]"
                        : "bg-surface-2 border border-white/10"
                    )}
                  >
                    <Upload
                      className={cn(
                        "w-7 h-7 transition-colors",
                        dragOver ? "text-[oklch(0.72_0.22_35)]" : "text-muted-foreground"
                      )}
                    />
                  </div>
                  <p className="text-foreground font-semibold mb-1">
                    {dragOver ? "Drop to upload" : "Drag & drop your video or photo"}
                  </p>
                  <p className="text-muted-foreground text-sm mb-4">
                    or click to browse files
                  </p>
                  <div className="flex items-center justify-center gap-2 flex-wrap text-xs text-muted-foreground">
                    {["MP4", "MOV", "AVI", "WEBM", "JPG", "PNG"].map((fmt) => (
                      <span
                        key={fmt}
                        className="px-2 py-1 rounded bg-surface-2 border border-white/10 font-mono"
                      >
                        {fmt}
                      </span>
                    ))}
                    <span className="text-white/30">·</span>
                    <span>Max {MAX_SIZE_MB}MB · Up to 4K</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="surface-card rounded-xl p-5 border-[oklch(0.72_0.22_35/0.3)]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[oklch(0.72_0.22_35/0.15)] border border-[oklch(0.72_0.22_35/0.3)] flex items-center justify-center flex-shrink-0">
                    <FileVideo className="w-6 h-6 text-[oklch(0.72_0.22_35)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {(file.size / 1024 / 1024).toFixed(1)} MB · {file.type.split("/")[1].toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {file && selectedSport && selectedMovement && (
          <div className="animate-float-up">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-4">
              Step 4 — Review & Analyze
            </h2>

            <div className="surface-card rounded-xl p-6 mb-6">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Sport</p>
                  <p className="font-semibold text-foreground">{sport?.label}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Movement</p>
                  <p className="font-semibold text-foreground">{selectedMovement}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">File</p>
                  <p className="font-semibold text-foreground truncate">{file.name}</p>
                </div>
              </div>
            </div>

            {uploading && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">
                    {uploadProgress < 90 ? "Uploading video..." : "Running AI analysis..."}
                  </span>
                  <span className="text-sm font-mono text-[oklch(0.72_0.22_35)]">
                    {uploadProgress}%
                  </span>
                </div>
                <Progress
                  value={uploadProgress}
                  className="h-2 bg-surface-2"
                />
              </div>
            )}

            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={uploading || createAnalysis.isPending}
              className="w-full h-14 bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold text-base glow-orange disabled:opacity-50"
            >
              {uploading || createAnalysis.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {uploadProgress < 90 ? "Uploading..." : "Analyzing with AI..."}
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-2" />
                  Run Biomechanical Analysis
                  <ChevronRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>

            {!isAuthenticated && (
              <p className="text-center text-xs text-muted-foreground mt-3">
                You'll be prompted to sign in before your analysis is saved.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
