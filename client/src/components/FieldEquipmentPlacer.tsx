// ============================================================
// FieldEquipmentPlacer -- Interactive Equipment Placement on Field
// Design: Sports Command Center -- Dark Tactical Dashboard
// Features:
//   * Click toolbar item to select equipment type
//   * Click on field canvas to place equipment
//   * Drag placed items to reposition
//   * Rotate with R key or rotate button
//   * Delete with X button or Delete key
//   * SVG-drawn: Agility Ladder, Hurdles (set of 3/5), Sled, Prowler, Resistance Band
// ============================================================

import { useState, useRef, useCallback, useEffect } from "react";
import { X, RotateCw, Trash2 } from "lucide-react";

export type FieldEquipmentType = "ladder" | "hurdle" | "track-hurdle" | "sled" | "prowler" | "band" | "cone-row";

export interface PlacedEquipment {
  id: string;
  type: FieldEquipmentType;
  x: number; // 0-100 percent of canvas
  y: number;
  rotation: number; // degrees
}

interface FieldEquipmentPlacerProps {
  items: PlacedEquipment[];
  onChange: (items: PlacedEquipment[]) => void;
  activeType: FieldEquipmentType | null;
  canvasW: number;
  canvasH: number;
  enabled: boolean;
}

const EQUIP_META: Record<FieldEquipmentType, { label: string; color: string; icon: string }> = {
  ladder:         { label: "Agility Ladder",  color: "#AAFF00", icon: "🪜" },
  hurdle:         { label: "Speed Hurdles",   color: "#FF6B00", icon: "🏃" },
  "track-hurdle": { label: "Track Hurdles",   color: "#EF4444", icon: "🏅" },
  sled:           { label: "Sprint Sled",     color: "#60A5FA", icon: "🛷" },
  prowler:        { label: "Prowler",         color: "#A78BFA", icon: "💪" },
  band:           { label: "Resist. Band",    color: "#FB923C", icon: "🔗" },
  "cone-row":     { label: "Cone Row",        color: "#F97316", icon: "🔺" },
};

let idCounter = 1;
function genId() { return `eq-${Date.now()}-${idCounter++}`; }

// -- SVG Equipment Renderers ----------------------------------

function AgilityLadder({ color }: { color: string }) {
  const rungs = 8;
  const w = 36;
  const h = rungs * 14;
  return (
    <g transform={`translate(${-w / 2}, ${-h / 2})`}>
      {/* Side rails */}
      <line x1="0" y1="0" x2="0" y2={h} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1={w} y1="0" x2={w} y2={h} stroke={color} strokeWidth="3" strokeLinecap="round" />
      {/* Rungs */}
      {Array.from({ length: rungs + 1 }).map((_, i) => (
        <line key={i} x1="0" y1={i * 14} x2={w} y2={i * 14}
          stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      ))}
      {/* Box fills */}
      {Array.from({ length: rungs }).map((_, i) => (
        <rect key={i} x="1" y={i * 14 + 1} width={w - 2} height={12}
          fill={`${color}10`} />
      ))}
      {/* Label */}
      <text x={w / 2} y={h + 14} fill={color} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" letterSpacing="0.06em">LADDER</text>
    </g>
  );
}

function HurdleSet({ color }: { color: string }) {
  const count = 4;
  const spacing = 28;
  const totalH = (count - 1) * spacing;
  return (
    <g transform={`translate(0, ${-totalH / 2})`}>
      {Array.from({ length: count }).map((_, i) => {
        const y = i * spacing;
        return (
          <g key={i} transform={`translate(0, ${y})`}>
            {/* Crossbar */}
            <line x1="-22" y1="0" x2="22" y2="0"
              stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            {/* Left leg */}
            <line x1="-18" y1="0" x2="-18" y2="14"
              stroke={color} strokeWidth="2.5" strokeLinecap="round" />
            {/* Right leg */}
            <line x1="18" y1="0" x2="18" y2="14"
              stroke={color} strokeWidth="2.5" strokeLinecap="round" />
            {/* Base feet */}
            <line x1="-22" y1="14" x2="-14" y2="14"
              stroke={color} strokeWidth="2" strokeLinecap="round" />
            <line x1="14" y1="14" x2="22" y2="14"
              stroke={color} strokeWidth="2" strokeLinecap="round" />
            {/* Height indicator */}
            <circle cx="-22" cy="0" r="2.5" fill={color} opacity="0.7" />
            <circle cx="22" cy="0" r="2.5" fill={color} opacity="0.7" />
          </g>
        );
      })}
      <text x="0" y={totalH + 28} fill={color} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" letterSpacing="0.06em">HURDLES</text>
    </g>
  );
}

