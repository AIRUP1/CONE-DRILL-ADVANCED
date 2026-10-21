// ============================================================
// SportAnatomyFigure — Sport-Specific Anatomy Heatmap
// SVG human silhouette with color-coded muscle activation
// overlays for 5 sports × multiple positions
// ============================================================

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, ChevronUp, Zap, Target, Shield,
  Activity, Dumbbell, Link2, Info, X
} from "lucide-react";
import {
  SPORT_FIGURES, getSportById, getPositionById,
  type MuscleActivation, type MovementPhase, type ActivationLevel
} from "@/lib/sportAnatomyData";

// ─── Activation color scale ────────────────────────────────────────────────────
const ACTIVATION_COLORS: Record<ActivationLevel, { fill: string; stroke: string; label: string; icon: typeof Zap }> = {
  primary:    { fill: "rgba(239,68,68,0.75)",  stroke: "#ef4444", label: "Primary",    icon: Zap },
  secondary:  { fill: "rgba(251,146,60,0.65)", stroke: "#fb923c", label: "Secondary",  icon: Activity },
  stabilizer: { fill: "rgba(250,204,21,0.50)", stroke: "#facc15", label: "Stabilizer", icon: Shield },
  inactive:   { fill: "rgba(100,116,139,0.15)",stroke: "#475569", label: "Inactive",   icon: Target },
};

// ─── SVG muscle zone paths (simplified anatomical silhouette) ─────────────────
// Each zone maps a muscleId to an SVG path within a 200×420 viewBox
const MUSCLE_ZONES: Record<string, { path: string; cx: number; cy: number; label: string }> = {
  traps:          { path: "M 80,38 Q 100,30 120,38 L 125,60 Q 100,55 75,60 Z",                        cx: 100, cy: 48,  label: "Traps" },
  neck:           { path: "M 88,18 L 112,18 L 115,38 Q 100,35 85,38 Z",                               cx: 100, cy: 28,  label: "Neck" },
  mid_delt:       { path: "M 60,58 Q 50,65 48,80 L 62,85 Q 68,70 72,60 Z",                            cx: 55,  cy: 72,  label: "Mid Delt" },
  min_pec:        { path: "M 80,62 Q 90,58 100,60 L 100,80 Q 90,82 80,80 Z",                          cx: 90,  cy: 70,  label: "Min Pec" },
  front_delt:     { path: "M 128,58 Q 140,65 142,80 L 128,85 Q 122,70 118,60 Z",                      cx: 135, cy: 72,  label: "Front Delt" },
  biceps:         { path: "M 52,88 Q 44,100 44,118 L 58,120 Q 60,104 64,90 Z",                        cx: 52,  cy: 104, label: "Biceps" },
  major_pec:      { path: "M 80,62 Q 100,58 120,62 L 122,88 Q 100,92 78,88 Z",                        cx: 100, cy: 75,  label: "Major Pec" },
  abs:            { path: "M 82,92 Q 100,88 118,92 L 118,130 Q 100,134 82,130 Z",                     cx: 100, cy: 111, label: "Abs" },
  oblique:        { path: "M 72,92 L 82,92 L 82,130 Q 72,128 68,118 Z",                               cx: 75,  cy: 111, label: "Oblique" },
  brachioradialis:{ path: "M 58,122 Q 50,134 50,150 L 62,152 Q 64,136 68,124 Z",                      cx: 56,  cy: 137, label: "Brachioradialis" },
  wrist_flexor:   { path: "M 50,152 Q 44,162 44,172 L 56,174 Q 58,164 62,154 Z",                      cx: 50,  cy: 163, label: "Wrist Flexor" },
  abductors:      { path: "M 82,134 Q 92,130 100,132 L 100,168 Q 90,170 80,168 Z",                    cx: 90,  cy: 150, label: "Abductors" },
  quad_adductor:  { path: "M 78,168 Q 90,164 102,168 L 104,230 Q 90,234 76,230 Z",                    cx: 90,  cy: 199, label: "Quad & Adductor" },
  hamstrings:     { path: "M 100,168 Q 112,164 122,168 L 124,230 Q 110,234 98,230 Z",                 cx: 111, cy: 199, label: "Hamstrings" },
  calf:           { path: "M 80,234 Q 90,230 100,234 L 102,290 Q 90,294 78,290 Z",                    cx: 90,  cy: 262, label: "Calf" },
  tibialis_anterior: { path: "M 100,234 Q 110,230 118,234 L 118,290 Q 108,294 98,290 Z",              cx: 109, cy: 262, label: "Tibialis" },
};

