// ============================================================
// PositionDrillsToolbox — Football Position-Specific Drills
// Features:
//   • 9 position tabs (QB, RB, WR, TE, OL, DL, LB, DB, K/P)
//   • Drill cards with images, descriptions, coaching cues
//   • Difficulty filter
//   • Movement type badges
//   • Expandable drill details
// ============================================================

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, ChevronUp, Target, Zap, Clock, RotateCcw,
  BookOpen, Star, Filter
} from "lucide-react";
import {
  FOOTBALL_POSITIONS,
  TOTAL_FOOTBALL_DRILLS,
  type FootballPosition,
  type PositionDrill,
  type DifficultyLevel
} from "@/lib/footballPositionDrills";

const DIFFICULTY_COLORS: Record<DifficultyLevel, string> = {
  Beginner: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  Intermediate: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  Advanced: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  Elite: "bg-red-500/20 text-red-300 border-red-500/30",
};

const MOVEMENT_COLORS: Record<string, string> = {
  Sprint: "bg-lime-500/20 text-lime-300",
  Backpedal: "bg-blue-500/20 text-blue-300",
  Shuffle: "bg-purple-500/20 text-purple-300",
  Crossover: "bg-pink-500/20 text-pink-300",
  Drop: "bg-cyan-500/20 text-cyan-300",
  Cut: "bg-orange-500/20 text-orange-300",
  Route: "bg-yellow-500/20 text-yellow-300",
};

interface DrillCardProps {
  drill: PositionDrill;
  positionColor: string;
  onSelect?: (drill: PositionDrill) => void;
}

