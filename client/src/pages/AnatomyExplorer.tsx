/**
 * AnatomyExplorer.tsx
 * Full-page interactive 3D anatomy explorer.
 * Left: 3D rotatable body model with 16 clickable muscle hotspots.
 * Right: Sport-specific movement panel, cone drill linkages, exercise list.
 */

import { useState, useCallback } from "react";
import { Link } from "wouter";
import {
  Bone, Dumbbell, Zap, Target, Shield, ChevronRight,
  Filter, RotateCcw, Activity, AlertTriangle, Info,
  ArrowLeft, ImageIcon, ChevronDown, ChevronUp, ZoomIn, Users
} from "lucide-react";
import SportAnatomyFigure from "@/components/SportAnatomyFigure";

const ANATOMY_DIAGRAM_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp/anatomy-diagram_5ddd81a3.png";
import {
  MUSCLE_GROUPS, SPORTS, CONE_DRILLS,
  getMuscleById, getMusclesForSport, getMusclesForDrill,
  getRiskColor, getPhaseLabel,
  type MuscleGroup, type RiskLevel,
} from "@/lib/muscleData";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const RISK_LABELS: Record<RiskLevel, string> = {
  low: "Low Risk",
  medium: "Medium Risk",
  high: "High Risk",
  critical: "Critical Risk",
};

const REGION_COLORS: Record<string, string> = {
  upper: "text-blue-400",
  core: "text-yellow-400",
  lower: "text-green-400",
  full: "text-purple-400",
};

// ─── Muscle list sidebar ──────────────────────────────────────────────────────

function MuscleListItem({
  muscle,
  isSelected,
  isHovered,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: {
  muscle: MuscleGroup;
  isSelected: boolean;
  isHovered: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`w-full text-left px-3 py-2 rounded-lg border transition-all flex items-center gap-2 ${
        isSelected
          ? "border-opacity-80 bg-opacity-20"
          : isHovered
          ? "border-opacity-40 bg-opacity-10"
          : "border-gray-700 bg-transparent hover:border-gray-500"
      }`}
      style={{
        borderColor: isSelected || isHovered ? muscle.color : undefined,
        backgroundColor: isSelected ? `${muscle.color}22` : isHovered ? `${muscle.color}11` : undefined,
      }}
    >
      <div
        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: muscle.color, boxShadow: isSelected ? `0 0 6px ${muscle.glowColor}` : "none" }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold text-white truncate">{muscle.shortName}</div>
        <div className={`text-xs ${REGION_COLORS[muscle.region]} capitalize`}>{muscle.region}</div>
      </div>
      <div
        className="text-xs px-1.5 py-0.5 rounded text-white font-semibold flex-shrink-0"
        style={{ backgroundColor: getRiskColor(muscle.riskLevel) + "44", color: getRiskColor(muscle.riskLevel) }}
      >
        {muscle.riskLevel === "critical" ? "!" : muscle.riskLevel[0].toUpperCase()}
      </div>
    </button>
  );
}

// ─── Detail panel ─────────────────────────────────────────────────────────────