// ─── Human silhouette SVG body outline ────────────────────────────────────────
function BodySilhouette() {
  return (
    <g opacity={0.25} fill="#64748b" stroke="#94a3b8" strokeWidth="0.5">
      {/* Head */}
      <ellipse cx="100" cy="14" rx="14" ry="16" />
      {/* Neck */}
      <rect x="92" y="28" width="16" height="12" rx="3" />
      {/* Torso */}
      <path d="M 68,40 Q 60,50 58,70 L 56,140 Q 60,148 68,152 L 132,152 Q 140,148 144,140 L 142,70 Q 140,50 132,40 Z" />
      {/* Left arm */}
      <path d="M 58,42 Q 44,50 40,70 L 38,130 Q 40,138 46,140 L 54,138 Q 52,128 54,100 L 62,70 Q 64,52 68,42 Z" />
      {/* Right arm */}
      <path d="M 142,42 Q 156,50 160,70 L 162,130 Q 160,138 154,140 L 146,138 Q 148,128 146,100 L 138,70 Q 136,52 132,42 Z" />
      {/* Left hand */}
      <ellipse cx="42" cy="148" rx="8" ry="12" />
      {/* Right hand */}
      <ellipse cx="158" cy="148" rx="8" ry="12" />
      {/* Hips */}
      <path d="M 68,152 Q 60,158 58,168 L 62,200 L 100,200 L 100,152 Z" />
      <path d="M 132,152 Q 140,158 142,168 L 138,200 L 100,200 L 100,152 Z" />
      {/* Left leg */}
      <path d="M 62,200 L 58,300 Q 60,310 68,312 L 80,310 Q 82,300 80,290 L 78,200 Z" />
      {/* Right leg */}
      <path d="M 138,200 L 142,300 Q 140,310 132,312 L 120,310 Q 118,300 120,290 L 122,200 Z" />
      {/* Left foot */}
      <ellipse cx="70" cy="316" rx="12" ry="8" />
      {/* Right foot */}
      <ellipse cx="130" cy="316" rx="12" ry="8" />
    </g>
  );
}

