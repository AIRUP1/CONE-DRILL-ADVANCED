// ============================================================
// Race Animator page -- upscaled animator with photos, dual-player,
// head-to-head racing and the 40-yard dash.
// ============================================================

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Camera, Pause, Play, RotateCcw, Trash2, Trophy, Upload, Users, User } from "lucide-react";
import RaceCanvas, { type RaceCanvasHandle, type RacePhase } from "@/components/RaceCanvas";
import { DRILLS } from "@/lib/drillData";
import { dashProfile, dashSplits, finishMs, formatTime, isDashDrill, rankRace } from "@/lib/raceEngine";
import {
  DASH_RANGE,
  PACE_RANGE,
  loadRacers,
  saveRacers,
  type RaceMode,
  type RacerConfig,
} from "@/lib/raceSetup";
import { fileToAvatarDataUrl } from "@/lib/runnerPhoto";

const MODES: { id: RaceMode; label: string; hint: string; icon: typeof User }[] = [
  { id: "single", label: "Single", hint: "One runner", icon: User },
  { id: "dual", label: "Dual player", hint: "Two runners, side by side", icon: Users },
  { id: "race", label: "Race", hint: "Countdown, winner and gap", icon: Trophy },
];

const SPEEDS = [0.5, 1, 1.5, 2];
const panel = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" } as const;
const heading = { fontFamily: "Barlow Condensed, sans-serif" } as const;