function MuscleDetailPanel({
  muscle,
  selectedSport,
  selectedDrill,
}: {
  muscle: MuscleGroup;
  selectedSport: string;
  selectedDrill: string;
}) {
  const [activeTab, setActiveTab] = useState<"exercises" | "sports" | "drills" | "prevention">("exercises");

  const filteredSportMovements = selectedSport === "All Sports"
    ? muscle.sportMovements
    : muscle.sportMovements.filter((s) => s.sport === selectedSport);

  const filteredDrillLinkages = selectedDrill === "All Drills"
    ? muscle.coneDrillLinkages
    : muscle.coneDrillLinkages.filter((d) => d.drillName === selectedDrill);

  const tabs = [
    { id: "exercises" as const, label: "Exercises", icon: Dumbbell, count: muscle.exercises.length },
    { id: "sports" as const, label: "Sport Movements", icon: Activity, count: filteredSportMovements.length },
    { id: "drills" as const, label: "Cone Drills", icon: Target, count: filteredDrillLinkages.length },
    { id: "prevention" as const, label: "Prevention", icon: Shield, count: muscle.preventionTips.length },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="p-4 rounded-t-lg border-b border-gray-700"
        style={{ background: `linear-gradient(135deg, ${muscle.color}22 0%, transparent 100%)` }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-white">{muscle.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-semibold capitalize ${REGION_COLORS[muscle.region]}`}>
                {muscle.region} body
              </span>
              <span className="text-gray-500">·</span>
              <span
                className="text-xs font-bold px-2 py-0.5 rounded"
                style={{ backgroundColor: getRiskColor(muscle.riskLevel) + "33", color: getRiskColor(muscle.riskLevel) }}
              >
                {RISK_LABELS[muscle.riskLevel]}
              </span>
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: muscle.color + "33", border: `2px solid ${muscle.color}` }}
          >
            <Bone className="w-5 h-5" style={{ color: muscle.color }} />
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-2 leading-relaxed">{muscle.myofascialNotes}</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-all ${
                activeTab === tab.id
                  ? "border-lime-400 text-lime-400"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded text-xs ${
                activeTab === tab.id ? "bg-lime-400/20 text-lime-400" : "bg-gray-700 text-gray-400"
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {/* Exercises tab */}
        {activeTab === "exercises" && (
          <div className="space-y-2">
            {muscle.exercises.map((ex, i) => (
              <div
                key={i}
                className="p-3 rounded-lg border border-gray-700 bg-gray-800/50 hover:border-gray-500 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="text-sm font-bold text-white">{ex.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{ex.equipment}</div>
                    {ex.notes && <div className="text-xs text-blue-400 mt-1 italic">{ex.notes}</div>}
                  </div>
                  {(ex.sets || ex.reps) && (
                    <div className="text-right flex-shrink-0">
                      {ex.sets && <div className="text-xs font-bold text-lime-400">{ex.sets} sets</div>}
                      {ex.reps && <div className="text-xs text-gray-300">{ex.reps}</div>}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sport movements tab */}
        {activeTab === "sports" && (
          <div className="space-y-2">
            {filteredSportMovements.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No movements for {selectedSport}</p>
              </div>
            ) : (
              filteredSportMovements.map((sm, i) => (
                <div key={i} className="p-3 rounded-lg border border-gray-700 bg-gray-800/50">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black text-lime-400 uppercase tracking-wider">{sm.sport}</span>
                    <ChevronRight className="w-3 h-3 text-gray-500" />
                    <span className="text-xs font-semibold text-white">{sm.movement}</span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{sm.description}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {sm.phase.map((p) => (
                      <span
                        key={p}
                        className="text-xs px-2 py-0.5 rounded-full bg-blue-900/40 text-blue-300 border border-blue-700/40"
                      >
                        {getPhaseLabel(p)}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Cone drills tab */}
        {activeTab === "drills" && (
          <div className="space-y-2">
            {filteredDrillLinkages.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Target className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No linkages for {selectedDrill}</p>
              </div>
            ) : (
              filteredDrillLinkages.map((dl, i) => (
                <div key={i} className="p-3 rounded-lg border border-gray-700 bg-gray-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-black text-white">{dl.drillName}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        dl.activationLevel === "primary"
                          ? "bg-red-900/40 text-red-300 border border-red-700/40"
                          : dl.activationLevel === "secondary"
                          ? "bg-yellow-900/40 text-yellow-300 border border-yellow-700/40"
                          : "bg-gray-700/40 text-gray-300 border border-gray-600/40"
                      }`}
                    >
                      {dl.activationLevel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    <Zap className="w-3 h-3 text-lime-400" />
                    <span className="text-xs text-lime-400 font-semibold">{getPhaseLabel(dl.phase)}</span>
                  </div>
                  <div className="p-2 rounded bg-gray-900/60 border border-gray-700">
                    <p className="text-xs text-gray-300 italic leading-relaxed">
                      <span className="text-lime-400 font-bold not-italic">Coach Cue: </span>
                      {dl.coachingCue}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Prevention tab */}
        {activeTab === "prevention" && (
          <div className="space-y-3">
            {/* Injury risks */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Injury Risks</span>
              </div>
              <div className="space-y-1">
                {muscle.injuryRisks.map((risk, i) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded bg-red-900/20 border border-red-800/30">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                    <span className="text-xs text-red-200">{risk}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Prevention tips */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-xs font-bold text-green-400 uppercase tracking-wider">Prevention Tips</span>
              </div>
              <div className="space-y-1">
                {muscle.preventionTips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded bg-green-900/20 border border-green-800/30">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                    <span className="text-xs text-green-200">{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Myofascial notes */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Myofascial Chain</span>
              </div>
              <div className="p-3 rounded bg-blue-900/20 border border-blue-800/30">
                <p className="text-xs text-blue-200 leading-relaxed">{muscle.myofascialNotes}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyDetailPanel() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="w-16 h-16 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center mb-4">
        <Bone className="w-8 h-8 text-gray-600" />
      </div>
      <h3 className="text-base font-bold text-gray-400 mb-2">Select a Muscle Group</h3>
      <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
        Click any glowing hotspot on the 3D model or choose a muscle from the list to explore exercises, sport-specific movements, and cone drill linkages.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2 w-full max-w-xs">
        {MUSCLE_GROUPS.slice(0, 4).map((m) => (
          <div key={m.id} className="flex items-center gap-2 p-2 rounded bg-gray-800/50 border border-gray-700">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: m.color }} />
            <span className="text-xs text-gray-400 truncate">{m.shortName}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-600 mt-3">+{MUSCLE_GROUPS.length - 4} more muscle groups</p>
    </div>
  );
}
// ─── Anatomy Diagram Reference Panel ───────────────────────────────────────────

function AnatomyDiagramPanel() {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      {/* Full diagram panel — always visible */}
      <div className="flex-1 flex flex-col bg-gray-950 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-900/80 flex-shrink-0">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-bold text-white uppercase tracking-wider">Muscle Reference Diagram</span>
            <span className="text-xs text-gray-500">— Labeled Muscle Map with Exercises</span>
          </div>
          <button
            onClick={() => setLightboxOpen(true)}
            className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 transition-colors px-3 py-1.5 rounded-lg border border-purple-700/40 hover:border-purple-500/60 bg-purple-900/20"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            Full View
          </button>
        </div>

        {/* Diagram image */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div
            className="relative rounded-xl overflow-hidden border border-gray-700 cursor-pointer group max-w-lg w-full"
            onClick={() => setLightboxOpen(true)}
            title="Click to view full size"
          >
            <img
              src={ANATOMY_DIAGRAM_URL}
              alt="Labeled muscle anatomy diagram with exercises for each muscle group"
              className="w-full h-auto object-contain bg-black group-hover:opacity-90 transition-opacity"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-black/60 rounded-full p-4 backdrop-blur-sm">
                <ZoomIn className="w-8 h-8 text-white" />
              </div>
            </div>
            <div className="absolute bottom-3 right-3 bg-black/70 rounded-lg px-3 py-1.5 text-xs text-gray-300 backdrop-blur-sm border border-gray-600/40">
              16 Muscle Groups
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-500 text-center pb-4">
          Click the diagram to view full size — all labeled exercises per muscle group
        </p>
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="relative max-w-3xl w-full max-h-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm flex items-center gap-1 transition-colors"
            >
              ✕ Close
            </button>
            <img
              src={ANATOMY_DIAGRAM_URL}
              alt="Full size labeled muscle anatomy diagram"
              className="w-full h-auto rounded-xl border border-gray-700 shadow-2xl"
            />
            <p className="text-center text-xs text-gray-400 mt-3">
              Labeled muscle groups with sport-specific exercises — click anywhere outside to close
            </p>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Main page ──────────────────────────────────────────────────────────────────
export default function AnatomyExplorer() {
  const [centerMode, setCenterMode] = useState<"diagram" | "sport">("diagram");
  const [selectedMuscleId, setSelectedMuscleId] = useState<string | null>(null);
  const [selectedSport, setSelectedSport] = useState("All Sports");
  const [selectedDrill, setSelectedDrill] = useState("All Drills");
  const [regionFilter, setRegionFilter] = useState<"all" | "upper" | "core" | "lower">("all");

  const selectedMuscle = selectedMuscleId ? getMuscleById(selectedMuscleId) : null;

  const handleSelectMuscle = useCallback((id: string | null) => {
    setSelectedMuscleId(id);
  }, []);

  // Filter muscle list by region and sport
  const filteredMuscles = MUSCLE_GROUPS.filter((m) => {
    if (regionFilter !== "all" && m.region !== regionFilter) return false;
    if (selectedSport !== "All Sports") {
      const hasSport = m.sportMovements.some((s) => s.sport === selectedSport);
      if (!hasSport) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <button className="p-1.5 rounded-lg border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-purple-600/30 border border-purple-500/50 flex items-center justify-center">
                <Bone className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <h1 className="text-base font-black text-white leading-none">3D Anatomy Explorer</h1>
                <p className="text-xs text-gray-400">Sport-Specific Muscle Activation & Cone Drill Linkages</p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />

            {/* Sport filter */}
            <select
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
              className="text-xs bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-white focus:border-lime-500 focus:outline-none"
            >
              {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Drill filter */}
            <select
              value={selectedDrill}
              onChange={(e) => setSelectedDrill(e.target.value)}
              className="text-xs bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-white focus:border-lime-500 focus:outline-none"
            >
              <option value="All Drills">All Drills</option>
              {CONE_DRILLS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>

            {/* Region filter */}
            <div className="flex rounded border border-gray-600 overflow-hidden">
              {(["all", "upper", "core", "lower"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRegionFilter(r)}
                  className={`px-2 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    regionFilter === r
                      ? "bg-lime-500 text-black"
                      : "bg-gray-800 text-gray-400 hover:text-white"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Reset */}
            {(selectedMuscleId || selectedSport !== "All Sports" || selectedDrill !== "All Drills" || regionFilter !== "all") && (
              <button
                onClick={() => {
                  setSelectedMuscleId(null);
                  setSelectedSport("All Sports");
                  setSelectedDrill("All Drills");
                  setRegionFilter("all");
                }}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 64px)" }}>

        {/* Left: Muscle list */}
        <div className="w-44 flex-shrink-0 border-r border-gray-800 bg-gray-900/50 overflow-y-auto p-2 space-y-1">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1 py-1">
            {filteredMuscles.length} Groups
          </div>
          {filteredMuscles.map((muscle) => (
            <MuscleListItem
              key={muscle.id}
              muscle={muscle}
              isSelected={selectedMuscleId === muscle.id}
              isHovered={false}
              onClick={() => handleSelectMuscle(muscle.id)}
              onMouseEnter={() => {}}
              onMouseLeave={() => {}}
            />
          ))}
        </div>

        {/* Center: Tab switcher + content */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {/* Tab bar */}
          <div className="flex items-center gap-1 px-3 py-2 border-b border-gray-800 bg-gray-900/80 flex-shrink-0">
            <button
              onClick={() => setCenterMode("diagram")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                centerMode === "diagram"
                  ? "bg-purple-600/30 text-purple-300 border border-purple-600/50"
                  : "text-gray-400 hover:text-white border border-transparent"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Reference Diagram
            </button>
            <button
              onClick={() => setCenterMode("sport")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                centerMode === "sport"
                  ? "bg-lime-600/30 text-lime-300 border border-lime-600/50"
                  : "text-gray-400 hover:text-white border border-transparent"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Sport-Specific Figures
              <span className="ml-1 text-xs bg-lime-700/50 text-lime-300 px-1.5 py-0.5 rounded-full">5 Sports</span>
            </button>
          </div>

          {/* Content */}
          {centerMode === "diagram" ? (
            <AnatomyDiagramPanel />
          ) : (
            <div className="flex-1 overflow-y-auto p-4 bg-gray-950">
              <SportAnatomyFigure />
            </div>
          )}
        </div>

        {/* Right: Detail panel */}
        <div className="w-80 flex-shrink-0 border-l border-gray-800 bg-gray-900/50 overflow-hidden flex flex-col">
          {selectedMuscle ? (
            <MuscleDetailPanel
              muscle={selectedMuscle}
              selectedSport={selectedSport}
              selectedDrill={selectedDrill}
            />
          ) : (
            <EmptyDetailPanel />
          )}
        </div>
      </div>
    </div>
  );
}
