// ============================================================
// ProgressionSystem -- Training Progression Planner
// Design: Sports Command Center -- Dark Tactical Dashboard
// Shows: Level selector, weekly schedule, drill queue,
//        session tracker, volume/rest guidelines
// ============================================================

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar, ChevronRight, Clock, Dumbbell, Flame,
  RotateCcw, Target, TrendingUp, Zap, Play, CheckCircle2
} from "lucide-react";
import {
  PROGRESSION_PLANS,
  EQUIPMENT_CATALOG,
  type ProgressionLevel,
  type ProgressionPlan,
} from "@/lib/equipmentData";
import { DRILLS } from "@/lib/drillData";
import type { Drill } from "@/lib/drillData";

interface ProgressionSystemProps {
  progressionLevel: ProgressionLevel;
  onLevelChange: (level: ProgressionLevel) => void;
  onSelectDrill: (drill: Drill) => void;
  onEquipmentChange: (equipment: import("@/lib/equipmentData").EquipmentType[]) => void;
}

const LEVELS: ProgressionLevel[] = ["Beginner", "Intermediate", "Advanced", "Elite"];

const LEVEL_COLORS: Record<ProgressionLevel, string> = {
  Beginner: "#22C55E",
  Intermediate: "#3B82F6",
  Advanced: "#F97316",
  Elite: "#AAFF00",
};

const LEVEL_ICONS: Record<ProgressionLevel, string> = {
  Beginner: "🟢",
  Intermediate: "🔵",
  Advanced: "🟠",
  Elite: "⚡",
};

