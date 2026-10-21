// ============================================================
// CustomDrillBuilder — Interactive drag-and-drop cone placement
// Design: Sports Command Center — Dark Tactical Dashboard
// ============================================================

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, RotateCcw, Info } from "lucide-react";
import type { ConePosition } from "@/lib/drillData";

interface CustomDrillBuilderProps {
  onConesChange: (cones: ConePosition[]) => void;
  cones: ConePosition[];
}

const CANVAS_W = 800;
const CANVAS_H = 520;

function pct(val: number, total: number) {
  return (val / 100) * total;
}

function toPct(val: number, total: number) {
  return (val / total) * 100;
}

const CONE_COLORS = ["#F97316", "#AAFF00", "#38BDF8", "#A78BFA", "#F472B6", "#FBBF24", "#34D399", "#EF4444"];

export default function CustomDrillBuilder({ onConesChange, cones }: CustomDrillBuilderProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<"place" | "move" | "delete">("place");
  const counterRef = useRef(0);

  const getSVGCoords = useCallback((e: React.MouseEvent | React.PointerEvent) => {
    if (!svgRef.current) return { x: 50, y: 50 };
    const rect = svgRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(5, Math.min(95, rawX)),
      y: Math.max(5, Math.min(95, rawY)),
    };
  }, []);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (mode !== "place") return;
      const { x, y } = getSVGCoords(e);
      counterRef.current += 1;
      const id = `C${counterRef.current}-${Date.now()}`;
      const label = `C${counterRef.current}`;
      const newCone: ConePosition = { id, x, y, label };
      onConesChange([...cones, newCone]);
    },
    [mode, cones, getSVGCoords, onConesChange]
  );

  const handleConePointerDown = useCallback(
    (e: React.PointerEvent<SVGGElement>, id: string) => {
      e.stopPropagation();
      if (mode === "delete") {
        onConesChange(cones.filter((c) => c.id !== id));
        return;
      }
      if (mode === "move") {
        setDraggingId(id);
        setSelectedId(id);
      } else {
        setSelectedId(id);
      }
    },
    [mode, cones, onConesChange]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!draggingId) return;
      const { x, y } = getSVGCoords(e);
      onConesChange(
        cones.map((c) => (c.id === draggingId ? { ...c, x, y } : c))
      );
    },
    [draggingId, cones, getSVGCoords, onConesChange]
  );

  const handlePointerUp = useCallback(() => {
    setDraggingId(null);
  }, []);

  const handleClear = () => {
    onConesChange([]);
    setSelectedId(null);
    counterRef.current = 0;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div
        className="flex-shrink-0 flex items-center gap-2 px-3 py-2 border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <span
          className="text-xs mr-1"
          style={{
            fontFamily: "Barlow Condensed, sans-serif",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.4)",
          }}
        >
          Mode:
        </span>
        {(["place", "move", "delete"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className="px-2.5 py-1 rounded-sm text-xs transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background:
                mode === m
                  ? m === "delete"
                    ? "rgba(239,68,68,0.15)"
                    : "rgba(170,255,0,0.12)"
                  : "transparent",
              border: `1px solid ${
                mode === m
                  ? m === "delete"
                    ? "rgba(239,68,68,0.4)"
                    : "rgba(170,255,0,0.35)"
                  : "rgba(255,255,255,0.1)"
              }`,
              color:
                mode === m
                  ? m === "delete"
                    ? "#EF4444"
                    : "#AAFF00"
                  : "rgba(255,255,255,0.4)",
            }}
          >
            {m === "place" && <Plus size={10} className="inline mr-1" />}
            {m === "delete" && <Trash2 size={10} className="inline mr-1" />}
            {m}
          </button>
        ))}

        <button
          onClick={handleClear}
          className="ml-auto p-1.5 rounded-sm text-xs transition-all hover:bg-white/5"
          style={{
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.4)",
          }}
          title="Clear all cones"
        >
          <RotateCcw size={12} />
        </button>

        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs"
          style={{
            background: "rgba(170,255,0,0.06)",
            border: "1px solid rgba(170,255,0,0.15)",
            color: "rgba(170,255,0,0.7)",
          }}
        >
          <span
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
            }}
          >
            {cones.length}
          </span>
          <span>cones</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
          className="w-full h-full"
          style={{
            cursor:
              mode === "place"
                ? "crosshair"
                : mode === "delete"
                ? "not-allowed"
                : draggingId
                ? "grabbing"
                : "grab",
            touchAction: "none",
          }}
          onClick={handleCanvasClick}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <defs>
            <filter id="custom-glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid */}
          <pattern id="custom-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(170,255,0,0.06)"
              strokeWidth="0.5"
            />
          </pattern>
          <rect width={CANVAS_W} height={CANVAS_H} fill="url(#custom-grid)" />

          {/* Boundary */}
          <rect
            x="20"
            y="20"
            width={CANVAS_W - 40}
            height={CANVAS_H - 40}
            fill="none"
            stroke="rgba(170,255,0,0.12)"
            strokeWidth="1"
            strokeDasharray="8 4"
          />

          {/* Path lines between cones */}
          {cones.map((cone, i) => {
            if (i === 0) return null;
            const prev = cones[i - 1];
            return (
              <line
                key={`line-${i}`}
                x1={pct(prev.x, CANVAS_W)}
                y1={pct(prev.y, CANVAS_H)}
                x2={pct(cone.x, CANVAS_W)}
                y2={pct(cone.y, CANVAS_H)}
                stroke="rgba(170,255,0,0.3)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
            );
          })}

          {/* Cones */}
          {cones.map((cone, i) => {
            const cx = pct(cone.x, CANVAS_W);
            const cy = pct(cone.y, CANVAS_H);
            const color = CONE_COLORS[i % CONE_COLORS.length];
            const isSelected = selectedId === cone.id;

            return (
              <g
                key={cone.id}
                onPointerDown={(e) => handleConePointerDown(e, cone.id)}
                style={{ cursor: mode === "move" ? "grab" : mode === "delete" ? "not-allowed" : "pointer" }}
              >
                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="18"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    opacity="0.6"
                  />
                )}
                {/* Glow */}
                <circle
                  cx={cx}
                  cy={cy}
                  r="14"
                  fill={`${color}18`}
                  filter="url(#custom-glow)"
                />
                {/* Cone triangle */}
                <polygon
                  points={`${cx},${cy - 11} ${cx - 8},${cy + 6} ${cx + 8},${cy + 6}`}
                  fill={color}
                  opacity="0.9"
                />
                {/* Cone base */}
                <ellipse cx={cx} cy={cy + 6} rx="9" ry="3" fill={color} opacity="0.7" />
                {/* Number */}
                <text
                  x={cx}
                  y={cy + 22}
                  fill={color}
                  fontSize="10"
                  fontFamily="Barlow Condensed, sans-serif"
                  fontWeight="700"
                  textAnchor="middle"
                  letterSpacing="0.05em"
                >
                  {cone.label}
                </text>
              </g>
            );
          })}

          {/* Empty state hint */}
          {cones.length === 0 && (
            <text
              x={CANVAS_W / 2}
              y={CANVAS_H / 2}
              fill="rgba(170,255,0,0.3)"
              fontSize="16"
              fontFamily="Barlow Condensed, sans-serif"
              fontWeight="700"
              textAnchor="middle"
              letterSpacing="0.1em"
            >
              TAP TO PLACE CONES
            </text>
          )}
        </svg>
      </div>

      {/* Hint bar */}
      <div
        className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 border-t text-xs text-muted-foreground"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <Info size={11} />
        {mode === "place" && "Tap anywhere on the field to place a cone"}
        {mode === "move" && "Drag cones to reposition them"}
        {mode === "delete" && "Tap a cone to remove it"}
      </div>
    </div>
  );
}
