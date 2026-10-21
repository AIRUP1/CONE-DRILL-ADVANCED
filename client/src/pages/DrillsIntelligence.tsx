// ============================================================
// Drills Intelligence -- Football Drill Research Hub
// Sources: NFL Combine, Performance Lab of CA, GoRout,
//          King Sports Training, ExRx.net, NSCA
// Features:
//   * Full drill database with movement analysis
//   * Video resource links from top coaches
//   * Training modules (sets/reps/rest/progressions)
//   * Muscle group visualization
//   * Coaching cues by phase
//   * Filter by category, difficulty, position
// ============================================================

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, BookOpen, Target, Zap, ChevronDown, ChevronUp,
  ExternalLink, Filter, Search, Award, Dumbbell,
  TrendingUp, Clock, BarChart2, Users, ChevronRight,
  Video, AlertTriangle, CheckCircle, ArrowRight, ArrowLeft
} from "lucide-react";
import { useLocation } from "wouter";
import {
  FOOTBALL_DRILLS,
  DRILL_CATEGORIES,
  POSITION_GROUPS,
  DIFFICULTY_COLORS,
  MOVEMENT_TYPE_LABELS,
  MOVEMENT_TYPE_COLORS,
  CATEGORY_ICONS,
  UNIVERSITY_PROGRAMS,
  type FootballDrill,
  type DifficultyLevel,
  type PositionGroup,
} from "@/lib/footballDrillsData";
import { buildSimulatorUrl, canSimulate } from "@/lib/drillBridge";

// -- Helpers --------------------------------------------------
function DifficultyBadge({ level }: { level: DifficultyLevel }) {
  const color = DIFFICULTY_COLORS[level];
  return (
    <span
      className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest"
      style={{ background: `${color}22`, border: `1px solid ${color}55`, color }}
    >
      {level}
    </span>
  );
}

function MovementPill({ type }: { type: string }) {
  const color = MOVEMENT_TYPE_COLORS[type as keyof typeof MOVEMENT_TYPE_COLORS] ?? "#888";
  const label = MOVEMENT_TYPE_LABELS[type as keyof typeof MOVEMENT_TYPE_LABELS] ?? type;
  return (
    <span
      className="px-2 py-0.5 rounded-full text-[9px] font-semibold"
      style={{ background: `${color}22`, border: `1px solid ${color}44`, color }}
    >
      {label}
    </span>
  );
}

function MuscleBar({ muscle, primary }: { muscle: string; primary: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: primary ? "#AAFF00" : "#555" }}
      />
      <span className={`text-xs ${primary ? "text-[#AAFF00] font-semibold" : "text-[#888]"}`}>
        {muscle}
      </span>
      {primary && (
        <div className="flex-1 h-1 rounded-full overflow-hidden bg-[#1a1a1a]">
          <div className="h-full rounded-full" style={{ width: "85%", background: "#AAFF00" }} />
        </div>
      )}
    </div>
  );
}

// -- University Badge -----------------------------------------
function UniversityBadge({ source }: { source: string }) {
  const colors: Record<string, { bg: string; border: string; text: string }> = {
    Alabama: { bg: "#9e000022", border: "#9e000055", text: "#ff4444" },
    "Ohio State": { bg: "#bb000022", border: "#bb000055", text: "#ff6b6b" },
    LSU: { bg: "#46070022", border: "#7a0a0055", text: "#ffd700" },
    Oregon: { bg: "#00700022", border: "#00700055", text: "#00cc44" },
    Clemson: { bg: "#f56e0022", border: "#f56e0055", text: "#ff8c00" },
    Georgia: { bg: "#ba000022", border: "#ba000055", text: "#ff4444" },
    Michigan: { bg: "#00274c22", border: "#00274c55", text: "#ffcb05" },
    "Penn State": { bg: "#00265522", border: "#00265555", text: "#4fc3f7" },
  };
  const programs = source.split(" / ");
  return (
    <div className="flex flex-wrap gap-1">
      {programs.map(prog => {
        const style = colors[prog.trim()] ?? { bg: "#AAFF0011", border: "#AAFF0033", text: "#AAFF00" };
        return (
          <span
            key={prog}
            className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider"
            style={{ background: style.bg, border: `1px solid ${style.border}`, color: style.text }}
          >
            🎓 {prog.trim()}
          </span>
        );
      })}
    </div>
  );
}