function DrillCard({ drill, positionColor, onSelect }: DrillCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      className="rounded-xl border border-white/10 bg-white/5 overflow-hidden hover:border-white/20 transition-colors"
      style={{ borderLeftColor: positionColor, borderLeftWidth: 3 }}
    >
      {/* Card Header */}
      <div
        className="p-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${DIFFICULTY_COLORS[drill.difficulty]}`}
              >
                {drill.difficulty}
              </span>
              <span className="text-xs text-white/40 flex items-center gap-1">
                <Target className="w-3 h-3" />
                {drill.coneCount} cones
              </span>
              <span className="text-xs text-white/40 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {drill.duration}
              </span>
            </div>
            <h4 className="text-sm font-bold text-white leading-tight">{drill.name}</h4>
          </div>
          <button className="text-white/40 hover:text-white/80 transition-colors flex-shrink-0 mt-1">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Movement type badges */}
        <div className="flex flex-wrap gap-1 mt-2">
          {drill.movementTypes.map(mt => (
            <span key={mt} className={`text-xs px-1.5 py-0.5 rounded ${MOVEMENT_COLORS[mt] || "bg-white/10 text-white/60"}`}>
              {mt}
            </span>
          ))}
        </div>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-3 border-t border-white/10 pt-3">
              {/* Image */}
              {drill.imageUrl && (
                <div className="rounded-lg overflow-hidden h-32 bg-black/30">
                  <img
                    src={drill.imageUrl}
                    alt={drill.name}
                    className="w-full h-full object-cover opacity-80"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                </div>
              )}

              {/* Setup */}
              <div>
                <div className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Target className="w-3 h-3" /> Setup
                </div>
                <p className="text-xs text-white/70 leading-relaxed">{drill.setup}</p>
              </div>

              {/* Execution */}
              <div>
                <div className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Execution
                </div>
                <ol className="space-y-1">
                  {drill.execution.map((step, i) => (
                    <li key={i} className="text-xs text-white/70 flex gap-2">
                      <span className="text-white/30 flex-shrink-0 font-mono">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Coaching Cues */}
              <div>
                <div className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> Coaching Cues
                </div>
                <ul className="space-y-1">
                  {drill.coachingCues.map((cue, i) => (
                    <li key={i} className="text-xs text-white/70 flex gap-2">
                      <span className="text-lime-400 flex-shrink-0">→</span>
                      <span>{cue}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Training Focus */}
              <div>
                <div className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-1">Focus Areas</div>
                <div className="flex flex-wrap gap-1">
                  {drill.trainingFocus.map(f => (
                    <span key={f} className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/60">{f}</span>
                  ))}
                </div>
              </div>

              {/* Reps */}
              <div className="flex items-center gap-4 pt-1 border-t border-white/10">
                <div className="flex items-center gap-1 text-xs text-white/50">
                  <RotateCcw className="w-3 h-3" />
                  <span>{drill.reps}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-white/50">
                  <Clock className="w-3 h-3" />
                  <span>{drill.duration}</span>
                </div>
              </div>

              {/* Variations */}
              {drill.variations.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-1">Variations</div>
                  <div className="flex flex-wrap gap-1">
                    {drill.variations.map(v => (
                      <span key={v} className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">{v}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Select button */}
              {onSelect && (
                <button
                  onClick={() => onSelect(drill)}
                  className="w-full mt-2 py-1.5 rounded-lg text-xs font-bold text-black transition-all"
                  style={{ backgroundColor: positionColor }}
                >
                  Load on Field Canvas
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface PositionTabProps {
  position: FootballPosition;
  isActive: boolean;
  onClick: () => void;
}

function PositionTab({ position, isActive, onClick }: PositionTabProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all text-center min-w-[52px] ${
        isActive
          ? "text-white"
          : "text-white/40 hover:text-white/70"
      }`}
      style={isActive ? { backgroundColor: position.color + "33", borderBottom: `2px solid ${position.color}` } : {}}
    >
      <span className="text-base leading-none">{position.emoji}</span>
      <span className="text-[10px] font-bold leading-none">{position.abbreviation}</span>
    </button>
  );
}

interface PositionDrillsToolboxProps {
  onDrillSelect?: (drill: PositionDrill, position: FootballPosition) => void;
}

export default function PositionDrillsToolbox({ onDrillSelect }: PositionDrillsToolboxProps) {
  const [activePositionId, setActivePositionId] = useState("qb");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");

  const activePosition = FOOTBALL_POSITIONS.find(p => p.id === activePositionId)!;

  const filteredDrills = activePosition.drills.filter(drill => {
    const matchesDifficulty = difficultyFilter === "All" || drill.difficulty === difficultyFilter;
    const matchesSearch = searchQuery === "" ||
      drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.trainingFocus.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesDifficulty && matchesSearch;
  });

  return (
    <div className="flex flex-col h-full bg-[#0d1117] text-white">
      {/* Header */}
      <div className="p-3 border-b border-white/10">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">🏈</span>
            <div>
              <h3 className="text-sm font-bold text-white">Football Drills</h3>
              <p className="text-xs text-white/40">{TOTAL_FOOTBALL_DRILLS} drills · 9 positions</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-white/40">
            <Star className="w-3 h-3 text-amber-400" />
            <span>NFL Combine Ready</span>
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search drills..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full mt-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30"
        />
      </div>

      {/* Position Tabs */}
      <div className="flex gap-0.5 p-2 border-b border-white/10 overflow-x-auto scrollbar-none">
        {FOOTBALL_POSITIONS.map(position => (
          <PositionTab
            key={position.id}
            position={position}
            isActive={activePositionId === position.id}
            onClick={() => setActivePositionId(position.id)}
          />
        ))}
      </div>

      {/* Position Header */}
      <div className="px-3 py-2 border-b border-white/10" style={{ borderLeftColor: activePosition.color, borderLeftWidth: 4 }}>
        <div className="flex items-center gap-2">
          <span className="text-xl">{activePosition.emoji}</span>
          <div>
            <h4 className="text-sm font-bold text-white">{activePosition.name}</h4>
            <p className="text-xs text-white/50">{activePosition.drills.length} drills</p>
          </div>
        </div>
        <p className="text-xs text-white/60 mt-1 leading-relaxed">{activePosition.description}</p>
        {/* Key attributes */}
        <div className="flex flex-wrap gap-1 mt-2">
          {activePosition.keyAttributes.map(attr => (
            <span
              key={attr}
              className="text-xs px-2 py-0.5 rounded-full border"
              style={{ color: activePosition.color, borderColor: activePosition.color + "40", backgroundColor: activePosition.color + "15" }}
            >
              {attr}
            </span>
          ))}
        </div>
      </div>

      {/* Difficulty Filter */}
      <div className="px-3 py-2 border-b border-white/10">
        <div className="flex items-center gap-1">
          <Filter className="w-3 h-3 text-white/40" />
          <span className="text-xs text-white/40 mr-1">Filter:</span>
          {(["All", "Beginner", "Intermediate", "Advanced", "Elite"] as const).map(level => (
            <button
              key={level}
              onClick={() => setDifficultyFilter(level)}
              className={`text-xs px-2 py-0.5 rounded-full transition-all ${
                difficultyFilter === level
                  ? "bg-white/20 text-white"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Drill Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredDrills.length === 0 ? (
          <div className="text-center py-8 text-white/30 text-sm">
            No drills match your filters
          </div>
        ) : (
          filteredDrills.map(drill => (
            <DrillCard
              key={drill.id}
              drill={drill}
              positionColor={activePosition.color}
              onSelect={onDrillSelect ? (d) => onDrillSelect(d, activePosition) : undefined}
            />
          ))
        )}
      </div>
    </div>
  );
}
