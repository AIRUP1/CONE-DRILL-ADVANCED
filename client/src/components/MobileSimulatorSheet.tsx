import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Download, Eye, Gauge, Hammer, Layers, ListVideo, MapPinned, RotateCcw, Search, Sparkles, Tag, Trash2, X, Zap } from "lucide-react";
import type { Drill, Sport } from "@/lib/drillData";
import type { LandscapeType } from "@/components/FieldLandscape";
import type { FieldEquipmentType } from "@/components/FieldEquipmentPlacer";
import { EquipmentToolbar } from "@/components/FieldEquipmentPlacer";
import type { SavedDrillSetup } from "@/hooks/useSavedDrillSetups";
import type { RunnerAvatar, RunnerAvatarId } from "@/lib/runnerAvatars";
import type { RunnerIdentity } from "@/lib/runnerMotion";
import RunnerIdentityEditor from "@/components/RunnerIdentityEditor";

export type MobileSheetKind = "drills" | "tools" | "saved";

interface MobileSimulatorSheetProps {
  activeSheet: MobileSheetKind | null;
  drills: Drill[];
  filteredDrills: Drill[];
  selectedDrill: Drill | null;
  selectedSport: Sport;
  sports: Sport[];
  searchQuery: string;
  appMode: "library" | "custom";
  speed: number;
  autoPlayAll: boolean;
  showPath: boolean;
  showLabels: boolean;
  landscape: LandscapeType;
  landscapeLabels: Record<LandscapeType, string>;
  landscapeColors: Record<LandscapeType, { label: string }>;
  activeEquipmentType: FieldEquipmentType | null;
  equipmentPlacementEnabled: boolean;
  placedEquipmentCount: number;
  simulatorView: "tactical" | "three-d";
  runnerAvatarId: RunnerAvatarId;
  runnerAvatars: RunnerAvatar[];
  runnerIdentity: RunnerIdentity;
  isExporting3D: boolean;
  savedSetups: SavedDrillSetup[];
  onClose: () => void;
  onViewChange: (view: MobileSheetKind) => void;
  onSelectDrill: (drill: Drill) => void;
  onRestoreSetup: (setup: SavedDrillSetup) => void;
  onRemoveSetup: (id: string) => void;
  onSportChange: (sport: Sport) => void;
  onSearchChange: (query: string) => void;
  onModeChange: (mode: "library" | "custom") => void;
  onSpeedChange: (speed: number) => void;
  onToggleAutoPlay: () => void;
  onTogglePath: () => void;
  onToggleLabels: () => void;
  onLandscapeChange: (landscape: LandscapeType) => void;
  onEquipmentSelect: (type: FieldEquipmentType | null) => void;
  onEquipmentToggle: () => void;
  onClearEquipment: () => void;
  onSimulatorViewChange: (view: "tactical" | "three-d") => void;
  onRunnerAvatarChange: (avatarId: RunnerAvatarId) => void;
  onRunnerIdentityChange: (identity: RunnerIdentity) => void;
  onExport3DClip: () => void;
}

const sportIcons: Record<string, string> = {
  "All Sports": "🏟️",
  Football: "🏈",
  Soccer: "⚽",
  Basketball: "🏀",
  Baseball: "⚾",
  Tennis: "🎾",
  Hockey: "🏒",
  Lacrosse: "🥍",
  Rugby: "🏉",
  "Track & Field": "🏃",
};