// -- Drill Detail Panel ----------------------------------------
function DrillDetailPanel({ drill, onClose }: { drill: FootballDrill; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<"overview" | "movement" | "coaching" | "training" | "videos">("overview");
  const [, navigate] = useLocation();
  const simulatorUrl = buildSimulatorUrl(drill.id);
  const simulatable = canSimulate(drill.id);

  const tabs = [
    { id: "overview", label: "Overview", icon: BookOpen },
    { id: "movement", label: "Movement", icon: Zap },
    { id: "coaching", label: "Coaching", icon: Target },
    { id: "training", label: "Training", icon: Dumbbell },
    { id: "videos", label: "Videos", icon: Video },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="flex flex-col h-full overflow-hidden"
      style={{ background: "#0a0a0a", borderLeft: "1px solid #1e1e1e" }}
    >
      {/* Header */}
      <div className="flex-shrink-0 p-4" style={{ borderBottom: "1px solid #1e1e1e" }}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <DifficultyBadge level={drill.difficulty} />
              {drill.nflCombineEvent && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest"
                  style={{ background: "#f59e0b22", border: "1px solid #f59e0b55", color: "#f59e0b" }}>
                  🏈 NFL Combine
                </span>
              )}
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold"
                style={{ background: "#3b82f622", border: "1px solid #3b82f644", color: "#3b82f6" }}>
                {drill.category}
              </span>
            </div>
            <h2 className="text-lg font-bold text-white leading-tight">{drill.name}</h2>
            <p className="text-xs text-[#666] mt-0.5">{drill.coneCount} cones . {drill.totalDistance}</p>
            {drill.universitySource && (
              <div className="mt-1.5">
                <UniversityBadge source={drill.universitySource} />
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            {simulatable && simulatorUrl && (
              <button
                onClick={() => navigate(simulatorUrl)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(135deg, #AAFF00 0%, #88cc00 100%)",
                  color: "#000",
                  boxShadow: "0 0 16px rgba(170,255,0,0.4)",
                  fontFamily: "Barlow Condensed, sans-serif",
                  letterSpacing: "0.08em",
                }}
              >
                <Play size={11} fill="currentColor" />
                Simulate
              </button>
            )}
            <button onClick={onClose} className="text-[#555] hover:text-white transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Target time row */}
        {drill.targetTime && (
          <div className="flex gap-3 mt-3">
            {[
              { label: "Elite", value: drill.targetTime.elite, color: "#a855f7" },
              { label: "Good", value: drill.targetTime.good, color: "#22c55e" },
              { label: "Average", value: drill.targetTime.average, color: "#f59e0b" },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex-1 rounded-lg p-2 text-center"
                style={{ background: `${color}11`, border: `1px solid ${color}33` }}>
                <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: `${color}99` }}>{label}</div>
                <div className="text-sm font-bold mt-0.5" style={{ color }}>{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tab bar */}
        <div className="flex gap-1 mt-3 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all"
              style={activeTab === id
                ? { background: "#AAFF0022", border: "1px solid #AAFF0055", color: "#AAFF00" }
                : { background: "transparent", border: "1px solid #2a2a2a", color: "#666" }
              }
            >
              <Icon size={11} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === "overview" && (
          <>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-2">Description</h3>
              <p className="text-sm text-[#aaa] leading-relaxed">{drill.description}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-2">Origin</h3>
              <p className="text-xs text-[#777] leading-relaxed italic">{drill.origin}</p>
            </div>
            {drill.universitySource && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-2">University Programs</h3>
                <UniversityBadge source={drill.universitySource} />
              </div>
            )}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-2">Cone Setup</h3>
              <p className="text-xs text-[#aaa]">{drill.coneSetup}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-2">Best For</h3>
              <div className="flex flex-wrap gap-1.5">
                {drill.positions.map(pos => (
                  <span key={pos} className="px-2 py-0.5 rounded text-[10px] font-semibold"
                    style={{ background: "#1e1e1e", border: "1px solid #2a2a2a", color: "#ccc" }}>
                    {pos}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-2">Tags</h3>
              <div className="flex flex-wrap gap-1">
                {drill.tags.map(tag => (
                  <span key={tag} className="px-1.5 py-0.5 rounded text-[9px] font-medium"
                    style={{ background: "#111", border: "1px solid #222", color: "#555" }}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "movement" && (
          <>
            {/* Muscles */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-3">Muscles Worked</h3>
              <div className="space-y-1.5">
                {drill.primaryMuscles.map(m => <MuscleBar key={m} muscle={m} primary />)}
                {drill.secondaryMuscles.map(m => <MuscleBar key={m} muscle={m} primary={false} />)}
              </div>
            </div>

            {/* Movement phases */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-3">Movement Phases</h3>
              <div className="space-y-3">
                {drill.movementPhases.map((phase, i) => (
                  <div key={i} className="rounded-lg p-3" style={{ background: "#111", border: "1px solid #1e1e1e" }}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                        style={{ background: "#AAFF0022", border: "1px solid #AAFF0055", color: "#AAFF00" }}>
                        {i + 1}
                      </div>
                      <span className="text-xs font-bold text-white">{phase.name}</span>
                    </div>
                    <p className="text-xs text-[#888] mb-2">{phase.description}</p>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {phase.movementTypes.map(mt => <MovementPill key={mt} type={mt} />)}
                    </div>
                    <ul className="space-y-1">
                      {phase.keyPoints.map((kp, j) => (
                        <li key={j} className="flex items-start gap-1.5 text-[10px] text-[#777]">
                          <CheckCircle size={9} className="flex-shrink-0 mt-0.5" style={{ color: "#AAFF00" }} />
                          {kp}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "coaching" && (
          <>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-3">Coaching Cues by Phase</h3>
              <div className="space-y-2">
                {drill.coachingCues.map((cue, i) => (
                  <div key={i} className="rounded-lg p-3" style={{ background: "#111", border: "1px solid #1e1e1e" }}>
                    <div className="text-[10px] font-bold uppercase tracking-widest mb-1"
                      style={{ color: "#f59e0b" }}>
                      {cue.phase}
                    </div>
                    <p className="text-xs text-[#ccc] leading-relaxed">"{cue.cue}"</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#ef4444] mb-3 flex items-center gap-2">
                <AlertTriangle size={12} /> Common Errors
              </h3>
              <div className="space-y-1.5">
                {drill.commonErrors.map((err, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-[#888]">
                    <span className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5"
                      style={{ background: "#ef444422", border: "1px solid #ef444455", color: "#ef4444" }}>
                      ✕
                    </span>
                    {err}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "training" && (
          <>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-3">Training Module</h3>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { label: "Sets", value: drill.trainingModule.sets, icon: BarChart2 },
                  { label: "Reps", value: drill.trainingModule.reps, icon: TrendingUp },
                  { label: "Rest", value: drill.trainingModule.rest.split(" ")[0], icon: Clock },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="rounded-lg p-3 text-center"
                    style={{ background: "#111", border: "1px solid #1e1e1e" }}>
                    <Icon size={14} className="mx-auto mb-1" style={{ color: "#AAFF00" }} />
                    <div className="text-lg font-bold text-white">{value}</div>
                    <div className="text-[10px] text-[#666] uppercase tracking-wider">{label}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#666] mb-4">{drill.trainingModule.rest}</p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#22c55e] mb-2 flex items-center gap-1.5">
                <ArrowRight size={11} /> Progressions
              </h3>
              <div className="space-y-1.5 mb-4">
                {drill.trainingModule.progressions.map((p, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-[#888]">
                    <span className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5"
                      style={{ background: "#22c55e22", border: "1px solid #22c55e55", color: "#22c55e" }}>
                      +
                    </span>
                    {p}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#f59e0b] mb-2 flex items-center gap-1.5">
                <ArrowRight size={11} className="rotate-180" /> Regressions
              </h3>
              <div className="space-y-1.5">
                {drill.trainingModule.regressions.map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-[#888]">
                    <span className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5"
                      style={{ background: "#f59e0b22", border: "1px solid #f59e0b55", color: "#f59e0b" }}>
                      −
                    </span>
                    {r}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "videos" && (
          <>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-3">Video Resources</h3>
              <div className="space-y-3">
                {drill.videos.map((video, i) => (
                  <a
                    key={i}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-lg p-3 transition-all hover:scale-[1.01]"
                    style={{ background: "#111", border: "1px solid #1e1e1e" }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: "#ef444422", border: "1px solid #ef444455" }}>
                        <Play size={16} style={{ color: "#ef4444" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white leading-tight mb-1">{video.title}</p>
                        {video.coach && (
                          <p className="text-[10px] text-[#AAFF00]">Coach: {video.coach}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-[#555]">{video.source}</span>
                          {video.duration && (
                            <span className="text-[10px] text-[#555]">. {video.duration}</span>
                          )}
                          <ExternalLink size={9} className="text-[#555] ml-auto" />
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {drill.exrxReference && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#AAFF00] mb-2">ExRx.net Reference</h3>
                <a
                  href={drill.exrxReference}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-[#3b82f6] hover:text-[#60a5fa] transition-colors"
                >
                  <ExternalLink size={11} />
                  View on ExRx.net -- Speed & Agility Database
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}

// -- Drill Card (list item) ------------------------------------
function DrillListCard({
  drill,
  isSelected,
  onClick,
  onSimulate,
}: {
  drill: FootballDrill;
  isSelected: boolean;
  onClick: () => void;
  onSimulate?: () => void;
}) {
  const allMovements = Array.from(new Set(drill.movementPhases.flatMap(p => p.movementTypes)));
  const catIcon = CATEGORY_ICONS[drill.category] ?? "📋";
  const simulatable = canSimulate(drill.id);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      onClick={onClick}
      className="rounded-xl p-3 cursor-pointer transition-all"
      style={{
        background: isSelected ? "#AAFF0008" : "#0d0d0d",
        border: isSelected ? "1px solid #AAFF0044" : "1px solid #1a1a1a",
        boxShadow: isSelected ? "0 0 12px rgba(170,255,0,0.06)" : "none",
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <DifficultyBadge level={drill.difficulty} />
            <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ background: "#1a1a1a", color: "#888" }}>
              {catIcon} {drill.category}
            </span>
            {drill.nflCombineEvent && (
              <span className="text-[9px] font-bold" style={{ color: "#f59e0b" }}>🏈 COMBINE</span>
            )}
          </div>
          <h3 className="text-sm font-bold text-white leading-tight">{drill.name}</h3>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className="text-[10px] font-semibold" style={{ color: "#AAFF00" }}>{drill.coneCount} cones</span>
          <span className="text-[10px] text-[#555]">{drill.totalDistance}</span>
        </div>
      </div>

      {drill.universitySource && (
        <div className="mb-2">
          <UniversityBadge source={drill.universitySource} />
        </div>
      )}

      <p className="text-[11px] text-[#666] leading-relaxed mb-2 line-clamp-2">{drill.description}</p>

      <div className="flex flex-wrap gap-1 mb-2">
        {allMovements.slice(0, 3).map(mt => <MovementPill key={mt} type={mt} />)}
        {allMovements.length > 3 && (
          <span className="text-[9px] text-[#555]">+{allMovements.length - 3} more</span>
        )}
      </div>

        <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {drill.positions.slice(0, 2).map(pos => (
            <span key={pos} className="text-[9px] px-1.5 py-0.5 rounded"
              style={{ background: "#1a1a1a", color: "#666" }}>
              {pos}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-[10px]" style={{ color: "#ef4444" }}>
            <Video size={9} />
            <span>{drill.videos.length}</span>
          </div>
          {simulatable && onSimulate && (
            <button
              onClick={e => { e.stopPropagation(); onSimulate(); }}
              className="flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all hover:scale-105"
              style={{ background: "#AAFF0022", border: "1px solid #AAFF0055", color: "#AAFF00" }}
            >
              <Play size={8} fill="currentColor" />
              Run
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// -- Main Page -------------------------------------------------
export default function DrillsIntelligence() {
  const [, navigate] = useLocation();
  const [selectedDrill, setSelectedDrill] = useState<FootballDrill | null>(FOOTBALL_DRILLS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [selectedPosition, setSelectedPosition] = useState<string>("All");
  const [selectedUniversity, setSelectedUniversity] = useState<string>("All");
  const [showFilters, setShowFilters] = useState(false);

  const filteredDrills = useMemo(() => {
    return FOOTBALL_DRILLS.filter(drill => {
      const matchesSearch =
        searchQuery === "" ||
        drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        drill.tags.some(t => t.includes(searchQuery.toLowerCase())) ||
        drill.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (drill.universitySource ?? "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "All" || drill.category === selectedCategory;
      const matchesDifficulty = selectedDifficulty === "All" || drill.difficulty === selectedDifficulty;
      const matchesPosition =
        selectedPosition === "All" ||
        drill.positions.includes(selectedPosition as PositionGroup) ||
        drill.positions.includes("All Positions");
      const matchesUniversity =
        selectedUniversity === "All" ||
        (drill.universitySource ?? "").includes(selectedUniversity);
      return matchesSearch && matchesCategory && matchesDifficulty && matchesPosition && matchesUniversity;
    });
  }, [searchQuery, selectedCategory, selectedDifficulty, selectedPosition, selectedUniversity]);

  const stats = useMemo(() => ({
    total: FOOTBALL_DRILLS.length,
    combineEvents: FOOTBALL_DRILLS.filter(d => d.nflCombineEvent).length,
    totalVideos: FOOTBALL_DRILLS.reduce((sum, d) => sum + d.videos.length, 0),
    categories: DRILL_CATEGORIES.length,
    universities: UNIVERSITY_PROGRAMS.length,
  }), []);

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: "#080808", fontFamily: "Barlow Condensed, sans-serif" }}>
      {/* Top header */}
      <div className="flex-shrink-0 px-6 py-4" style={{ borderBottom: "1px solid #1a1a1a" }}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Award size={16} style={{ color: "#AAFF00" }} />
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#AAFF00" }}>
                Drills Intelligence
              </span>
            </div>
            <h1 className="text-2xl font-black text-white uppercase tracking-wide">
              Football Performance Database
            </h1>
            <button
              onClick={() => navigate("/simulator")}
              className="flex items-center gap-1.5 mt-1 text-xs transition-colors"
              style={{ color: "#555", fontFamily: "Barlow Condensed, sans-serif" }}
            >
              <ArrowLeft size={11} />
              Back to Simulator
            </button>
            <p className="text-xs text-[#555] mt-0.5">
              Sourced from NFL Combine, Alabama, Ohio State, LSU, Oregon, Clemson, Georgia, Michigan, Penn State S&C Programs
            </p>
          </div>

          {/* Stats row */}
          <div className="hidden md:flex gap-4">
            {[
              { label: "Drills", value: stats.total, color: "#AAFF00" },
              { label: "Combine Events", value: stats.combineEvents, color: "#f59e0b" },
              { label: "Video Links", value: stats.totalVideos, color: "#ef4444" },
              { label: "Categories", value: stats.categories, color: "#3b82f6" },
              { label: "Universities", value: stats.universities, color: "#a855f7" },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center">
                <div className="text-xl font-black" style={{ color }}>{value}</div>
                <div className="text-[10px] uppercase tracking-wider text-[#555]">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Search + Filter row */}
        <div className="flex items-center gap-3 mt-4">
          <div className="flex-1 relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444]" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search drills, tags, categories..."
              className="w-full pl-8 pr-4 py-2 rounded-lg text-sm text-white placeholder-[#444] outline-none"
              style={{ background: "#111", border: "1px solid #222" }}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
            style={showFilters
              ? { background: "#AAFF0022", border: "1px solid #AAFF0055", color: "#AAFF00" }
              : { background: "#111", border: "1px solid #222", color: "#666" }
            }
          >
            <Filter size={12} />
            Filters
            {showFilters ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>
        </div>

        {/* Expanded filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-3 grid grid-cols-3 gap-3">
                {/* Category */}
                <div className="col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#555] mb-1.5 block">Category</label>
                  <div className="flex flex-wrap gap-1">
                    {["All", ...DRILL_CATEGORIES].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold transition-all"
                        style={selectedCategory === cat
                          ? { background: "#AAFF0022", border: "1px solid #AAFF0055", color: "#AAFF00" }
                          : { background: "#111", border: "1px solid #222", color: "#555" }
                        }
                      >
                        {CATEGORY_ICONS[cat] ?? ""} {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#555] mb-1.5 block">Difficulty</label>
                  <div className="flex flex-wrap gap-1">
                    {["All", "Beginner", "Intermediate", "Advanced", "Elite"].map(diff => (
                      <button
                        key={diff}
                        onClick={() => setSelectedDifficulty(diff)}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold transition-all"
                        style={selectedDifficulty === diff
                          ? { background: "#AAFF0022", border: "1px solid #AAFF0055", color: "#AAFF00" }
                          : { background: "#111", border: "1px solid #222", color: "#555" }
                        }
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Position */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#555] mb-1.5 block">Position</label>
                  <div className="flex flex-wrap gap-1">
                    {["All", ...POSITION_GROUPS].map(pos => (
                      <button
                        key={pos}
                        onClick={() => setSelectedPosition(pos)}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold transition-all"
                        style={selectedPosition === pos
                          ? { background: "#AAFF0022", border: "1px solid #AAFF0055", color: "#AAFF00" }
                          : { background: "#111", border: "1px solid #222", color: "#555" }
                        }
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                {/* University */}
                <div className="col-span-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#555] mb-1.5 block">🎓 University Program</label>
                  <div className="flex flex-wrap gap-1">
                    {["All", ...UNIVERSITY_PROGRAMS].map(uni => (
                      <button
                        key={uni}
                        onClick={() => setSelectedUniversity(uni)}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold transition-all"
                        style={selectedUniversity === uni
                          ? { background: "#a855f722", border: "1px solid #a855f755", color: "#a855f7" }
                          : { background: "#111", border: "1px solid #222", color: "#555" }
                        }
                      >
                        {uni}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main content: list + detail */}
      <div className="flex-1 flex overflow-hidden">
        {/* Drill list */}
        <div
          className="flex-shrink-0 overflow-y-auto p-4 space-y-2"
          style={{
            width: selectedDrill ? "360px" : "100%",
            borderRight: selectedDrill ? "1px solid #1a1a1a" : "none",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-[#555]">
              {filteredDrills.length} drill{filteredDrills.length !== 1 ? "s" : ""} found
            </span>
            {(selectedCategory !== "All" || selectedDifficulty !== "All" || selectedPosition !== "All" || searchQuery) && (
              <button
                onClick={() => { setSelectedCategory("All"); setSelectedDifficulty("All"); setSelectedPosition("All"); setSearchQuery(""); }}
                className="text-[10px] text-[#ef4444] hover:text-[#f87171] transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {filteredDrills.map(drill => (
              <DrillListCard
                key={drill.id}
                drill={drill}
                isSelected={selectedDrill?.id === drill.id}
                onClick={() => setSelectedDrill(selectedDrill?.id === drill.id ? null : drill)}
                onSimulate={() => {
                  const url = buildSimulatorUrl(drill.id);
                  if (url) navigate(url);
                }}
              />
            ))}
          </AnimatePresence>

          {filteredDrills.length === 0 && (
            <div className="text-center py-12">
              <Search size={32} className="mx-auto mb-3 text-[#333]" />
              <p className="text-sm text-[#555]">No drills match your filters.</p>
              <button
                onClick={() => { setSelectedCategory("All"); setSelectedDifficulty("All"); setSelectedPosition("All"); setSearchQuery(""); }}
                className="mt-2 text-xs text-[#AAFF00] hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Detail panel */}
        <AnimatePresence>
          {selectedDrill && (
            <div className="flex-1 overflow-hidden">
              <DrillDetailPanel
                drill={selectedDrill}
                onClose={() => setSelectedDrill(null)}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