export default function ProgressionSystem({
  progressionLevel,
  onLevelChange,
  onSelectDrill,
  onEquipmentChange,
}: ProgressionSystemProps) {
  const [activeDay, setActiveDay] = useState<string | null>(null);
  const [completedDays, setCompletedDays] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"overview" | "schedule" | "drills">("overview");

  const plan = PROGRESSION_PLANS.find((p) => p.level === progressionLevel)!;
  const levelColor = LEVEL_COLORS[progressionLevel];

  const toggleDayComplete = (day: string) => {
    setCompletedDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  };

  const handleStartDay = (dayName: string) => {
    const dayPlan = plan.weeklySchedule.find((d) => d.day === dayName);
    if (!dayPlan) return;
    setActiveDay(dayName);
    // Load first drill
    const firstDrill = DRILLS.find((d) => d.id === dayPlan.drillIds[0]);
    if (firstDrill) onSelectDrill(firstDrill);
    onEquipmentChange(dayPlan.equipment);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* -- Level Selector -- */}
      <div
        className="flex-shrink-0 px-3 py-2.5 border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <h2
          className="text-xs mb-2"
          style={{
            fontFamily: "Barlow Condensed, sans-serif",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.5)",
          }}
        >
          Progression Level
        </h2>
        <div className="grid grid-cols-2 gap-1">
          {LEVELS.map((level) => {
            const isActive = level === progressionLevel;
            const color = LEVEL_COLORS[level];
            return (
              <button
                key={level}
                onClick={() => onLevelChange(level)}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-sm transition-all text-left"
                style={{
                  background: isActive ? `${color}15` : "rgba(255,255,255,0.03)",
                  border: `1px solid ${isActive ? `${color}50` : "rgba(255,255,255,0.07)"}`,
                  boxShadow: isActive ? `0 0 10px ${color}20` : "none",
                }}
              >
                <span style={{ fontSize: "12px" }}>{LEVEL_ICONS[level]}</span>
                <span
                  className="text-xs"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    color: isActive ? color : "rgba(255,255,255,0.45)",
                  }}
                >
                  {level}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* -- Sub-tabs -- */}
      <div
        className="flex-shrink-0 flex border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        {(["overview", "schedule", "drills"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="flex-1 py-1.5 text-[10px] transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              borderBottom: `2px solid ${activeTab === tab ? levelColor : "transparent"}`,
              color: activeTab === tab ? levelColor : "rgba(255,255,255,0.35)",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">

          {/* -- OVERVIEW TAB -- */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="px-3 py-3 space-y-3"
            >
              {/* Level description */}
              <div
                className="p-2.5 rounded-sm"
                style={{
                  background: `${levelColor}08`,
                  border: `1px solid ${levelColor}25`,
                }}
              >
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  {plan.description}
                </p>
              </div>

              {/* Volume stats */}
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { icon: <Calendar size={11} />, label: "Volume", value: plan.weeklyVolume },
                  { icon: <Clock size={11} />, label: "Rest/Rep", value: plan.restBetweenReps },
                  { icon: <RotateCcw size={11} />, label: "Rest/Drill", value: plan.restBetweenDrills },
                  { icon: <Flame size={11} />, label: "Sets x Reps", value: `${plan.setsPerDrill} x ${plan.repsPerSet}` },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-2 rounded-sm"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div className="flex items-center gap-1 mb-0.5" style={{ color: levelColor }}>
                      {stat.icon}
                      <span
                        className="text-[9px]"
                        style={{
                          fontFamily: "Barlow Condensed, sans-serif",
                          fontWeight: 700,
                          letterSpacing: "0.07em",
                          textTransform: "uppercase",
                          color: "rgba(255,255,255,0.4)",
                        }}
                      >
                        {stat.label}
                      </span>
                    </div>
                    <div
                      className="text-xs"
                      style={{
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        color: levelColor,
                      }}
                    >
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommended equipment */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Dumbbell size={10} style={{ color: levelColor }} />
                  <span
                    className="text-[9px]"
                    style={{
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "rgba(255,255,255,0.4)",
                    }}
                  >
                    Recommended Equipment
                  </span>
                </div>
                <div className="space-y-1">
                  {plan.equipmentRecommendations.length === 0 ? (
                    <p className="text-[10px] text-muted-foreground">Bodyweight only</p>
                  ) : (
                    plan.equipmentRecommendations.map((eId) => {
                      const eq = EQUIPMENT_CATALOG.find((e) => e.id === eId)!;
                      return (
                        <div
                          key={eId}
                          className="flex items-center gap-2 px-2 py-1.5 rounded-sm"
                          style={{
                            background: `${eq.color}08`,
                            border: `1px solid ${eq.color}25`,
                          }}
                        >
                          <span style={{ fontSize: "14px" }}>{eq.icon}</span>
                          <div>
                            <div
                              className="text-xs"
                              style={{
                                fontFamily: "Barlow Condensed, sans-serif",
                                fontWeight: 700,
                                color: eq.color,
                              }}
                            >
                              {eq.name}
                            </div>
                            <div className="text-[9px] text-muted-foreground">
                              {eq.benefits[0]}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Progress tracker */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp size={10} style={{ color: levelColor }} />
                    <span
                      className="text-[9px]"
                      style={{
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: "rgba(255,255,255,0.4)",
                      }}
                    >
                      Weekly Progress
                    </span>
                  </div>
                  <span className="text-[10px]" style={{ color: levelColor }}>
                    {completedDays.size}/{plan.weeklySchedule.length} days
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: levelColor, boxShadow: `0 0 8px ${levelColor}60` }}
                    animate={{
                      width: `${(completedDays.size / Math.max(plan.weeklySchedule.length, 1)) * 100}%`,
                    }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
                <div className="flex gap-1 mt-1.5">
                  {plan.weeklySchedule.map((day) => (
                    <button
                      key={day.day}
                      onClick={() => toggleDayComplete(day.day)}
                      className="flex-1 h-5 rounded-sm transition-all"
                      style={{
                        background: completedDays.has(day.day) ? `${levelColor}30` : "rgba(255,255,255,0.04)",
                        border: `1px solid ${completedDays.has(day.day) ? levelColor : "rgba(255,255,255,0.08)"}`,
                      }}
                      title={day.day}
                    >
                      {completedDays.has(day.day) && (
                        <span style={{ fontSize: "9px", color: levelColor }}>✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* -- SCHEDULE TAB -- */}
          {activeTab === "schedule" && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="px-2 py-2 space-y-1.5"
            >
              {plan.weeklySchedule.map((day) => {
                const isActive = activeDay === day.day;
                const isDone = completedDays.has(day.day);

                return (
                  <div
                    key={day.day}
                    className="rounded-sm overflow-hidden"
                    style={{
                      border: `1px solid ${
                        isActive
                          ? `${levelColor}50`
                          : isDone
                          ? "rgba(170,255,0,0.2)"
                          : "rgba(255,255,255,0.07)"
                      }`,
                      background: isActive
                        ? `${levelColor}08`
                        : isDone
                        ? "rgba(170,255,0,0.04)"
                        : "rgba(255,255,255,0.02)",
                    }}
                  >
                    {/* Day header */}
                    <div className="flex items-center gap-2 px-2.5 py-2">
                      <button
                        onClick={() => toggleDayComplete(day.day)}
                        className="flex-shrink-0"
                      >
                        {isDone ? (
                          <CheckCircle2 size={14} style={{ color: "#AAFF00" }} />
                        ) : (
                          <div
                            className="w-3.5 h-3.5 rounded-full"
                            style={{ border: "1.5px solid rgba(255,255,255,0.2)" }}
                          />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-xs"
                            style={{
                              fontFamily: "Barlow Condensed, sans-serif",
                              fontWeight: 800,
                              color: isActive ? levelColor : "rgba(255,255,255,0.8)",
                            }}
                          >
                            {day.day}
                          </span>
                          <span
                            className="text-[9px] px-1.5 py-0.5 rounded-sm"
                            style={{
                              background: "rgba(255,255,255,0.06)",
                              color: "rgba(255,255,255,0.4)",
                              fontFamily: "Barlow Condensed, sans-serif",
                              fontWeight: 700,
                            }}
                          >
                            {day.focus}
                          </span>
                        </div>

                        {/* Equipment for this day */}
                        {day.equipment.length > 0 && (
                          <div className="flex gap-1 mt-0.5">
                            {day.equipment.map((eId) => {
                              const eq = EQUIPMENT_CATALOG.find((e) => e.id === eId)!;
                              return (
                                <span key={eId} className="text-[9px]" style={{ color: eq.color }}>
                                  {eq.icon}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Start button */}
                      <button
                        onClick={() => handleStartDay(day.day)}
                        className="flex items-center gap-1 px-2 py-1 rounded-sm text-[10px] transition-all"
                        style={{
                          background: isActive ? `${levelColor}20` : "rgba(255,255,255,0.04)",
                          border: `1px solid ${isActive ? `${levelColor}50` : "rgba(255,255,255,0.1)"}`,
                          color: isActive ? levelColor : "rgba(255,255,255,0.4)",
                          fontFamily: "Barlow Condensed, sans-serif",
                          fontWeight: 700,
                        }}
                      >
                        <Play size={9} />
                        {isActive ? "Active" : "Start"}
                      </button>
                    </div>

                    {/* Drills for this day */}
                    <div
                      className="px-2.5 pb-2 border-t"
                      style={{ borderColor: "rgba(255,255,255,0.04)" }}
                    >
                      <div className="flex gap-1 flex-wrap mt-1.5">
                        {day.drillIds.map((drillId) => {
                          const drill = DRILLS.find((d) => d.id === drillId);
                          if (!drill) return null;
                          return (
                            <button
                              key={drillId}
                              onClick={() => onSelectDrill(drill)}
                              className="flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[9px] transition-all hover:opacity-100"
                              style={{
                                background: `${drill.color}15`,
                                border: `1px solid ${drill.color}35`,
                                color: drill.color,
                                fontFamily: "Barlow Condensed, sans-serif",
                                fontWeight: 700,
                                opacity: 0.85,
                              }}
                            >
                              <ChevronRight size={8} />
                              {drill.shortName}
                            </button>
                          );
                        })}
                      </div>

                      {/* Notes */}
                      <p className="text-[9px] text-muted-foreground mt-1.5 leading-relaxed">
                        📝 {day.notes}
                      </p>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* -- DRILLS TAB -- */}
          {activeTab === "drills" && (
            <motion.div
              key="drills"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="px-2 py-2 space-y-1"
            >
              <p
                className="px-1 pb-1 text-[10px] text-muted-foreground"
              >
                {plan.drillIds.length} drills for {progressionLevel} level
              </p>
              {plan.drillIds.map((drillId, idx) => {
                const drill = DRILLS.find((d) => d.id === drillId);
                if (!drill) return null;
                return (
                  <button
                    key={drillId}
                    onClick={() => onSelectDrill(drill)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-sm text-left transition-all hover:bg-white/5"
                    style={{
                      border: "1px solid rgba(255,255,255,0.07)",
                      background: "rgba(255,255,255,0.02)",
                    }}
                  >
                    <span
                      className="flex-shrink-0 w-5 h-5 rounded-sm flex items-center justify-center text-[10px]"
                      style={{
                        background: `${drill.color}20`,
                        border: `1px solid ${drill.color}40`,
                        color: drill.color,
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 800,
                      }}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-xs truncate"
                        style={{
                          fontFamily: "Barlow Condensed, sans-serif",
                          fontWeight: 700,
                          color: "rgba(255,255,255,0.8)",
                        }}
                      >
                        {drill.name}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] text-muted-foreground">{drill.category}</span>
                        <span className="text-[9px]" style={{ color: drill.color }}>
                          {drill.metrics.totalDistance}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Target size={10} style={{ color: drill.color }} />
                      <span className="text-[9px]" style={{ color: drill.color }}>
                        {drill.metrics.directionChanges} cuts
                      </span>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