export default function MobileSimulatorSheet({
  activeSheet,
  drills,
  filteredDrills,
  selectedDrill,
  selectedSport,
  sports,
  searchQuery,
  appMode,
  speed,
  autoPlayAll,
  showPath,
  showLabels,
  landscape,
  landscapeLabels,
  landscapeColors,
  activeEquipmentType,
  equipmentPlacementEnabled,
  placedEquipmentCount,
  simulatorView,
  runnerAvatarId,
  runnerAvatars,
  runnerIdentity,
  isExporting3D,
  savedSetups,
  onClose,
  onViewChange,
  onSelectDrill,
  onRestoreSetup,
  onRemoveSetup,
  onSportChange,
  onSearchChange,
  onModeChange,
  onSpeedChange,
  onToggleAutoPlay,
  onTogglePath,
  onToggleLabels,
  onLandscapeChange,
  onEquipmentSelect,
  onEquipmentToggle,
  onClearEquipment,
  onSimulatorViewChange,
  onRunnerAvatarChange,
  onRunnerIdentityChange,
  onExport3DClip,
}: MobileSimulatorSheetProps) {
  const isOpen = activeSheet !== null;
  const isLibrary = activeSheet === "drills";
  const isSaved = activeSheet === "saved";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[70] md:hidden flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ background: "rgba(6, 9, 13, 0.96)", backdropFilter: "blur(18px)" }}
        >
          <motion.section
            className="mt-auto flex max-h-[92dvh] flex-col rounded-t-[28px]"
            initial={{ y: 48 }}
            animate={{ y: 0 }}
            exit={{ y: 48 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            style={{ background: "#0A0D12", border: "1px solid rgba(170,255,0,0.22)", boxShadow: "0 -24px 70px rgba(0,0,0,0.55)" }}
          >
            <div className="flex-shrink-0 px-4 pt-3">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full" style={{ background: "rgba(255,255,255,0.18)" }} />
              <div className="flex items-center justify-between gap-3 pb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: isLibrary ? "rgba(170,255,0,0.13)" : "rgba(56,189,248,0.12)", color: isLibrary ? "#AAFF00" : "#38BDF8" }}>
                    {isLibrary ? <ListVideo size={17} /> : isSaved ? <Bookmark size={17} /> : <Gauge size={17} />}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Cone Drill Builder</p>
                    <h2 className="text-base font-black uppercase tracking-[0.08em]" style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.92)" }}>
                      {isLibrary ? "Choose a drill" : isSaved ? "Saved work" : "Field controls"}
                    </h2>
                  </div>
                </div>
                <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.72)" }} aria-label="Close mobile panel">
                  <X size={18} />
                </button>
              </div>
            </div>

            {isLibrary ? (
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-4">
                <div className="mb-3 grid grid-cols-3 gap-2">
                  <button onClick={() => onModeChange("library")} className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: appMode === "library" ? "rgba(170,255,0,0.14)" : "rgba(255,255,255,0.04)", border: `1px solid ${appMode === "library" ? "rgba(170,255,0,0.38)" : "rgba(255,255,255,0.09)"}`, color: appMode === "library" ? "#AAFF00" : "rgba(255,255,255,0.5)", fontFamily: "Barlow Condensed, sans-serif" }}>
                    <ListVideo size={14} /> Library
                  </button>
                  <button onClick={() => onModeChange("custom")} className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: appMode === "custom" ? "rgba(249,115,22,0.14)" : "rgba(255,255,255,0.04)", border: `1px solid ${appMode === "custom" ? "rgba(249,115,22,0.38)" : "rgba(255,255,255,0.09)"}`, color: appMode === "custom" ? "#fb923c" : "rgba(255,255,255,0.5)", fontFamily: "Barlow Condensed, sans-serif" }}>
                    <Hammer size={14} /> Build drill
                  </button>
                  <button onClick={() => onViewChange("saved")} className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.26)", color: "#fb923c", fontFamily: "Barlow Condensed, sans-serif" }}>
                    <Bookmark size={14} /> Saved
                  </button>
                </div>

                <label className="relative mb-3 block">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }} />
                  <input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search drills or sports" autoFocus className="h-12 w-full rounded-xl bg-white/[0.05] pl-10 pr-3 text-sm outline-none" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.9)" }} />
                </label>

                <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" style={{ scrollbarWidth: "none" }}>
                  {sports.map((sport) => {
                    const selected = selectedSport === sport;
                    return <button key={sport} onClick={() => onSportChange(sport)} className="flex h-9 flex-shrink-0 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold" style={{ background: selected ? "rgba(170,255,0,0.14)" : "rgba(255,255,255,0.05)", border: `1px solid ${selected ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.09)"}`, color: selected ? "#AAFF00" : "rgba(255,255,255,0.55)" }}><span>{sportIcons[sport]}</span>{sport === "All Sports" ? "All" : sport}</button>;
                  })}
                </div>

                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs text-white/40">{filteredDrills.length} of {drills.length} drills</p>
                  {selectedDrill && <p className="text-xs font-bold" style={{ color: selectedDrill.color }}>Active: {selectedDrill.shortName}</p>}
                </div>
                <div className="space-y-2">
                  {filteredDrills.map((drill) => {
                    const active = selectedDrill?.id === drill.id;
                    return <button key={drill.id} onClick={() => onSelectDrill(drill)} className="w-full rounded-2xl p-3 text-left" style={{ background: active ? `${drill.color}16` : "rgba(255,255,255,0.035)", border: `1px solid ${active ? `${drill.color}65` : "rgba(255,255,255,0.08)"}`, boxShadow: active ? `0 0 18px ${drill.color}18` : "none" }}>
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <div className="min-w-0"><p className="truncate text-sm font-black uppercase tracking-[0.07em]" style={{ fontFamily: "Barlow Condensed, sans-serif", color: active ? drill.color : "rgba(255,255,255,0.9)" }}>{drill.shortName}</p><p className="mt-0.5 text-[11px] text-white/42">{drill.category}</p></div>
                        <span className="rounded-full px-2 py-1 text-[10px] font-black" style={{ background: `${drill.color}18`, color: drill.color }}>{drill.difficulty}</span>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-white/52"><span>{sportIcons[drill.sports[0] ?? "All Sports"]} {drill.sports[0] ?? "All Sports"}</span><span>{drill.metrics.coneCount} cones</span><span>{drill.metrics.directionChanges} cuts</span><span>{drill.metrics.estimatedTime}</span></div>
                    </button>;
                  })}
                </div>
              </div>
            ) : isSaved ? (
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-4">
                <button onClick={() => onViewChange("drills")} className="mb-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: "rgba(170,255,0,0.08)", border: "1px solid rgba(170,255,0,0.25)", color: "#AAFF00", fontFamily: "Barlow Condensed, sans-serif" }}><ListVideo size={14} />Browse drill library</button>
                {savedSetups.length === 0 ? (
                  <div className="rounded-2xl px-5 py-10 text-center" style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <Bookmark size={28} className="mx-auto mb-3" style={{ color: "rgba(249,115,22,0.72)" }} />
                    <h3 className="text-sm font-black uppercase tracking-[0.08em] text-white/85" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Nothing saved yet</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/45">Save a drill or custom cone setup from the Tools panel to keep it ready for the next training session on this device.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {savedSetups.map((setup) => <div key={setup.id} className="rounded-2xl p-3" style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <div className="flex items-start gap-3"><span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl" style={{ background: setup.mode === "custom" ? "rgba(249,115,22,0.13)" : "rgba(170,255,0,0.12)", color: setup.mode === "custom" ? "#fb923c" : "#AAFF00" }}>{setup.mode === "custom" ? <Hammer size={17} /> : <ListVideo size={17} />}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-black uppercase tracking-[0.06em] text-white/88" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{setup.label}</p><p className="mt-0.5 text-[11px] text-white/42">{setup.mode === "custom" ? `${setup.customCones.length} cones` : "Drill library"} · {new Date(setup.createdAt).toLocaleDateString()}</p></div><button onClick={() => onRemoveSetup(setup.id)} className="flex h-9 w-9 items-center justify-center rounded-full" style={{ color: "rgba(255,255,255,0.45)", background: "rgba(255,255,255,0.05)" }} aria-label={`Remove ${setup.label}`}><Trash2 size={15} /></button></div>
                      <button onClick={() => onRestoreSetup(setup)} className="mt-3 flex h-10 w-full items-center justify-center rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: "rgba(170,255,0,0.11)", border: "1px solid rgba(170,255,0,0.3)", color: "#AAFF00", fontFamily: "Barlow Condensed, sans-serif" }}>Load on field</button>
                    </div>)}
                  </div>
                )}
              </div>
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-4">
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={onTogglePath} className="flex min-h-14 items-center gap-3 rounded-2xl px-3 text-left" style={{ background: showPath ? "rgba(170,255,0,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${showPath ? "rgba(170,255,0,0.34)" : "rgba(255,255,255,0.08)"}`, color: showPath ? "#AAFF00" : "rgba(255,255,255,0.55)" }}><Eye size={16} /><span className="text-xs font-bold">Path {showPath ? "on" : "off"}</span></button>
                  <button onClick={onToggleLabels} className="flex min-h-14 items-center gap-3 rounded-2xl px-3 text-left" style={{ background: showLabels ? "rgba(170,255,0,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${showLabels ? "rgba(170,255,0,0.34)" : "rgba(255,255,255,0.08)"}`, color: showLabels ? "#AAFF00" : "rgba(255,255,255,0.55)" }}><Tag size={16} /><span className="text-xs font-bold">Labels {showLabels ? "on" : "off"}</span></button>
                </div>

                <div className="mt-4 rounded-2xl p-3" style={{ background: "rgba(125,211,252,0.055)", border: "1px solid rgba(125,211,252,0.22)" }}>
                  <div className="mb-3 flex items-center justify-between"><p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.1em] text-white/70" style={{ fontFamily: "Barlow Condensed, sans-serif" }}><Layers size={14} style={{ color: "#7dd3fc" }} /> Simulator view</p><span className="text-[10px] font-bold" style={{ color: simulatorView === "three-d" ? "#7dd3fc" : "rgba(255,255,255,0.42)" }}>{simulatorView === "three-d" ? "3D LIVE" : "TACTICAL"}</span></div>
                  <div className="grid grid-cols-2 gap-2"><button onClick={() => onSimulatorViewChange("tactical")} className="h-10 rounded-xl text-xs font-black" style={{ background: simulatorView === "tactical" ? "rgba(170,255,0,0.14)" : "rgba(255,255,255,0.04)", border: `1px solid ${simulatorView === "tactical" ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.08)"}`, color: simulatorView === "tactical" ? "#AAFF00" : "rgba(255,255,255,0.5)" }}>2D Tactical</button><button onClick={() => onSimulatorViewChange("three-d")} className="h-10 rounded-xl text-xs font-black" style={{ background: simulatorView === "three-d" ? "rgba(125,211,252,0.14)" : "rgba(255,255,255,0.04)", border: `1px solid ${simulatorView === "three-d" ? "rgba(125,211,252,0.45)" : "rgba(255,255,255,0.08)"}`, color: simulatorView === "three-d" ? "#7dd3fc" : "rgba(255,255,255,0.5)" }}>3D Field</button></div>
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>{runnerAvatars.map((avatar) => { const active = avatar.id === runnerAvatarId; return <button key={avatar.id} onClick={() => onRunnerAvatarChange(avatar.id)} className="w-[72px] flex-shrink-0 overflow-hidden rounded-xl border text-left" style={{ borderColor: active ? `${avatar.accent}85` : "rgba(255,255,255,0.1)", background: active ? `${avatar.accent}15` : "rgba(255,255,255,0.035)" }}><div className="h-16 overflow-hidden" style={{ background: avatar.secondary }}>{avatar.imageUrl ? <img src={avatar.imageUrl} alt="" className="h-full w-full object-cover object-top" /> : <span className="flex h-full items-center justify-center text-xl">🏃</span>}</div><span className="block truncate px-1.5 py-1 text-[9px] font-black uppercase" style={{ color: active ? avatar.accent : "rgba(255,255,255,0.55)", fontFamily: "Barlow Condensed, sans-serif" }}>{avatar.name.split(" ")[0]}</span></button>; })}</div>
                  {simulatorView === "three-d" && <p className="mt-2 flex items-center gap-1.5 text-[10px] leading-4 text-white/45"><Sparkles size={12} style={{ color: "#7dd3fc" }} />Drag the 3D field to orbit. Switch to tactical view to place equipment.</p>}
                  <RunnerIdentityEditor identity={runnerIdentity} onChange={onRunnerIdentityChange} compact />
                  <button onClick={onExport3DClip} disabled={isExporting3D} className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[10px] font-black uppercase tracking-[0.08em] disabled:opacity-45" style={{ background: "rgba(170,255,0,0.11)", border: "1px solid rgba(170,255,0,0.32)", color: "#AAFF00", fontFamily: "Barlow Condensed, sans-serif" }}><Download size={13} />{isExporting3D ? "Recording 3D clip" : "Export 3D clip"}</button>
                </div>

                <div className="mt-4 rounded-2xl p-3" style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="mb-3 flex items-center justify-between"><span className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.1em] text-white/70" style={{ fontFamily: "Barlow Condensed, sans-serif" }}><Gauge size={14} style={{ color: "#AAFF00" }} /> Playback speed</span><span className="text-sm font-black" style={{ color: "#AAFF00" }}>{speed}x</span></div>
                  <div className="grid grid-cols-4 gap-2">{[0.5, 1, 1.5, 2].map((value) => <button key={value} onClick={() => onSpeedChange(value)} className="h-10 rounded-xl text-xs font-black" style={{ background: speed === value ? "rgba(170,255,0,0.15)" : "rgba(255,255,255,0.05)", border: `1px solid ${speed === value ? "rgba(170,255,0,0.42)" : "rgba(255,255,255,0.08)"}`, color: speed === value ? "#AAFF00" : "rgba(255,255,255,0.48)" }}>{value}x</button>)}</div>
                  <button onClick={onToggleAutoPlay} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: autoPlayAll ? "rgba(192,132,252,0.18)" : "rgba(192,132,252,0.08)", border: `1px solid ${autoPlayAll ? "rgba(192,132,252,0.58)" : "rgba(192,132,252,0.26)"}`, color: autoPlayAll ? "#d8b4fe" : "rgba(216,180,254,0.72)", fontFamily: "Barlow Condensed, sans-serif" }}><Zap size={14} />{autoPlayAll ? "Stop auto-play" : "Auto-play drill library"}</button>
                </div>

                <div className="mt-4 rounded-2xl p-3" style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.1em] text-white/70" style={{ fontFamily: "Barlow Condensed, sans-serif" }}><MapPinned size={14} style={{ color: "#38BDF8" }} /> Field environment</p>
                  <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>{(Object.entries(landscapeLabels) as [LandscapeType, string][]).map(([id, label]) => <button key={id} onClick={() => onLandscapeChange(id)} className="h-10 flex-shrink-0 rounded-xl px-3 text-[11px] font-bold" style={{ background: landscape === id ? `${landscapeColors[id].label}18` : "rgba(255,255,255,0.05)", border: `1px solid ${landscape === id ? `${landscapeColors[id].label}55` : "rgba(255,255,255,0.08)"}`, color: landscape === id ? landscapeColors[id].label : "rgba(255,255,255,0.52)" }}>{label}</button>)}</div>
                </div>

                <div className="mt-4 overflow-hidden rounded-2xl" style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="flex items-center justify-between px-3 pt-3"><p className="text-xs font-black uppercase tracking-[0.1em] text-white/70" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Field equipment</p><span className="text-[11px] text-white/42">{placedEquipmentCount} placed</span></div>
                  <EquipmentToolbar activeType={activeEquipmentType} onSelect={onEquipmentSelect} placedCount={placedEquipmentCount} onClearAll={onClearEquipment} enabled={equipmentPlacementEnabled} onToggle={onEquipmentToggle} />
                  {equipmentPlacementEnabled && <p className="px-3 pb-3 text-[11px] leading-relaxed text-white/42">Select an item, then tap the field to place it. Drag an item to reposition it; use its on-field controls to rotate or delete.</p>}
                </div>
                <button onClick={() => onViewChange("saved")} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.35)", color: "#fb923c", fontFamily: "Barlow Condensed, sans-serif" }}><Bookmark size={14} />Save current setup</button>
                {appMode === "custom" && <button onClick={() => onModeChange("custom")} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-[0.08em]" style={{ background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.35)", color: "#fb923c", fontFamily: "Barlow Condensed, sans-serif" }}><RotateCcw size={14} /> Return to custom builder</button>}
              </div>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
