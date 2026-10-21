// ============================================================
// DrillStats — Right panel showing drill details and coaching points
// ============================================================

import { motion, AnimatePresence } from "framer-motion";
import type { Drill, MovementType } from "@/lib/drillData";
import { SPORT_COLORS, MOVEMENT_COLORS } from "@/lib/drillData";
import { Target, Zap, Clock, ArrowRight, ChevronRight } from "lucide-react";

interface DrillStatsProps {
  drill: Drill | null;
}

export default function DrillStats({ drill }: DrillStatsProps) {
  if (!drill) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
          style={{ background: "rgba(170,255,0,0.08)", border: "1px solid rgba(170,255,0,0.2)" }}>
          <Target size={28} style={{ color: "rgba(170,255,0,0.5)" }} />
        </div>
        <p className="text-sm text-muted-foreground">
          Select a drill from the library to view details and coaching points
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={drill.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col gap-4 p-4 h-full overflow-y-auto"
      >
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: drill.color, boxShadow: `0 0 8px ${drill.color}` }}
            />
            <span className="text-xs text-muted-foreground uppercase tracking-widest">
              {drill.category}
            </span>
          </div>
          <h2
            className="text-xl leading-tight mb-1"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 800,
              color: "#AAFF00",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              textShadow: "0 0 12px rgba(170,255,0,0.4)",
            }}
          >
            {drill.name}
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">{drill.description}</p>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 gap-2">
          <MetricCard icon={<ArrowRight size={14} />} label="Distance" value={drill.metrics.totalDistance} color={drill.color} />
          <MetricCard icon={<Zap size={14} />} label="Direction Changes" value={`${drill.metrics.directionChanges}`} color={drill.color} />
          <MetricCard icon={<Target size={14} />} label="Cones" value={`${drill.metrics.coneCount} cones`} color={drill.color} />
          <MetricCard icon={<Clock size={14} />} label="Est. Time" value={drill.metrics.estimatedTime} color={drill.color} />
        </div>

        {/* Field dimensions */}
        <div
          className="px-3 py-2 rounded-sm text-xs"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <span className="text-muted-foreground">Field: </span>
          <span className="text-foreground font-mono">{drill.fieldDimensions}</span>
        </div>

        {/* Movement types */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Movement Types
          </h3>
          <div className="flex flex-wrap gap-1.5">
          {Array.from(new Set(drill.path.map((s) => s.movement))).map((mov) => {
            const movKey = mov as MovementType;
            return (
              <span
                key={mov}
                className="sport-tag"
                style={{
                  backgroundColor: `${MOVEMENT_COLORS[movKey]}18`,
                  color: MOVEMENT_COLORS[movKey],
                  border: `1px solid ${MOVEMENT_COLORS[movKey]}35`,
                }}
              >
                {mov}
              </span>
            );
          })}
          </div>
        </div>

        {/* Sports */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Sports
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {drill.sports.map((sport) => (
              <span
                key={sport}
                className="sport-tag"
                style={{
                  backgroundColor: `${SPORT_COLORS[sport]}15`,
                  color: SPORT_COLORS[sport],
                  border: `1px solid ${SPORT_COLORS[sport]}30`,
                }}
              >
                {sport}
              </span>
            ))}
          </div>
        </div>

        {/* Coaching points */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Coaching Points
          </h3>
          <ul className="space-y-2">
            {drill.coachingPoints.map((point, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-start gap-2 text-xs leading-relaxed"
              >
                <ChevronRight
                  size={12}
                  className="flex-shrink-0 mt-0.5"
                  style={{ color: drill.color }}
                />
                <span className="text-foreground/80">{point}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Path sequence */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Path Sequence
          </h3>
          <div className="space-y-1">
            {drill.path.map((seg, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span
                  className="w-4 h-4 rounded-sm flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                  style={{ background: `${MOVEMENT_COLORS[seg.movement]}25`, color: MOVEMENT_COLORS[seg.movement] }}
                >
                  {i + 1}
                </span>
                <span className="font-mono text-foreground/60">{seg.from}</span>
                <ArrowRight size={10} className="text-muted-foreground flex-shrink-0" />
                <span className="font-mono text-foreground/60">{seg.to}</span>
                <span
                  className="ml-auto text-[10px] uppercase tracking-wide"
                  style={{ color: MOVEMENT_COLORS[seg.movement] }}
                >
                  {seg.movement}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function MetricCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div
      className="p-2.5 rounded-sm"
      style={{ background: `${color}0D`, border: `1px solid ${color}25` }}
    >
      <div className="flex items-center gap-1.5 mb-1" style={{ color: `${color}99` }}>
        {icon}
        <span className="text-[10px] uppercase tracking-widest">{label}</span>
      </div>
      <div
        className="text-sm font-bold"
        style={{ fontFamily: "Barlow Condensed, sans-serif", color, letterSpacing: "0.02em" }}
      >
        {value}
      </div>
    </div>
  );
}
