import { Palette, Shirt } from "lucide-react";
import type { RunnerIdentity } from "@/lib/runnerMotion";

interface RunnerIdentityEditorProps {
  identity: RunnerIdentity;
  onChange: (identity: RunnerIdentity) => void;
  compact?: boolean;
}

const COLOR_FIELDS: Array<{ key: keyof Pick<RunnerIdentity, "primaryColor" | "secondaryColor" | "accentColor">; label: string }> = [
  { key: "primaryColor", label: "Suit" },
  { key: "secondaryColor", label: "Trim" },
  { key: "accentColor", label: "Glow" },
];

export default function RunnerIdentityEditor({ identity, onChange, compact = false }: RunnerIdentityEditorProps) {
  const update = (patch: Partial<RunnerIdentity>) => onChange({ ...identity, ...patch });
  const height = compact ? "h-9" : "h-10";

  return <div className={compact ? "mt-3 rounded-lg border p-2.5" : "mt-4 rounded-xl border p-3"} style={{ borderColor: "rgba(170,255,0,0.18)", background: "rgba(170,255,0,0.035)" }}>
    <div className="mb-2 flex items-center gap-2"><Shirt size={13} style={{ color: "#AAFF00" }} /><span className="text-[10px] font-black uppercase tracking-[0.1em]" style={{ color: "rgba(255,255,255,0.72)", fontFamily: "Barlow Condensed, sans-serif" }}>Runner identity</span><span className="ml-auto text-[9px] text-white/35">saved on this device</span></div>
    <div className="grid grid-cols-[1fr_64px] gap-2">
      <label className="block"><span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.08em] text-white/40">Team</span><input aria-label="Team branding" value={identity.teamName} onChange={(event) => update({ teamName: event.target.value.toUpperCase().slice(0, 24) })} maxLength={24} className={`${height} w-full rounded-lg px-2.5 text-[11px] font-bold uppercase outline-none`} style={{ background: "rgba(0,0,0,0.28)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.82)" }} /></label>
      <label className="block"><span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.08em] text-white/40">No.</span><input aria-label="Jersey number" value={identity.jerseyNumber} onChange={(event) => update({ jerseyNumber: event.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3) })} maxLength={3} className={`${height} w-full rounded-lg px-2 text-center text-[12px] font-black outline-none`} style={{ background: "rgba(0,0,0,0.28)", border: "1px solid rgba(255,255,255,0.1)", color: "#AAFF00" }} /></label>
    </div>
    <div className="mt-2 flex items-center gap-2"><Palette size={12} style={{ color: "rgba(255,255,255,0.42)" }} />{COLOR_FIELDS.map(({ key, label }) => <label key={key} className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-1.5 py-1" style={{ background: "rgba(0,0,0,0.18)", border: "1px solid rgba(255,255,255,0.07)" }}><input aria-label={`${label} color`} type="color" value={identity[key] || "#2B3440"} onChange={(event) => update({ [key]: event.target.value })} className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0" /><span className="truncate text-[9px] font-bold uppercase text-white/45">{label}</span></label>)}</div>
  </div>;
}
