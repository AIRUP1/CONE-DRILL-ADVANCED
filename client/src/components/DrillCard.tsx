// ============================================================
// DrillCard — Visual drill listing card for the sidebar library
// Design: Landscape tactical card with mini cone diagram,
//   sport-color accent border, difficulty badge, metrics row
// ============================================================

import { motion } from "framer-motion";
import type { Drill } from "@/lib/drillData";
import { SPORT_COLORS } from "@/lib/drillData";

interface DrillCardProps {
  drill: Drill;
  isActive: boolean;
  onClick: () => void;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: "#22C55E",
  Intermediate: "#F59E0B",
  Advanced: "#EF4444",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  Beginner: "BEG",
  Intermediate: "INT",
  Advanced: "ADV",
};

// Sport emoji map
const SPORT_ICONS: Record<string, string> = {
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

// Mini cone diagram — renders cones as dots on a small SVG canvas
function MiniConeDiagram({ drill, isActive }: { drill: Drill; isActive: boolean }) {
  const W = 56;
  const H = 40;
  const color = isActive ? drill.color : "rgba(170,255,0,0.6)";
  const lineColor = isActive ? drill.color + "60" : "rgba(170,255,0,0.2)";

  // Build path points from cone positions
  const pathConeIds = drill.path.map((seg) => seg.to);
  const startCone = drill.cones.find((c) => c.id === drill.startCone);
  const orderedConeIds = startCone
    ? [drill.startCone, ...pathConeIds]
    : pathConeIds;

  const points = orderedConeIds
    .map((id) => drill.cones.find((c) => c.id === id))
    .filter(Boolean)
    .map((c) => ({
      x: (c!.x / 100) * W,
      y: (c!.y / 100) * H,
    }));

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className="flex-shrink-0"
      style={{ overflow: "visible" }}
    >
      {/* Path line */}
      {points.length > 1 && (
        <polyline
          points={polylinePoints}
          fill="none"
          stroke={lineColor}
          strokeWidth={1.2}
          strokeDasharray="2 1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {/* Cones */}
      {drill.cones.map((cone) => {
        const cx = (cone.x / 100) * W;
        const cy = (cone.y / 100) * H;
        const isStart = cone.id === drill.startCone;
        return (
          <g key={`${drill.id}-${cone.id}`}>
            {isStart && (
              <circle cx={cx} cy={cy} r={4} fill="none" stroke={color} strokeWidth={0.8} opacity={0.4} />
            )}
            <circle
              cx={cx}
              cy={cy}
              r={isStart ? 2.5 : 2}
              fill={color}
              opacity={isStart ? 1 : 0.75}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function DrillCard({ drill, isActive, onClick }: DrillCardProps) {
  const primarySport = drill.sports[0] ?? "All Sports";
  const sportColor = SPORT_COLORS[primarySport] ?? "#aaff00";
  const diffColor = DIFFICULTY_COLORS[drill.difficulty] ?? "#AAFF00";

  return (
    <motion.button
      onClick={onClick}
      className="w-full text-left transition-all group"
      whileTap={{ scale: 0.98 }}
      style={{
        background: isActive
          ? `linear-gradient(135deg, ${drill.color}10 0%, ${drill.color}06 100%)`
          : "rgba(255,255,255,0.02)",
        border: `1px solid ${isActive ? drill.color + "50" : "rgba(255,255,255,0.07)"}`,
        borderLeft: `3px solid ${isActive ? drill.color : sportColor + "40"}`,
        borderRadius: "6px",
        padding: "10px 10px 8px 10px",
        marginBottom: "4px",
      }}
    >
      {/* Top row: name + mini diagram */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          {/* Short name */}
          <div
            className="text-sm font-black leading-tight truncate"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: isActive ? drill.color : "rgba(255,255,255,0.92)",
              textShadow: isActive ? `0 0 12px ${drill.color}60` : "none",
            }}
          >
            {drill.shortName}
          </div>
          {/* Category */}
          <div
            className="text-[10px] mt-0.5 truncate"
            style={{ color: "rgba(255,255,255,0.38)", letterSpacing: "0.03em" }}
          >
            {drill.category}
          </div>
        </div>

        {/* Mini cone diagram */}
        <div
          className="flex-shrink-0 rounded"
          style={{
            background: isActive ? `${drill.color}08` : "rgba(255,255,255,0.03)",
            border: `1px solid ${isActive ? drill.color + "25" : "rgba(255,255,255,0.06)"}`,
            padding: "3px",
          }}
        >
          <MiniConeDiagram drill={drill} isActive={isActive} />
        </div>
      </div>

      {/* Bottom row: sport pill + difficulty + metrics */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Primary sport */}
        <span
          className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold"
          style={{
            background: sportColor + "18",
            color: sportColor,
            border: `1px solid ${sportColor}35`,
            fontFamily: "Barlow Condensed, sans-serif",
            letterSpacing: "0.04em",
          }}
        >
          <span style={{ fontSize: "9px" }}>{SPORT_ICONS[primarySport] ?? "🏟️"}</span>
          {primarySport === "All Sports" ? "Multi" : primarySport}
        </span>

        {/* Difficulty */}
        <span
          className="px-1.5 py-0.5 rounded text-[9px] font-bold"
          style={{
            background: diffColor + "18",
            color: diffColor,
            border: `1px solid ${diffColor}35`,
            fontFamily: "Barlow Condensed, sans-serif",
            letterSpacing: "0.05em",
          }}
        >
          {DIFFICULTY_LABELS[drill.difficulty]}
        </span>

        {/* Spacer */}
        <span className="flex-1" />

        {/* Cone count */}
        <span
          className="text-[9px] font-bold"
          style={{ color: isActive ? drill.color : "rgba(255,255,255,0.35)", fontFamily: "Barlow Condensed, sans-serif" }}
        >
          🔺{drill.metrics.coneCount}
        </span>

        {/* Direction changes */}
        <span
          className="text-[9px]"
          style={{ color: "rgba(255,255,255,0.28)", fontFamily: "Barlow Condensed, sans-serif" }}
        >
          {drill.metrics.directionChanges} cuts
        </span>

        {/* Time */}
        <span
          className="text-[9px]"
          style={{ color: "rgba(255,255,255,0.22)", fontFamily: "Barlow Condensed, sans-serif" }}
        >
          {drill.metrics.estimatedTime}
        </span>
      </div>
    </motion.button>
  );
}
