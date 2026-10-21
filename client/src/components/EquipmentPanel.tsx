// ============================================================
// EquipmentPanel -- Training Equipment Selector & Details
// Design: Sports Command Center -- Dark Tactical Dashboard
// Shows: Equipment cards, coaching cues, load options,
//        drill-equipment combos
// ============================================================

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Zap, Target, Dumbbell } from "lucide-react";
import {
  EQUIPMENT_CATALOG,
  DRILL_EQUIPMENT_COMBOS,
  type Equipment,
  type EquipmentType,
  type ProgressionLevel,
} from "@/lib/equipmentData";
import type { Drill } from "@/lib/drillData";

interface EquipmentPanelProps {
  selectedEquipment: EquipmentType[];
  onEquipmentChange: (equipment: EquipmentType[]) => void;
  selectedDrill: Drill | null;
  progressionLevel: ProgressionLevel;
}

const LEVEL_COLORS: Record<ProgressionLevel, string> = {
  Beginner: "#22C55E",
  Intermediate: "#3B82F6",
  Advanced: "#F97316",
  Elite: "#AAFF00",
};

export default function EquipmentPanel({
  selectedEquipment,
  onEquipmentChange,
  selectedDrill,
  progressionLevel,
}: EquipmentPanelProps) {
  const [expandedEquip, setExpandedEquip] = useState<EquipmentType | null>(null);
  const [selectedLoad, setSelectedLoad] = useState<Record<EquipmentType, string>>({
    hurdles: "9-inch",
    ladder: "1-in, 1-out",
    bands: "Light (10-15 lbs)",
    sled: "10% BW (Speed)",
    prowler: "Empty (Speed)",
  });

  const toggleEquipment = (id: EquipmentType) => {
    if (selectedEquipment.includes(id)) {
      onEquipmentChange(selectedEquipment.filter((e) => e !== id));
    } else {
      onEquipmentChange([...selectedEquipment, id]);
    }
  };

  // Get combos for selected drill
  const drillCombos = selectedDrill
    ? DRILL_EQUIPMENT_COMBOS.find((c) => c.drillId === selectedDrill.id)?.combos ?? []
    : [];

  const levelCombos = drillCombos.filter((c) => c.level === progressionLevel);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div
        className="flex-shrink-0 px-3 py-2.5 border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <h2
          className="text-xs mb-1"
          style={{
            fontFamily: "Barlow Condensed, sans-serif",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.5)",
          }}
        >
          Training Equipment
        </h2>
        <p className="text-[10px] text-muted-foreground">
          Select equipment to overlay on the drill canvas
        </p>

        {/* Active equipment badges */}
        {selectedEquipment.length > 0 && (
          <div className="flex gap-1 flex-wrap mt-2">
            {selectedEquipment.map((id) => {
              const eq = EQUIPMENT_CATALOG.find((e) => e.id === id)!;
              return (
                <span
                  key={id}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px]"
                  style={{
                    background: `${eq.color}20`,
                    border: `1px solid ${eq.color}50`,
                    color: eq.color,
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                  }}
                >
                  {eq.icon} {eq.shortName}
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* -- Drill Combos for current level -- */}
        {levelCombos.length > 0 && (
          <div className="px-3 py-2 border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Zap size={11} style={{ color: LEVEL_COLORS[progressionLevel] }} />
              <span
                className="text-[10px]"
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: LEVEL_COLORS[progressionLevel],
                }}
              >
                {progressionLevel} Combos
              </span>
            </div>
            <div className="space-y-1">
              {levelCombos.map((combo, i) => (
                <button
                  key={i}
                  onClick={() => onEquipmentChange(combo.equipment)}
                  className="w-full text-left px-2.5 py-2 rounded-sm transition-all hover:bg-white/5"
                  style={{
                    border: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(255,255,255,0.02)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs"
                      style={{
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        color: "rgba(255,255,255,0.8)",
                      }}
                    >
                      {combo.description}
                    </span>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-sm"
                      style={{
                        background: `${LEVEL_COLORS[progressionLevel]}15`,
                        color: LEVEL_COLORS[progressionLevel],
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                      }}
                    >
                      {combo.benefit}
                    </span>
                  </div>
                  <div className="flex gap-1 mt-1">
                    {combo.equipment.length === 0 ? (
                      <span className="text-[10px] text-muted-foreground">Bodyweight only</span>
                    ) : (
                      combo.equipment.map((eId) => {
                        const eq = EQUIPMENT_CATALOG.find((e) => e.id === eId)!;
                        return (
                          <span key={eId} className="text-[10px]" style={{ color: eq.color }}>
                            {eq.icon} {eq.shortName}
                          </span>
                        );
                      })
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* -- Equipment Cards -- */}
        <div className="px-2 py-2 space-y-1.5">
          {EQUIPMENT_CATALOG.map((eq) => {
            const isSelected = selectedEquipment.includes(eq.id);
            const isExpanded = expandedEquip === eq.id;

            return (
              <div
                key={eq.id}
                className="rounded-sm overflow-hidden transition-all"
                style={{
                  border: `1px solid ${isSelected ? `${eq.color}50` : "rgba(255,255,255,0.07)"}`,
                  background: isSelected ? `${eq.color}08` : "rgba(255,255,255,0.02)",
                }}
              >
                {/* Card header */}
                <div className="flex items-center gap-2 px-2.5 py-2">
                  {/* Toggle checkbox */}
                  <button
                    onClick={() => toggleEquipment(eq.id)}
                    className="flex-shrink-0 w-4 h-4 rounded-sm flex items-center justify-center transition-all"
                    style={{
                      background: isSelected ? eq.color : "transparent",
                      border: `1.5px solid ${isSelected ? eq.color : "rgba(255,255,255,0.2)"}`,
                    }}
                  >
                    {isSelected && (
                      <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                        <path d="M1 4L3 6L7 2" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    )}
                  </button>

                  {/* Icon + name */}
                  <span style={{ fontSize: "16px" }}>{eq.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-xs leading-none"
                      style={{
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        color: isSelected ? eq.color : "rgba(255,255,255,0.75)",
                      }}
                    >
                      {eq.name}
                    </div>
                  </div>

                  {/* Expand toggle */}
                  <button
                    onClick={() => setExpandedEquip(isExpanded ? null : eq.id)}
                    className="p-0.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                </div>

                {/* Expanded details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <div
                        className="px-2.5 pb-2.5 pt-0 border-t"
                        style={{ borderColor: `${eq.color}20` }}
                      >
                        {/* Description */}
                        <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                          {eq.description}
                        </p>

                        {/* Load options */}
                        <div className="mt-2">
                          <div className="flex items-center gap-1 mb-1.5">
                            <Dumbbell size={9} style={{ color: eq.color }} />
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
                              Load / Setting
                            </span>
                          </div>
                          <div className="flex gap-1 flex-wrap">
                            {eq.loadOptions.map((opt) => (
                              <button
                                key={opt}
                                onClick={() =>
                                  setSelectedLoad((prev) => ({ ...prev, [eq.id]: opt }))
                                }
                                className="px-1.5 py-0.5 rounded-sm text-[9px] transition-all"
                                style={{
                                  background:
                                    selectedLoad[eq.id] === opt
                                      ? `${eq.color}20`
                                      : "rgba(255,255,255,0.04)",
                                  border: `1px solid ${
                                    selectedLoad[eq.id] === opt
                                      ? `${eq.color}50`
                                      : "rgba(255,255,255,0.08)"
                                  }`,
                                  color:
                                    selectedLoad[eq.id] === opt
                                      ? eq.color
                                      : "rgba(255,255,255,0.4)",
                                  fontFamily: "Barlow Condensed, sans-serif",
                                  fontWeight: 700,
                                }}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Coaching cues */}
                        <div className="mt-2">
                          <div className="flex items-center gap-1 mb-1.5">
                            <Target size={9} style={{ color: eq.color }} />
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
                              Coaching Cues
                            </span>
                          </div>
                          <ul className="space-y-0.5">
                            {eq.coachingCues.map((cue, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <span style={{ color: eq.color, fontSize: "8px", marginTop: "3px" }}>▸</span>
                                <span className="text-[10px] text-muted-foreground leading-relaxed">
                                  {cue}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