export default function RaceAnimator() {
  const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const initialDrill = DRILLS.find((d) => d.id === params?.get("drill"))?.id ?? "dash-40";

  const [drillId, setDrillId] = useState(initialDrill);
  const [mode, setMode] = useState<RaceMode>("race");
  const [racers, setRacers] = useState<[RacerConfig, RacerConfig]>(() => loadRacers());
  const [speed, setSpeed] = useState(1);
  const [showPath, setShowPath] = useState(true);
  const [phase, setPhase] = useState<RacePhase>("idle");
  const canvasRef = useRef<RaceCanvasHandle | null>(null);
  const warnedRef = useRef(false);

  const drill = useMemo(() => DRILLS.find((d) => d.id === drillId) ?? DRILLS[0], [drillId]);
  const dash = isDashDrill(drill);
  const active = mode === "single" ? [racers[0]] : racers;

  // persist setup (names, colors, photos) on this device
  useEffect(() => {
    if (!saveRacers(racers) && !warnedRef.current) {
      warnedRef.current = true;
      toast.error("Could not save player setup on this device (storage full or blocked).");
    }
  }, [racers]);

  const update = (i: 0 | 1, patch: Partial<RacerConfig>) =>
    setRacers((prev) => {
      const next: [RacerConfig, RacerConfig] = [prev[0], prev[1]];
      next[i] = { ...next[i], ...patch };
      return next;
    });

  const onPhoto = async (i: 0 | 1, file: File | undefined) => {
    if (!file) return;
    try {
      update(i, { photo: await fileToAvatarDataUrl(file) });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not use that photo.");
    }
  };

  const finishes = active.map((r) => ({ id: r.id, ms: finishMs(drill, { id: r.id, pace: r.pace, dashTimeS: r.dashTimeS }) }));
  const result = rankRace(finishes);
  const running = phase === "running" || phase === "countdown";
  const label = (id: string) => racers.find((r) => r.id === id)?.name ?? id;

  return (
    <div className="min-h-screen text-white" style={{ background: "#0a0d12" }}>
      <header className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <Link href="/simulator">
          <span className="flex cursor-pointer items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/55 hover:text-white">
            <ArrowLeft size={14} /> Simulator
          </span>
        </Link>
        <h1 className="text-xl font-extrabold uppercase tracking-[0.12em]" style={{ ...heading, color: "#AAFF00" }}>
          Race Animator
        </h1>
        <span className="ml-auto hidden text-[11px] uppercase tracking-wider text-white/35 sm:block">Photos stay on this device</span>
      </header>

      <main className="mx-auto grid max-w-[1400px] gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ---------------- stage ---------------- */}
        <section>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="drill-select">Drill</label>
            <select
              id="drill-select"
              value={drillId}
              onChange={(e) => setDrillId(e.target.value)}
              className="h-10 min-w-[220px] flex-1 rounded-lg px-3 text-sm font-bold outline-none"
              style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(170,255,0,0.25)", color: "#fff" }}
            >
              <optgroup label="Speed test">
                <option value="dash-40">40-Yard Dash</option>
              </optgroup>
              <optgroup label="Cone drills">
                {DRILLS.filter((d) => d.id !== "dash-40").map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <div className="flex overflow-hidden rounded-lg" role="tablist" aria-label="Mode" style={{ border: "1px solid rgba(255,255,255,0.12)" }}>
              {MODES.map(({ id, label: l, hint, icon: Icon }) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={mode === id}
                  title={hint}
                  disabled={running}
                  onClick={() => setMode(id)}
                  className="flex h-10 items-center gap-1.5 px-3 text-xs font-extrabold uppercase tracking-wider disabled:opacity-50"
                  style={{ background: mode === id ? "#AAFF00" : "rgba(255,255,255,0.03)", color: mode === id ? "#0a0d12" : "rgba(255,255,255,0.7)" }}
                >
                  <Icon size={14} /> {l}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl p-2" style={panel}>
            <RaceCanvas ref={canvasRef} drill={drill} mode={mode} racers={active} speed={speed} showPath={showPath} onPhase={setPhase} />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {running ? (
              <button onClick={() => canvasRef.current?.pause()} className="flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-extrabold uppercase tracking-wider" style={{ background: "#F97316", color: "#0a0d12" }}>
                <Pause size={16} /> Pause
              </button>
            ) : (
              <button onClick={() => canvasRef.current?.start()} className="flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-extrabold uppercase tracking-wider" style={{ background: "#AAFF00", color: "#0a0d12" }}>
                <Play size={16} /> {phase === "paused" ? "Resume" : phase === "finished" ? "Run again" : mode === "race" ? "Start race" : "Start"}
              </button>
            )}
            <button onClick={() => canvasRef.current?.reset()} className="flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold uppercase tracking-wider text-white/75" style={panel}>
              <RotateCcw size={15} /> Reset
            </button>
            <div className="ml-auto flex items-center gap-1" role="group" aria-label="Playback speed">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  aria-pressed={speed === s}
                  className="h-9 rounded-md px-2.5 text-xs font-extrabold"
                  style={{ background: speed === s ? "rgba(170,255,0,0.18)" : "rgba(255,255,255,0.04)", color: speed === s ? "#AAFF00" : "rgba(255,255,255,0.55)", border: `1px solid ${speed === s ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.08)"}` }}
                >
                  {s}x
                </button>
              ))}
            </div>
            {!dash && (
              <label className="flex items-center gap-1.5 text-xs text-white/55">
                <input type="checkbox" checked={showPath} onChange={(e) => setShowPath(e.target.checked)} /> Path
              </label>
            )}
          </div>

          {/* results */}
          <div className="mt-4 rounded-xl p-4" style={panel}>
            <h2 className="mb-2 text-sm font-extrabold uppercase tracking-[0.12em]" style={{ ...heading, color: "#AAFF00" }}>
              {phase === "finished" ? "Results" : "Projected times"}
            </h2>
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-white/40">
                <tr>
                  <th className="py-1 pr-2">Place</th>
                  <th className="py-1 pr-2">Runner</th>
                  <th className="py-1 pr-2">Time</th>
                  {dash && ["10 yd", "20 yd", "30 yd"].map((h) => <th key={h} className="py-1 pr-2">{h}</th>)}
                  <th className="py-1">Gap</th>
                </tr>
              </thead>
              <tbody>
                {result.order.map((o) => {
                  const r = racers.find((x) => x.id === o.id)!;
                  const splits = dash ? dashSplits(dashProfile(r.dashTimeS)) : [];
                  return (
                    <tr key={o.id} style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                      <td className="py-1.5 pr-2 font-bold" style={{ color: r.color }}>{mode === "race" ? (o.tied ? "T1" : o.place) : "-"}</td>
                      <td className="py-1.5 pr-2 font-bold">{r.name}</td>
                      <td className="py-1.5 pr-2 font-mono">{formatTime(o.ms)}s</td>
                      {dash && splits.slice(0, 3).map((s) => <td key={s.yards} className="py-1.5 pr-2 font-mono text-white/70">{s.seconds.toFixed(2)}</td>)}
                      <td className="py-1.5 font-mono text-white/60">{mode === "race" && o.gapMs > 0 ? `+${formatTime(o.gapMs)}` : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {mode === "race" && active.length > 1 && (
              <p className="mt-2 text-xs text-white/50">
                {result.tie ? "Photo-finish tie." : `${label(result.winnerId ?? "")} wins by ${formatTime(result.order[1]?.gapMs ?? 0)}s.`}
              </p>
            )}
            {dash && <p className="mt-2 text-[11px] text-white/35">Splits are modelled from each runner's 40 time (strong first-step acceleration, then top speed). They are estimates, not hand-timed.</p>}
          </div>
        </section>

        {/* ---------------- players ---------------- */}
        <aside className="space-y-4">
          {([0, 1] as const).map((i) => {
            const r = racers[i];
            const off = mode === "single" && i === 1;
            return (
              <div key={r.id} className="rounded-xl p-4" style={{ ...panel, opacity: off ? 0.4 : 1 }} aria-disabled={off}>
                <div className="mb-3 flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full" style={{ border: `3px solid ${r.color}`, background: "#121821" }}>
                    {r.photo ? <img src={r.photo} alt={`${r.name} photo`} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-lg font-extrabold" style={{ color: r.color }}>{r.jersey}</div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-white/40">Player {i + 1}{off ? " (off in single mode)" : ""}</div>
                    <input aria-label={`Player ${i + 1} name`} value={r.name} disabled={off || running} maxLength={18} onChange={(e) => update(i, { name: e.target.value.toUpperCase() })} className="w-full rounded-md bg-black/30 px-2 py-1.5 text-sm font-bold uppercase outline-none" style={{ border: "1px solid rgba(255,255,255,0.1)" }} />
                  </div>
                </div>
                <div className="grid grid-cols-[72px_1fr] gap-2">
                  <label className="text-[11px] font-bold uppercase text-white/40">No.
                    <input aria-label={`Player ${i + 1} jersey`} value={r.jersey} disabled={off || running} maxLength={3} onChange={(e) => update(i, { jersey: e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase() })} className="mt-1 w-full rounded-md bg-black/30 px-2 py-1.5 text-center text-sm font-extrabold outline-none" style={{ border: "1px solid rgba(255,255,255,0.1)", color: r.color }} />
                  </label>
                  <label className="text-[11px] font-bold uppercase text-white/40">Color
                    <input aria-label={`Player ${i + 1} color`} type="color" value={r.color} disabled={off || running} onChange={(e) => update(i, { color: e.target.value })} className="mt-1 h-[34px] w-full cursor-pointer rounded-md bg-black/30 p-1" style={{ border: "1px solid rgba(255,255,255,0.1)" }} />
                  </label>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-bold uppercase tracking-wider" style={{ background: "rgba(170,255,0,0.12)", color: "#AAFF00", border: "1px solid rgba(170,255,0,0.3)" }}>
                    <Upload size={13} /> Photo
                    <input type="file" accept="image/*" className="sr-only" disabled={off || running} onChange={(e) => { void onPhoto(i, e.target.files?.[0]); e.target.value = ""; }} />
                  </label>
                  <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-bold uppercase tracking-wider text-white/75" style={panel}>
                    <Camera size={13} /> Camera
                    <input type="file" accept="image/*" capture="user" className="sr-only" disabled={off || running} onChange={(e) => { void onPhoto(i, e.target.files?.[0]); e.target.value = ""; }} />
                  </label>
                  {r.photo && (
                    <button onClick={() => update(i, { photo: null })} disabled={running} className="flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-bold uppercase tracking-wider text-red-300" style={panel}>
                      <Trash2 size={13} /> Remove
                    </button>
                  )}
                </div>
                <div className="mt-3">
                  {dash ? (
                    <label className="block text-[11px] font-bold uppercase text-white/40">40-yard time (seconds)
                      <input aria-label={`Player ${i + 1} 40 time`} type="number" step="0.01" min={DASH_RANGE.min} max={DASH_RANGE.max} value={r.dashTimeS} disabled={off || running} onChange={(e) => update(i, { dashTimeS: Number(e.target.value) || r.dashTimeS })} className="mt-1 w-full rounded-md bg-black/30 px-2 py-1.5 font-mono text-sm outline-none" style={{ border: "1px solid rgba(255,255,255,0.1)" }} />
                    </label>
                  ) : (
                    <label className="block text-[11px] font-bold uppercase text-white/40">Pace {r.pace.toFixed(2)}x
                      <input aria-label={`Player ${i + 1} pace`} type="range" min={PACE_RANGE.min} max={PACE_RANGE.max} step="0.01" value={r.pace} disabled={off || running} onChange={(e) => update(i, { pace: Number(e.target.value) })} className="mt-1 w-full" />
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </aside>
      </main>
    </div>
  );
}
