import { forwardRef, useImperativeHandle, useRef, useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// ─── Public API exposed via ref ────────────────────────────────────────────────

export interface SyncedVideoHandle {
  play: () => Promise<void>;
  pause: () => void;
  seek: (time: number) => void;
  setSpeed: (rate: number) => void;
  getDuration: () => number;
  getCurrentTime: () => number;
  isMuted: () => boolean;
}

// ─── Props ─────────────────────────────────────────────────────────────────────

interface SyncedVideoPlayerProps {
  src: string;
  label: string;
  index: number;
  isPlaying: boolean;
  onDurationReady?: (duration: number) => void;
  onTimeUpdate?: (time: number) => void;
  className?: string;
}

// ─── Component ─────────────────────────────────────────────────────────────────

const SyncedVideoPlayer = forwardRef<SyncedVideoHandle, SyncedVideoPlayerProps>(
  ({ src, label, index, isPlaying, onDurationReady, onTimeUpdate, className = "" }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [muted, setMuted] = useState(true);
    const [loaded, setLoaded] = useState(false);

    // Expose imperative handle to parent sync engine
    useImperativeHandle(ref, () => ({
      play: async () => {
        if (videoRef.current && videoRef.current.paused) {
          try {
            await videoRef.current.play();
          } catch {
            // Autoplay blocked — ignore, master state will retry
          }
        }
      },
      pause: () => {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      seek: (time: number) => {
        if (videoRef.current) {
          videoRef.current.currentTime = time;
        }
      },
      setSpeed: (rate: number) => {
        if (videoRef.current) {
          videoRef.current.playbackRate = rate;
        }
      },
      getDuration: () => videoRef.current?.duration ?? 0,
      getCurrentTime: () => videoRef.current?.currentTime ?? 0,
      isMuted: () => muted,
    }));

    // Sync mute state to video element
    useEffect(() => {
      if (videoRef.current) {
        videoRef.current.muted = muted;
      }
    }, [muted]);

    const handleLoadedMetadata = () => {
      setLoaded(true);
      if (videoRef.current) {
        onDurationReady?.(videoRef.current.duration);
      }
    };

    const handleTimeUpdate = () => {
      if (videoRef.current) {
        onTimeUpdate?.(videoRef.current.currentTime);
      }
    };

    // Accent colors per slot index
    const ACCENTS = [
      { border: "border-orange-500/40", badge: "bg-orange-500/20 text-orange-400 border-orange-500/30", glow: "shadow-[0_0_12px_rgba(255,107,0,0.15)]" },
      { border: "border-blue-500/40",   badge: "bg-blue-500/20 text-blue-400 border-blue-500/30",     glow: "shadow-[0_0_12px_rgba(59,130,246,0.15)]" },
      { border: "border-purple-500/40", badge: "bg-purple-500/20 text-purple-400 border-purple-500/30", glow: "shadow-[0_0_12px_rgba(168,85,247,0.15)]" },
      { border: "border-green-500/40",  badge: "bg-green-500/20 text-green-400 border-green-500/30",   glow: "shadow-[0_0_12px_rgba(34,197,94,0.15)]" },
    ];
    const accent = ACCENTS[index % ACCENTS.length]!;

    return (
      <div className={`relative bg-black rounded-xl overflow-hidden border ${accent.border} ${accent.glow} ${className}`}>
        {/* Label badge */}
        <div className={`absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md border text-xs font-bold ${accent.badge}`}>
          {label}
        </div>

        {/* Mute toggle */}
        <button
          onClick={() => setMuted((m) => !m)}
          className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/60 border border-white/20 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>

        {/* Loading shimmer */}
        {!loaded && (
          <div className="absolute inset-0 bg-[#0d1117] flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-orange-500 animate-spin" />
          </div>
        )}

        <video
          ref={videoRef}
          src={src}
          className="w-full aspect-video object-contain"
          muted={muted}
          playsInline
          preload="metadata"
          loop
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          // Prevent native controls — master bar handles everything
        />
      </div>
    );
  }
);

SyncedVideoPlayer.displayName = "SyncedVideoPlayer";

export default SyncedVideoPlayer;
