import { Play, Pause, SkipBack, SkipForward, Gauge } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";

// ─── Helpers ───────────────────────────────────────────────────────────────────

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ─── Props ─────────────────────────────────────────────────────────────────────

interface MasterPlaybackBarProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  speed: number;
  videoCount: number;
  hasVideos: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onSpeedChange: (rate: number) => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
}

const SPEEDS = [0.25, 0.5, 1, 1.5, 2];

// ─── Component ─────────────────────────────────────────────────────────────────

export default function MasterPlaybackBar({
  isPlaying,
  currentTime,
  duration,
  speed,
  videoCount,
  hasVideos,
  onTogglePlay,
  onSeek,
  onSpeedChange,
  onSkipBack,
  onSkipForward,
}: MasterPlaybackBarProps) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 sm:p-5 mt-6 shadow-[0_0_30px_rgba(0,0,0,0.4)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-orange-400" />
          <span className="text-white text-sm font-bold tracking-wide">SYNC PLAYBACK CONTROLS</span>
          <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">
            {videoCount} video{videoCount !== 1 ? "s" : ""}
          </Badge>
        </div>
        <div className="text-gray-500 text-xs hidden sm:block">
          Space = play/pause · ← → = ±5s
        </div>
      </div>

      {/* Scrubber */}
      <div className="mb-4">
        <Slider
          value={[progress]}
          min={0}
          max={100}
          step={0.01}
          disabled={!hasVideos || duration === 0}
          onValueChange={([val]) => {
            if (duration > 0 && val !== undefined) {
              onSeek((val / 100) * duration);
            }
          }}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1.5">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between gap-4">
        {/* Transport buttons */}
        <div className="flex items-center gap-2">
          {/* Skip back 5s */}
          <button
            onClick={onSkipBack}
            disabled={!hasVideos}
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
            title="Back 5s (←)"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause */}
          <button
            onClick={onTogglePlay}
            disabled={!hasVideos}
            className="w-12 h-12 rounded-full bg-orange-500 hover:bg-orange-600 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-white shadow-[0_0_20px_rgba(255,107,0,0.4)] transition-all active:scale-95"
            title="Play/Pause (Space)"
          >
            {isPlaying
              ? <Pause className="w-5 h-5" />
              : <Play className="w-5 h-5 ml-0.5" />
            }
          </button>

          {/* Skip forward 5s */}
          <button
            onClick={onSkipForward}
            disabled={!hasVideos}
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
            title="Forward 5s (→)"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Speed selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-gray-500 text-xs mr-1 hidden sm:block">Speed</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              disabled={!hasVideos}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
                speed === s
                  ? "bg-orange-500 text-white shadow-[0_0_10px_rgba(255,107,0,0.3)]"
                  : "bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      {/* Disabled state hint */}
      {!hasVideos && (
        <p className="text-center text-gray-600 text-xs mt-3">
          {videoCount === 1
            ? "Upload a second video to enable synchronized playback"
            : "Upload at least 2 videos to enable synchronized playback"}
        </p>
      )}
    </div>
  );
}