function SprintSled({ color }: { color: string }) {
  return (
    <g>
      {/* Sled platform */}
      <rect x="-28" y="-16" width="56" height="32" rx="4"
        fill={`${color}18`} stroke={color} strokeWidth="2" />
      {/* Runners */}
      <rect x="-26" y="16" width="52" height="5" rx="2.5"
        fill={color} opacity="0.55" />
      {/* Weight stack */}
      <rect x="-14" y="-12" width="28" height="20" rx="2"
        fill={`${color}25`} stroke={color} strokeWidth="1.5" />
      <line x1="-14" y1="-6" x2="14" y2="-6" stroke={color} strokeWidth="1" opacity="0.5" />
      <line x1="-14" y1="0" x2="14" y2="0" stroke={color} strokeWidth="1" opacity="0.5" />
      <line x1="-14" y1="6" x2="14" y2="6" stroke={color} strokeWidth="1" opacity="0.5" />
      {/* Push handles */}
      <line x1="-18" y1="-16" x2="-18" y2="-38" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1="18" y1="-16" x2="18" y2="-38" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1="-18" y1="-38" x2="18" y2="-38" stroke={color} strokeWidth="3" strokeLinecap="round" />
      {/* Harness rope */}
      <path d="M -28 0 Q -55 0 -65 -20" fill="none" stroke={color}
        strokeWidth="2" strokeDasharray="4 3" opacity="0.6" strokeLinecap="round" />
      {/* Label */}
      <text x="0" y="34" fill={color} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" letterSpacing="0.06em">SLED</text>
    </g>
  );
}

function ProwlerFrame({ color }: { color: string }) {
  return (
    <g>
      {/* Base frame */}
      <rect x="-24" y="-10" width="48" height="26" rx="3"
        fill={`${color}18`} stroke={color} strokeWidth="2" />
      {/* Skids */}
      <rect x="-22" y="16" width="44" height="4" rx="2"
        fill={color} opacity="0.5" />
      {/* High handles */}
      <line x1="-16" y1="-10" x2="-16" y2="-42" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1="16" y1="-10" x2="16" y2="-42" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1="-16" y1="-42" x2="16" y2="-42" stroke={color} strokeWidth="3" strokeLinecap="round" />
      {/* Low handles */}
      <line x1="-16" y1="-10" x2="-16" y2="-24" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <line x1="16" y1="-10" x2="16" y2="-24" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <line x1="-16" y1="-24" x2="16" y2="-24" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      {/* Weight post */}
      <circle cx="0" cy="6" r="8" fill={`${color}28`} stroke={color} strokeWidth="1.5" />
      <circle cx="0" cy="6" r="4" fill={color} opacity="0.5" />
      {/* Label */}
      <text x="0" y="34" fill={color} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" letterSpacing="0.06em">PROWLER</text>
    </g>
  );
}

function ResistanceBand({ color }: { color: string }) {
  return (
    <g>
      {/* Anchor post */}
      <circle r="12" fill={`${color}18`} stroke={color} strokeWidth="2" />
      <circle r="5" fill={color} opacity="0.7" />
      {/* Band loops radiating */}
      {[0, 60, 120, 180, 240, 300].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <line key={angle}
            x1={Math.cos(rad) * 12} y1={Math.sin(rad) * 12}
            x2={Math.cos(rad) * 36} y2={Math.sin(rad) * 36}
            stroke={color} strokeWidth="2.5"
            strokeDasharray="4 3" strokeLinecap="round" opacity="0.7" />
        );
      })}
      {/* Outer ring */}
      <circle r="36" fill="none" stroke={color} strokeWidth="1" strokeDasharray="3 5" opacity="0.3" />
      {/* Label */}
      <text x="0" y="52" fill={color} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" letterSpacing="0.06em">BAND</text>
    </g>
  );
}

function ConeRow({ color }: { color: string }) {
  const count = 5;
  const spacing = 22;
  const totalW = (count - 1) * spacing;
  return (
    <g transform={`translate(${-totalW / 2}, 0)`}>
      {Array.from({ length: count }).map((_, i) => {
        const x = i * spacing;
        return (
          <g key={i} transform={`translate(${x}, 0)`}>
            <polygon points="0,-14 -10,6 10,6" fill={color} opacity="0.85" />
            <ellipse cx="0" cy="6" rx="10" ry="3" fill={`${color}40`} />
          </g>
        );
      })}
      <text x={totalW / 2} y="22" fill={color} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" letterSpacing="0.06em">CONE ROW</text>
    </g>
  );
}

