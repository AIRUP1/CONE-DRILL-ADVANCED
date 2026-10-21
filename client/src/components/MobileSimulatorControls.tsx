import { Play, Pause, SkipBack, SkipForward, ListVideo, SlidersHorizontal, Bookmark } from "lucide-react";
import type { Drill } from "@/lib/drillData";

interface MobileSimulatorControlsProps {
  isPlaying: boolean;
  speed: number;
  selectedDrill: Drill | null;
  drillCount: number;
  onPlayPause: () => void;
  onSpeedChange: (speed: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenDrillList: () => void;
  onOpenTools: () => void;
  onOpenSaved: () => void;
}

const SPEED_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

export default function MobileSimulatorControls({
  isPlaying,
  speed,
  selectedDrill,
  drillCount,
  onPlayPause,
  onSpeedChange,
  onPrev,
  onNext,
  onOpenDrillList,
  onOpenTools,
  onOpenSaved,
}: MobileSimulatorControlsProps) {
  const speedIdx = SPEED_STEPS.indexOf(speed);
  const canSpeedUp = speedIdx < SPEED_STEPS.length - 1;
  const canSlowDown = speedIdx > 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 pb-[max(8px,env(safe-area-inset-bottom))] md:hidden" style={{ background: "rgba(8,12,16,0.98)", borderTop: "1px solid rgba(170,255,0,0.18)", boxShadow: "0 -12px 34px rgba(0,0,0,0.35)" }}>
      <div className="flex items-center justify-between gap-2 px-3 pt-2">
        <button onClick={onOpenDrillList} className="min-w-0 flex-1 truncate py-1 text-left">
          <p className="text-[9px] uppercase tracking-wider text-gray-500">Active drill</p>
          <p className="truncate text-sm font-bold" style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(170,255,0,0.92)" }}>{selectedDrill?.name ?? "Select a drill"}</p>
        </button>
        <div className="flex items-center gap-1">
          <button onClick={onPrev} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10" aria-label="Previous drill"><SkipBack size={15} className="text-gray-300" /></button>
          <button onClick={onPlayPause} className="flex h-12 w-12 items-center justify-center rounded-full active:scale-[0.97]" style={{ background: isPlaying ? "rgba(170,255,0,0.15)" : "rgba(170,255,0,0.92)", border: "1px solid rgba(170,255,0,0.5)" }} aria-label={isPlaying ? "Pause drill" : "Play drill"}>{isPlaying ? <Pause size={18} className="text-white" /> : <Play size={18} className="ml-0.5 text-black" />}</button>
          <button onClick={onNext} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10" aria-label="Next drill"><SkipForward size={15} className="text-gray-300" /></button>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] uppercase tracking-wider text-gray-500">Speed</span>
          <div className="flex items-center gap-1">
            <button disabled={!canSlowDown} onClick={() => canSlowDown && onSpeedChange(SPEED_STEPS[speedIdx - 1])} className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 disabled:opacity-30"><span className="text-xs text-gray-300">−</span></button>
            <span className="w-9 text-center text-sm font-black" style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(170,255,0,0.9)" }}>{speed}x</span>
            <button disabled={!canSpeedUp} onClick={() => canSpeedUp && onSpeedChange(SPEED_STEPS[speedIdx + 1])} className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 disabled:opacity-30"><span className="text-xs text-gray-300">+</span></button>
          </div>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 px-3">
        <button onClick={onOpenDrillList} className="flex h-10 items-center justify-center gap-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.07em]" style={{ background: "rgba(170,255,0,0.1)", border: "1px solid rgba(170,255,0,0.25)", color: "#AAFF00", fontFamily: "Barlow Condensed, sans-serif" }}><ListVideo size={13} />Drills {drillCount}</button>
        <button onClick={onOpenSaved} className="flex h-10 items-center justify-center gap-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.07em]" style={{ background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.28)", color: "#fb923c", fontFamily: "Barlow Condensed, sans-serif" }}><Bookmark size={13} />Saved</button>
        <button onClick={onOpenTools} className="flex h-10 items-center justify-center gap-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.07em]" style={{ background: "rgba(56,189,248,0.09)", border: "1px solid rgba(56,189,248,0.26)", color: "#7dd3fc", fontFamily: "Barlow Condensed, sans-serif" }}><SlidersHorizontal size={13} />Tools</button>
      </div>
    </div>
  );
}
