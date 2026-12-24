import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Camera,
  Video,
  Square,
  Circle,
  Zap,
  Monitor,
  Maximize2,
  RotateCcw,
  Download,
} from "lucide-react";

// ─── Resolution Presets ───────────────────────────────────────────────────────

const RESOLUTIONS = [
  {
    id: "720p" as const,
    label: "720p HD",
    width: 1280,
    height: 720,
    badge: "HD",
    color: "text-blue-400",
  },
  {
    id: "1080p" as const,
    label: "1080p Full HD",
    width: 1920,
    height: 1080,
    badge: "FHD",
    color: "text-purple-400",
  },
  {
    id: "4k" as const,
    label: "4K Ultra HD",
    width: 3840,
    height: 2160,
    badge: "4K",
    color: "text-orange-400",
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type ResolutionId = "720p" | "1080p" | "4k";
type CaptureMode = "video" | "photo";

interface CapturedMedia {
  blob: Blob;
  url: string;
  type: CaptureMode;
  resolution: ResolutionId;
  width: number;
  height: number;
  durationMs?: number;
}

interface CaptureStudioProps {
  onCapture: (media: CapturedMedia) => void;
  onClose?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CaptureStudio({ onCapture, onClose }: CaptureStudioProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recordStartRef = useRef<number>(0);

  const [mode, setMode] = useState<CaptureMode>("video");
  const [resolution, setResolution] = useState<ResolutionId>("1080p");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingMs, setRecordingMs] = useState(0);
  const [captured, setCaptured] = useState<CapturedMedia | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");

  const selectedRes = RESOLUTIONS.find((r) => r.id === resolution)!;

  // ── Start camera stream ──────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: selectedRes.width, max: selectedRes.width },
          height: { ideal: selectedRes.height, max: selectedRes.height },
          frameRate: { ideal: 30 },
          facingMode,
        },
        audio: mode === "video",
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsStreaming(true);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Camera access denied. Please allow camera permissions.";
      setCameraError(msg);
      toast.error("Camera error", { description: msg });
    }
  }, [selectedRes, mode, facingMode]);

  // ── Stop camera ──────────────────────────────────────────────────────────────
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    setIsRecording(false);
  }, []);

  // ── Cleanup on unmount ───────────────────────────────────────────────────────
  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  // ── Recording timer ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordingMs(Date.now() - recordStartRef.current);
    }, 100);
    return () => clearInterval(interval);
  }, [isRecording]);

  // ── Start recording ──────────────────────────────────────────────────────────
  const startRecording = useCallback(() => {
    if (!streamRef.current) return;
    chunksRef.current = [];

    // Prefer high-quality codec
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : MediaRecorder.isTypeSupported("video/webm")
      ? "video/webm"
      : "video/mp4";

    const recorder = new MediaRecorder(streamRef.current, {
      mimeType,
      videoBitsPerSecond: resolution === "4k" ? 40_000_000 : resolution === "1080p" ? 16_000_000 : 8_000_000,
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const durationMs = Date.now() - recordStartRef.current;

      const media: CapturedMedia = {
        blob,
        url,
        type: "video",
        resolution,
        width: selectedRes.width,
        height: selectedRes.height,
        durationMs,
      };
      setCaptured(media);
    };

    mediaRecorderRef.current = recorder;
    recorder.start(100); // collect chunks every 100ms
    recordStartRef.current = Date.now();
    setIsRecording(true);
    setRecordingMs(0);
  }, [resolution, selectedRes]);

  // ── Stop recording ───────────────────────────────────────────────────────────
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  // ── Take photo ───────────────────────────────────────────────────────────────
  const takePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || selectedRes.width;
    canvas.height = video.videoHeight || selectedRes.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const media: CapturedMedia = {
          blob,
          url,
          type: "photo",
          resolution,
          width: canvas.width,
          height: canvas.height,
        };
        setCaptured(media);
        toast.success("Photo captured!", { description: `${canvas.width}×${canvas.height} @ ${resolution.toUpperCase()}` });
      },
      "image/jpeg",
      0.97
    );
  }, [resolution, selectedRes]);

  // ── Format recording time ────────────────────────────────────────────────────
  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}.${String(Math.floor((ms % 1000) / 100))}`;
  };

  // ── Confirm and use captured media ───────────────────────────────────────────
  const confirmCapture = () => {
    if (!captured) return;
    onCapture(captured);
    stopCamera();
  };

  // ── Retake ───────────────────────────────────────────────────────────────────
  const retake = () => {
    if (captured) {
      URL.revokeObjectURL(captured.url);
      setCaptured(null);
    }
    startCamera();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
            <Camera className="w-4 h-4 text-orange-400" />
          </div>
          <span className="font-bebas text-xl tracking-widest text-white">CAPTURE STUDIO</span>
        </div>

        {/* Resolution selector */}
        <div className="flex items-center gap-2">
          {RESOLUTIONS.map((res) => (
            <button
              key={res.id}
              onClick={() => setResolution(res.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider transition-all ${
                resolution === res.id
                  ? "bg-orange-500 text-white shadow-[0_0_12px_rgba(249,115,22,0.5)]"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
              }`}
            >
              {res.badge}
            </button>
          ))}
        </div>

        {/* Mode toggle */}
        <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setMode("video")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              mode === "video" ? "bg-orange-500 text-white" : "text-white/50 hover:text-white"
            }`}
          >
            <Video className="w-3.5 h-3.5" /> Video
          </button>
          <button
            onClick={() => setMode("photo")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              mode === "photo" ? "bg-orange-500 text-white" : "text-white/50 hover:text-white"
            }`}
          >
            <Camera className="w-3.5 h-3.5" /> Photo
          </button>
        </div>

        {onClose && (
          <button
            onClick={() => { stopCamera(); onClose(); }}
            className="text-white/40 hover:text-white text-xl leading-none px-2"
          >
            ✕
          </button>
        )}
      </div>

      {/* Main viewport */}
      <div className="flex-1 flex items-center justify-center relative overflow-hidden bg-black">
        {/* Camera preview */}
        {!captured && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="max-h-full max-w-full object-contain"
            style={{ transform: facingMode === "user" ? "scaleX(-1)" : "none" }}
          />
        )}

        {/* Captured photo preview */}
        {captured && captured.type === "photo" && (
          <img
            src={captured.url}
            alt="Captured"
            className="max-h-full max-w-full object-contain"
          />
        )}

        {/* Captured video preview */}
        {captured && captured.type === "video" && (
          <video
            src={captured.url}
            controls
            className="max-h-full max-w-full object-contain"
          />
        )}

        {/* Hidden canvas for photo capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Recording indicator */}
        {isRecording && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-white text-sm font-mono font-bold">{formatTime(recordingMs)}</span>
          </div>
        )}

        {/* Resolution badge overlay */}
        {isStreaming && !captured && (
          <div className="absolute top-4 right-4">
            <Badge className={`${selectedRes.color} bg-black/60 border-white/20 font-bold text-xs`}>
              <Monitor className="w-3 h-3 mr-1" />
              {selectedRes.width}×{selectedRes.height} · {selectedRes.badge}
            </Badge>
          </div>
        )}

        {/* Camera error */}
        {cameraError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center px-8">
            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
              <Camera className="w-8 h-8 text-red-400" />
            </div>
            <p className="text-white/70 text-sm max-w-xs">{cameraError}</p>
            <Button onClick={startCamera} variant="outline" size="sm" className="border-white/20 text-white">
              Retry Camera
            </Button>
          </div>
        )}

        {/* Not started state */}
        {!isStreaming && !cameraError && !captured && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
            <div className="w-24 h-24 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center">
              <Camera className="w-12 h-12 text-orange-400" />
            </div>
            <div className="text-center">
              <p className="text-white text-lg font-semibold">Ready to capture</p>
              <p className="text-white/50 text-sm mt-1">
                {selectedRes.label} · {mode === "video" ? "Video recording" : "Photo capture"}
              </p>
            </div>
            <Button
              onClick={startCamera}
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 text-base font-bold"
            >
              <Zap className="w-4 h-4 mr-2" />
              Start Camera
            </Button>
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="px-6 py-5 border-t border-white/10 flex items-center justify-between gap-4">
        {/* Left: flip camera */}
        <div className="flex items-center gap-3">
          {isStreaming && (
            <button
              onClick={() => {
                setFacingMode((f) => (f === "user" ? "environment" : "user"));
                setTimeout(startCamera, 100);
              }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              title="Flip camera"
            >
              <RotateCcw className="w-4 h-4 text-white" />
            </button>
          )}
          {captured && (
            <button
              onClick={retake}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> Retake
            </button>
          )}
        </div>

        {/* Center: main action */}
        <div className="flex items-center justify-center">
          {!captured && isStreaming && mode === "video" && !isRecording && (
            <button
              onClick={startRecording}
              className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-[0_0_24px_rgba(239,68,68,0.5)] transition-all active:scale-95"
              title="Start recording"
            >
              <Circle className="w-6 h-6 text-white fill-white" />
            </button>
          )}
          {!captured && isStreaming && mode === "video" && isRecording && (
            <button
              onClick={stopRecording}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center shadow-[0_0_24px_rgba(239,68,68,0.7)] transition-all active:scale-95 animate-pulse"
              title="Stop recording"
            >
              <Square className="w-6 h-6 text-white fill-white" />
            </button>
          )}
          {!captured && isStreaming && mode === "photo" && (
            <button
              onClick={takePhoto}
              className="w-16 h-16 rounded-full bg-white hover:bg-white/90 flex items-center justify-center shadow-[0_0_24px_rgba(255,255,255,0.3)] transition-all active:scale-95"
              title="Take photo"
            >
              <Camera className="w-7 h-7 text-black" />
            </button>
          )}
          {!captured && !isStreaming && !cameraError && (
            <Button onClick={startCamera} className="bg-orange-500 hover:bg-orange-600 text-white px-8 font-bold">
              <Zap className="w-4 h-4 mr-2" /> Start Camera
            </Button>
          )}
        </div>

        {/* Right: confirm / download */}
        <div className="flex items-center gap-3">
          {captured && (
            <>
              <a
                href={captured.url}
                download={`apex-motion-${captured.type}-${Date.now()}.${captured.type === "photo" ? "jpg" : "webm"}`}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                title="Download"
              >
                <Download className="w-4 h-4 text-white" />
              </a>
              <Button
                onClick={confirmCapture}
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 font-bold"
              >
                <Maximize2 className="w-4 h-4 mr-2" />
                Use This {captured.type === "photo" ? "Photo" : "Video"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