function TrackHurdle({ color }: { color: string }) {
  // Full-size 42" track hurdle — wider crossbar, taller uprights, weighted base
  return (
    <g>
      {/* Weighted base feet */}
      <rect x="-28" y="18" width="14" height="5" rx="2" fill={color} opacity="0.85" />
      <rect x="14" y="18" width="14" height="5" rx="2" fill={color} opacity="0.85" />
      {/* Uprights */}
      <line x1="-21" y1="18" x2="-21" y2="-18" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      <line x1="21" y1="18" x2="21" y2="-18" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      {/* Height adjustment notches */}
      <circle cx="-21" cy="-6" r="2.5" fill={color} opacity="0.6" />
      <circle cx="21" cy="-6" r="2.5" fill={color} opacity="0.6" />
      <circle cx="-21" cy="2" r="2.5" fill={color} opacity="0.4" />
      <circle cx="21" cy="2" r="2.5" fill={color} opacity="0.4" />
      {/* Main crossbar */}
      <line x1="-26" y1="-18" x2="26" y2="-18" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
      {/* Crossbar shadow/depth */}
      <line x1="-26" y1="-15" x2="26" y2="-15" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      {/* Label */}
      <text x="0" y="34" fill={color} fontSize="8"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" letterSpacing="0.06em">TRACK HURDLE</text>
    </g>
  );
}

function EquipmentSVG({ type, color }: { type: FieldEquipmentType; color: string }) {
  switch (type) {
    case "ladder":        return <AgilityLadder color={color} />;
    case "hurdle":        return <HurdleSet color={color} />;
    case "track-hurdle":  return <TrackHurdle color={color} />;
    case "sled":          return <SprintSled color={color} />;
    case "prowler":       return <ProwlerFrame color={color} />;
    case "band":          return <ResistanceBand color={color} />;
    case "cone-row":      return <ConeRow color={color} />;
  }
}

// -- Main Component -------------------------------------------

