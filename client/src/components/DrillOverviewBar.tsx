// ============================================================
// DrillOverviewBar — Stats bar showing drill library overview
// ============================================================

import { DRILLS, SPORT_COLORS, ALL_SPORTS } from "@/lib/drillData";
import type { Sport } from "@/lib/drillData";

export default function DrillOverviewBar() {
  const sportCounts = ALL_SPORTS.slice(1).map((sport) => ({
    sport,
    count: DRILLS.filter((d) => d.sports.includes(sport as Sport)).length,
  }));

  const difficultyCounts = {
    Beginner: DRILLS.filter((d) => d.difficulty === "Beginner").length,
    Intermediate: DRILLS.filter((d) => d.difficulty === "Intermediate").length,
    Advanced: DRILLS.filter((d) => d.difficulty === "Advanced").length,
  };

  return (
    <div
      className="flex items-center gap-4 px-4 py-2 border-b overflow-x-auto"
      style={{
        borderColor: "rgba(170,255,0,0.08)",
        background: "rgba(10,13,18,0.9)",
        scrollbarWidth: "none",
      }}
    >
      {/* Total */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span
          className="text-base font-bold"
          style={{
            fontFamily: "Barlow Condensed, sans-serif",
            color: "#AAFF00",
            textShadow: "0 0 8px rgba(170,255,0,0.5)",
          }}
        >
          {DRILLS.length}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
          Total Drills
        </span>
      </div>

      <div className="w-px h-5 flex-shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />

      {/* Difficulty */}
      {Object.entries(difficultyCounts).map(([diff, count]) => (
        <div key={diff} className="flex items-center gap-1 flex-shrink-0">
          <span
            className="text-xs font-bold"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              color:
                diff === "Beginner"
                  ? "#22C55E"
                  : diff === "Intermediate"
                  ? "#F59E0B"
                  : "#EF4444",
            }}
          >
            {count}
          </span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{diff}</span>
        </div>
      ))}

      <div className="w-px h-5 flex-shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />

      {/* Sport dots */}
      <div className="flex items-center gap-2">
        {sportCounts.map(({ sport, count }) => (
          <div key={sport} className="flex items-center gap-1 flex-shrink-0" title={`${sport}: ${count} drills`}>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: SPORT_COLORS[sport as Sport] }}
            />
            <span className="text-[10px] text-muted-foreground hidden lg:inline">{sport.split(" ")[0]}</span>
            <span
              className="text-[10px] font-bold"
              style={{ color: SPORT_COLORS[sport as Sport], fontFamily: "Barlow Condensed, sans-serif" }}
            >
              {count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
