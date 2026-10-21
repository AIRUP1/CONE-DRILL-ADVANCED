// ============================================================
// MovementLegend — Color key for movement types
// ============================================================

import { MOVEMENT_COLORS } from "@/lib/drillData";
import type { MovementType } from "@/lib/drillData";

const MOVEMENT_STYLES: Record<MovementType, { dash: string; label: string }> = {
  Sprint: { dash: "none", label: "Sprint" },
  Backpedal: { dash: "8 4", label: "Backpedal" },
  Shuffle: { dash: "4 4", label: "Shuffle" },
  Crossover: { dash: "2 3", label: "Crossover" },
  Carioca: { dash: "6 2 2 2", label: "Carioca" },
  "Drop Step": { dash: "10 3", label: "Drop Step" },
};

export default function MovementLegend() {
  return (
    <div
      className="flex flex-wrap gap-x-4 gap-y-1.5 px-3 py-2 border-t"
      style={{ borderColor: "rgba(255,255,255,0.06)" }}
    >
      {(Object.entries(MOVEMENT_STYLES) as [MovementType, { dash: string; label: string }][]).map(
        ([type, style]) => (
          <div key={type} className="flex items-center gap-1.5">
            <svg width="24" height="10" viewBox="0 0 24 10">
              <line
                x1="0"
                y1="5"
                x2="24"
                y2="5"
                stroke={MOVEMENT_COLORS[type]}
                strokeWidth="2"
                strokeDasharray={style.dash}
              />
            </svg>
            <span
              className="text-[10px] uppercase tracking-wide"
              style={{ color: MOVEMENT_COLORS[type], fontFamily: "Barlow Condensed, sans-serif", fontWeight: 600 }}
            >
              {style.label}
            </span>
          </div>
        )
      )}
    </div>
  );
}