export default function FieldEquipmentPlacer({
  items,
  onChange,
  activeType,
  canvasW,
  canvasH,
  enabled,
}: FieldEquipmentPlacerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Click on canvas to place equipment
  const handleCanvasClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!activeType || !enabled) return;
    if ((e.target as SVGElement).closest("[data-equipment]")) return;
    const rect = svgRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const newItem: PlacedEquipment = {
      id: genId(),
      type: activeType,
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y)),
      rotation: 0,
    };
    onChange([...items, newItem]);
    setSelectedId(newItem.id);
  }, [activeType, enabled, items, onChange]);

  // Start drag
  const handlePointerDown = useCallback((e: React.PointerEvent<SVGGElement>, id: string) => {
    if (!enabled) return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture?.(e.pointerId);
    setSelectedId(id);
    const item = items.find((i) => i.id === id)!;
    setDragging({
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
    });
  }, [enabled, items]);

  // Drag move
  const handlePointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragging.startX) / rect.width) * 100;
    const dy = ((e.clientY - dragging.startY) / rect.height) * 100;
    onChange(items.map((item) =>
      item.id === dragging.id
        ? { ...item, x: Math.max(3, Math.min(97, dragging.origX + dx)), y: Math.max(3, Math.min(97, dragging.origY + dy)) }
        : item
    ));
  }, [dragging, items, onChange]);

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  // Keyboard: Delete selected, R to rotate
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selectedId) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        onChange(items.filter((i) => i.id !== selectedId));
        setSelectedId(null);
      }
      if (e.key === "r" || e.key === "R") {
        onChange(items.map((i) => i.id === selectedId ? { ...i, rotation: (i.rotation + 45) % 360 } : i));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, items, onChange]);

  const rotateItem = (id: string) => {
    onChange(items.map((i) => i.id === id ? { ...i, rotation: (i.rotation + 45) % 360 } : i));
  };

  const deleteItem = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox={`0 0 ${canvasW} ${canvasH}`}
      style={{
        position: "absolute",
        inset: 0,
        cursor: activeType && enabled ? "crosshair" : "default",
        pointerEvents: enabled ? "all" : "none",
        touchAction: "none",
      }}
      onClick={handleCanvasClick}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {items.map((item) => {
        const meta = EQUIP_META[item.type];
        const cx = (item.x / 100) * canvasW;
        const cy = (item.y / 100) * canvasH;
        const isSelected = selectedId === item.id;

        return (
          <g
            key={item.id}
            data-equipment="true"
            transform={`translate(${cx}, ${cy}) rotate(${item.rotation})`}
            style={{ cursor: "grab" }}
            onPointerDown={(e) => handlePointerDown(e, item.id)}
            onClick={(e) => { e.stopPropagation(); setSelectedId(item.id); }}
          >
            {/* Selection highlight */}
            {isSelected && (
              <circle r="55" fill="none"
                stroke={meta.color} strokeWidth="1.5"
                strokeDasharray="6 4" opacity="0.6" />
            )}

            {/* Equipment SVG */}
            <EquipmentSVG type={item.type} color={meta.color} />

            {/* Controls when selected */}
            {isSelected && (
              <g transform="rotate(0)">
                {/* Rotate button */}
                <g
                  transform="translate(48, -48)"
                  style={{ cursor: "pointer" }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => { e.stopPropagation(); rotateItem(item.id); }}
                >
                  <circle r="12" fill="rgba(170,255,0,0.15)" stroke="rgba(170,255,0,0.6)" strokeWidth="1.5" />
                  <text x="0" y="4" fill="#AAFF00" fontSize="11" textAnchor="middle">↻</text>
                </g>
                {/* Delete button */}
                <g
                  transform="translate(48, -24)"
                  style={{ cursor: "pointer" }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
                >
                  <circle r="12" fill="rgba(220,38,38,0.15)" stroke="rgba(220,38,38,0.6)" strokeWidth="1.5" />
                  <text x="0" y="4" fill="#DC2626" fontSize="13" textAnchor="middle">x</text>
                </g>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// -- Equipment Toolbar ----------------------------------------

interface EquipmentToolbarProps {
  activeType: FieldEquipmentType | null;
  onSelect: (type: FieldEquipmentType | null) => void;
  placedCount: number;
  onClearAll: () => void;
  enabled: boolean;
  onToggle: () => void;
}

export function EquipmentToolbar({
  activeType,
  onSelect,
  placedCount,
  onClearAll,
  enabled,
  onToggle,
}: EquipmentToolbarProps) {
  const types = Object.entries(EQUIP_META) as [FieldEquipmentType, typeof EQUIP_META.ladder][];

  return (
    <div
      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 border-b overflow-x-auto"
      style={{
        borderColor: "rgba(255,255,255,0.06)",
        background: "rgba(10,13,18,0.97)",
        scrollbarWidth: "none",
      }}
    >
      {/* Mode toggle */}
      <button
        onClick={onToggle}
        className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[10px] transition-all"
        style={{
          background: enabled ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.04)",
          border: `1px solid ${enabled ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.1)"}`,
          color: enabled ? "#AAFF00" : "rgba(255,255,255,0.4)",
          fontFamily: "Barlow Condensed, sans-serif",
          fontWeight: 700,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        <span style={{ fontSize: "11px" }}>🏋️</span>
        {enabled ? "PLACING" : "EQUIP"}
      </button>

      {/* Divider */}
      <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.1)", flexShrink: 0 }} />

      {/* Equipment type buttons */}
      {enabled && types.map(([type, meta]) => {
        const isActive = activeType === type;
        return (
          <button
            key={type}
            onClick={() => onSelect(isActive ? null : type)}
            className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[10px] transition-all"
            style={{
              background: isActive ? `${meta.color}18` : "rgba(255,255,255,0.03)",
              border: `1px solid ${isActive ? `${meta.color}55` : "rgba(255,255,255,0.08)"}`,
              color: isActive ? meta.color : "rgba(255,255,255,0.45)",
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.05em",
              boxShadow: isActive ? `0 0 10px ${meta.color}25` : "none",
            }}
          >
            <span style={{ fontSize: "11px" }}>{meta.icon}</span>
            {meta.label}
          </button>
        );
      })}

      {/* Placed count + clear */}
      {enabled && placedCount > 0 && (
        <>
          <div style={{ flex: 1 }} />
          <span
            className="flex-shrink-0 text-[10px] px-2 py-0.5 rounded-sm"
            style={{
              background: "rgba(170,255,0,0.08)",
              border: "1px solid rgba(170,255,0,0.2)",
              color: "rgba(170,255,0,0.7)",
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
            }}
          >
            {placedCount} placed
          </span>
          <button
            onClick={onClearAll}
            className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] transition-all hover:bg-red-500/10"
            style={{
              border: "1px solid rgba(220,38,38,0.3)",
              color: "rgba(220,38,38,0.7)",
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
            }}
          >
            <Trash2 size={10} />
            Clear
          </button>
        </>
      )}

      {/* Hint when active type selected */}
      {enabled && activeType && (
        <span
          className="flex-shrink-0 text-[9px] ml-1 hidden sm:block"
          style={{ color: "rgba(255,255,255,0.3)", fontFamily: "Barlow Condensed, sans-serif" }}
        >
          Tap field to place . Drag to move . Use on-field controls to rotate or remove
        </span>
      )}
    </div>
  );
}