// ─── Muscle zone overlay ───────────────────────────────────────────────────────
interface MuscleZoneProps {
  muscleId: string;
  activation: MuscleActivation | undefined;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

function MuscleZone({ muscleId, activation, isSelected, isHovered, onSelect, onHover }: MuscleZoneProps) {
  const zone = MUSCLE_ZONES[muscleId];
  if (!zone) return null;

  const level = activation?.activationLevel ?? "inactive";
  const colors = ACTIVATION_COLORS[level];
  const pct = activation?.activationPercent ?? 0;

  return (
    <g
      style={{ cursor: activation ? "pointer" : "default" }}
      onClick={() => activation && onSelect(muscleId)}
      onMouseEnter={() => onHover(muscleId)}
      onMouseLeave={() => onHover(null)}
    >
      <path
        d={zone.path}
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth={isSelected ? 2.5 : isHovered ? 1.5 : 0.8}
        opacity={isSelected ? 1 : isHovered ? 0.9 : 0.75}
        style={{ transition: "all 0.2s ease" }}
      />
      {/* Activation percent label for primary/secondary */}
      {pct >= 70 && (
        <text
          x={zone.cx}
          y={zone.cy + 4}
          textAnchor="middle"
          fontSize="7"
          fill="white"
          fontWeight="bold"
          style={{ pointerEvents: "none", textShadow: "0 1px 2px rgba(0,0,0,0.8)" }}
        >
          {pct}%
        </text>
      )}
      {/* Pulse ring for selected */}
      {isSelected && (
        <circle
          cx={zone.cx}
          cy={zone.cy}
          r="12"
          fill="none"
          stroke={colors.stroke}
          strokeWidth="1.5"
          opacity={0.6}
          style={{ animation: "pulse 1.5s ease-in-out infinite" }}
        />
      )}
    </g>
  );
}

// ─── Exercise card ─────────────────────────────────────────────────────────────
function ExerciseCard({ exercise }: { exercise: { name: string; sets: string; reps: string; cue: string } }) {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-3 space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-white">{exercise.name}</span>
        <span className="text-xs text-slate-400 bg-slate-700 px-2 py-0.5 rounded">
          {exercise.sets}×{exercise.reps}
        </span>
      </div>
      <p className="text-xs text-slate-400 italic">"{exercise.cue}"</p>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function SportAnatomyFigure() {
  const [selectedSportId, setSelectedSportId] = useState("football");
  const [selectedPositionId, setSelectedPositionId] = useState("football_db");
  const [selectedMuscleId, setSelectedMuscleId] = useState<string | null>(null);
  const [hoveredMuscleId, setHoveredMuscleId] = useState<string | null>(null);
  const [selectedPhase, setSelectedPhase] = useState<MovementPhase | "all">("all");
  const [showLegend, setShowLegend] = useState(true);

  const sport = getSportById(selectedSportId);
  const position = getPositionById(selectedSportId, selectedPositionId);

  // Build a lookup: muscleId → MuscleActivation for the current position
  const activationMap = useMemo(() => {
    const map: Record<string, MuscleActivation> = {};
    position?.muscleActivations.forEach(m => { map[m.muscleId] = m; });
    return map;
  }, [position]);

  // Filter by movement phase
  const filteredActivations = useMemo(() => {
    if (!position) return [];
    if (selectedPhase === "all") return position.muscleActivations;
    return position.muscleActivations.filter(m => m.movementPhases.includes(selectedPhase));
  }, [position, selectedPhase]);

  const selectedMuscle = selectedMuscleId ? activationMap[selectedMuscleId] : null;

  // When sport changes, reset to first position
  const handleSportChange = (sportId: string) => {
    const s = getSportById(sportId);
    if (s) {
      setSelectedSportId(sportId);
      setSelectedPositionId(s.positions[0].id);
      setSelectedMuscleId(null);
      setSelectedPhase("all");
    }
  };

  const phases: { id: MovementPhase | "all"; label: string }[] = [
    { id: "all", label: "All Phases" },
    { id: "acceleration", label: "Acceleration" },
    { id: "cut", label: "Cut" },
    { id: "deceleration", label: "Deceleration" },
    { id: "landing", label: "Landing" },
    { id: "rotation", label: "Rotation" },
    { id: "throwing", label: "Throwing" },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* ── Sport selector ── */}
      <div className="flex flex-wrap gap-2">
        {SPORT_FIGURES.map(s => (
          <button
            key={s.id}
            onClick={() => handleSportChange(s.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold border transition-all ${
              selectedSportId === s.id
                ? "border-transparent text-white shadow-lg scale-105"
                : "border-slate-600 text-slate-400 hover:border-slate-400 hover:text-white bg-slate-800/40"
            }`}
            style={selectedSportId === s.id ? { backgroundColor: s.color, borderColor: s.accentColor } : {}}
          >
            <span className="text-lg">{s.icon}</span>
            <span>{s.name}</span>
          </button>
        ))}
      </div>

      {/* ── Position selector ── */}
      {sport && (
        <div className="flex flex-wrap gap-2">
          {sport.positions.map(pos => (
            <button
              key={pos.id}
              onClick={() => { setSelectedPositionId(pos.id); setSelectedMuscleId(null); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-all ${
                selectedPositionId === pos.id
                  ? "text-white border-transparent"
                  : "border-slate-600 text-slate-400 hover:text-white hover:border-slate-400 bg-slate-800/40"
              }`}
              style={selectedPositionId === pos.id ? { backgroundColor: sport.accentColor + "33", borderColor: sport.accentColor, color: sport.accentColor } : {}}
            >
              {pos.name}
            </button>
          ))}
        </div>
      )}

      {/* ── Movement phase filter ── */}
      <div className="flex flex-wrap gap-1.5">
        {phases.map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedPhase(p.id)}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-all border ${
              selectedPhase === p.id
                ? "bg-violet-600 border-violet-500 text-white"
                : "border-slate-600 text-slate-400 hover:text-white bg-slate-800/40"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* ── Main layout: SVG figure + detail panel ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SVG Heatmap */}
        <div className="relative bg-slate-900/60 border border-slate-700 rounded-xl p-4">
          {/* Sport badge */}
          {sport && (
            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-bold"
              style={{ backgroundColor: sport.color + "33", color: sport.accentColor, border: `1px solid ${sport.accentColor}44` }}>
              <span>{sport.icon}</span>
              <span>{sport.name}</span>
            </div>
          )}

          {/* Legend toggle */}
          <button
            onClick={() => setShowLegend(!showLegend)}
            className="absolute top-3 right-3 text-xs text-slate-400 hover:text-white flex items-center gap-1"
          >
            <Info size={12} />
            Legend
            {showLegend ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>

          {/* Legend */}
          <AnimatePresence>
            {showLegend && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-8 mb-3 flex flex-wrap gap-2"
              >
                {(Object.entries(ACTIVATION_COLORS) as [ActivationLevel, typeof ACTIVATION_COLORS[ActivationLevel]][]).map(([level, cfg]) => (
                  <div key={level} className="flex items-center gap-1.5 text-xs text-slate-300">
                    <div className="w-3 h-3 rounded-sm border" style={{ backgroundColor: cfg.fill, borderColor: cfg.stroke }} />
                    <span>{cfg.label}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* SVG body */}
          <div className="flex justify-center mt-2">
            <svg viewBox="0 0 200 340" width="220" height="370" className="overflow-visible">
              <style>{`
                @keyframes pulse {
                  0%, 100% { opacity: 0.6; transform: scale(1); }
                  50% { opacity: 1; transform: scale(1.3); }
                }
              `}</style>
              <BodySilhouette />
              {Object.keys(MUSCLE_ZONES).map(muscleId => {
                const activation = filteredActivations.find(m => m.muscleId === muscleId)
                  ?? (selectedPhase === "all" ? activationMap[muscleId] : undefined);
                return (
                  <MuscleZone
                    key={muscleId}
                    muscleId={muscleId}
                    activation={activation}
                    isSelected={selectedMuscleId === muscleId}
                    isHovered={hoveredMuscleId === muscleId}
                    onSelect={setSelectedMuscleId}
                    onHover={setHoveredMuscleId}
                  />
                );
              })}
            </svg>
          </div>

          {/* Hover tooltip */}
          {hoveredMuscleId && activationMap[hoveredMuscleId] && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-white shadow-xl pointer-events-none whitespace-nowrap">
              <span className="font-semibold">{activationMap[hoveredMuscleId].muscleName}</span>
              <span className="mx-2 text-slate-400">·</span>
              <span style={{ color: ACTIVATION_COLORS[activationMap[hoveredMuscleId].activationLevel].stroke }}>
                {ACTIVATION_COLORS[activationMap[hoveredMuscleId].activationLevel].label}
              </span>
              <span className="mx-2 text-slate-400">·</span>
              <span className="text-slate-300">{activationMap[hoveredMuscleId].activationPercent}%</span>
            </div>
          )}

          {/* Click hint */}
          {!selectedMuscleId && (
            <p className="text-center text-xs text-slate-500 mt-2">Click a highlighted zone to see exercises</p>
          )}
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          {/* Position description */}
          {position && !selectedMuscle && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{sport?.icon}</span>
                <div>
                  <h3 className="font-bold text-white">{position.name}</h3>
                  <p className="text-xs text-slate-400">{sport?.name}</p>
                </div>
              </div>
              <p className="text-sm text-slate-300">{position.description}</p>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Key Movements</p>
                <div className="flex flex-wrap gap-1.5">
                  {sport?.keyMovements.map(m => (
                    <span key={m} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{m}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Primary Muscles</p>
                <div className="space-y-1">
                  {filteredActivations
                    .filter(m => m.activationLevel === "primary")
                    .sort((a, b) => b.activationPercent - a.activationPercent)
                    .map(m => (
                      <div key={m.muscleId} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="text-sm text-slate-300">{m.muscleName}</span>
                        <div className="flex-1 bg-slate-700 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full bg-red-500"
                            style={{ width: `${m.activationPercent}%`, transition: "width 0.5s ease" }}
                          />
                        </div>
                        <span className="text-xs text-slate-400 w-8 text-right">{m.activationPercent}%</span>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Muscle detail panel */}
          <AnimatePresence mode="wait">
            {selectedMuscle && (
              <motion.div
                key={selectedMuscleId}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 space-y-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white text-lg">{selectedMuscle.muscleName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full border"
                        style={{
                          color: ACTIVATION_COLORS[selectedMuscle.activationLevel].stroke,
                          borderColor: ACTIVATION_COLORS[selectedMuscle.activationLevel].stroke + "55",
                          backgroundColor: ACTIVATION_COLORS[selectedMuscle.activationLevel].fill,
                        }}
                      >
                        {ACTIVATION_COLORS[selectedMuscle.activationLevel].label} — {selectedMuscle.activationPercent}%
                      </span>
                    </div>
                  </div>
                  <button onClick={() => setSelectedMuscleId(null)} className="text-slate-400 hover:text-white">
                    <X size={16} />
                  </button>
                </div>

                {/* Activation bar */}
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Activation Level</span>
                    <span>{selectedMuscle.activationPercent}%</span>
                  </div>
                  <div className="bg-slate-700 rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedMuscle.activationPercent}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-2 rounded-full"
                      style={{ backgroundColor: ACTIVATION_COLORS[selectedMuscle.activationLevel].stroke }}
                    />
                  </div>
                </div>

                {/* Sport note */}
                <div className="bg-slate-900/60 border border-slate-600 rounded-lg p-3">
                  <p className="text-xs text-slate-300 italic">"{selectedMuscle.sportNote}"</p>
                </div>

                {/* Movement phases */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                    <Activity size={12} /> Movement Phases
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMuscle.movementPhases.map(p => (
                      <span key={p} className="text-xs bg-violet-900/50 text-violet-300 border border-violet-700 px-2 py-0.5 rounded-full capitalize">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Cone drill links */}
                {selectedMuscle.coneDrillLinks.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                      <Link2 size={12} /> Cone Drill Linkages
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedMuscle.coneDrillLinks.map(d => (
                        <span key={d} className="text-xs bg-lime-900/40 text-lime-300 border border-lime-700 px-2 py-0.5 rounded-full">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Exercises */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                    <Dumbbell size={12} /> Exercises
                  </p>
                  <div className="space-y-2">
                    {selectedMuscle.exercises.map((ex, i) => (
                      <ExerciseCard key={i} exercise={ex} />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* All muscles list */}
          <div className="bg-slate-800/40 border border-slate-700 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">All Activated Muscles</p>
            <div className="space-y-1.5">
              {filteredActivations
                .sort((a, b) => b.activationPercent - a.activationPercent)
                .map(m => (
                  <button
                    key={m.muscleId}
                    onClick={() => setSelectedMuscleId(m.muscleId === selectedMuscleId ? null : m.muscleId)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all ${
                      selectedMuscleId === m.muscleId
                        ? "bg-slate-700 border border-slate-500"
                        : "hover:bg-slate-700/50 border border-transparent"
                    }`}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: ACTIVATION_COLORS[m.activationLevel].stroke }}
                    />
                    <span className="text-sm text-slate-300 flex-1">{m.muscleName}</span>
                    <div className="w-20 bg-slate-700 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${m.activationPercent}%`,
                          backgroundColor: ACTIVATION_COLORS[m.activationLevel].stroke,
                        }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 w-8 text-right">{m.activationPercent}%</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
