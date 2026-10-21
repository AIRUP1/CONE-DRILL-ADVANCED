// ============================================================
// DrillCanvas -- Fully upgraded simulation engine
// Features:
//   * Per-segment duration proportional to distance
//   * Direction-aware athlete body (rotates toward movement)
//   * Smooth cubic bezier curves for multi-turn drills
//   * Full persistent trail with fade
//   * Cone flash/highlight on touch
//   * Segment progress indicator
//   * Movement-type dash patterns on paths
//   * Completion overlay with stats
//   * Equipment overlays: hurdles, ladder, bands, sled, prowler
// ============================================================

import { useEffect, useRef, useState, useCallback } from "react";
import type { Drill, ConePosition, MovementType } from "@/lib/drillData";
import { MOVEMENT_COLORS } from "@/lib/drillData";
import type { EquipmentType } from "@/lib/equipmentData";
import FieldLandscape, { type LandscapeType } from "@/components/FieldLandscape";
import { EQUIPMENT_OVERLAYS } from "@/lib/equipmentData";
import type { LightingConfig } from "@/components/LightingControl";
import Drill3DScene from "@/components/Drill3DScene";
import type { RunnerAvatarId } from "@/lib/runnerAvatars";
import type { RunnerIdentity } from "@/lib/runnerMotion";

interface DrillCanvasProps {
  drill: Drill | null;
  isPlaying: boolean;
  speed: number;
  onAnimationComplete?: () => void;
  showPath: boolean;
  showLabels: boolean;
  customCones?: ConePosition[];
  autoPlayMode?: boolean;
  activeEquipment?: EquipmentType[];
  landscape?: LandscapeType;
  lighting?: LightingConfig;
  viewMode?: "tactical" | "three-d";
  avatarId?: RunnerAvatarId;
  runnerIdentity?: RunnerIdentity;
}

interface AthleteState {
  x: number;
  y: number;
  angle: number;
  segmentIndex: number;
  progress: number;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

const CANVAS_W = 800;
const CANVAS_H = 520;
const BASE_SPEED_PX_PER_SEC = 180;

// Basketball video backgrounds (CDN URLs)
const BASKETBALL_VIDEOS = [
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp/basketball-bg-1_3d6c356d.mp4",
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp/basketball-bg-2_40a1e57f.mp4",
];

function pct(val: number, total: number) {
  return (val / 100) * total;
}

function dist(ax: number, ay: number, bx: number, by: number) {
  return Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2);
}

function angleDeg(ax: number, ay: number, bx: number, by: number) {
  return (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
}

const DASH_PATTERNS: Record<MovementType, string> = {
  Sprint: "none",
  Backpedal: "10 5",
  Shuffle: "5 5",
  Crossover: "3 4",
  Carioca: "8 3 2 3",
  "Drop Step": "12 4",
};

const STROKE_WIDTHS: Record<MovementType, number> = {
  Sprint: 3,
  Backpedal: 2.5,
  Shuffle: 2.5,
  Crossover: 2,
  Carioca: 2,
  "Drop Step": 2,
};

// Equipment colors
const EQUIP_COLORS: Record<EquipmentType, string> = {
  hurdles: "#F59E0B",
  ladder: "#3B82F6",
  bands: "#EF4444",
  sled: "#8B5CF6",
  prowler: "#10B981",
};

export default function DrillCanvas({
  drill,
  isPlaying,
  speed,
  onAnimationComplete,
  showPath,
  showLabels,
  customCones = [],
  autoPlayMode = false,
  activeEquipment = [],
  landscape = "turf",
  lighting,
  viewMode = "tactical",
  avatarId = "night-sentinel",
  runnerIdentity = { teamName: "AIR TRAINING", jerseyNumber: "01", primaryColor: "", secondaryColor: "", accentColor: "" },
}: DrillCanvasProps) {
  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const segmentTimesRef = useRef<number[]>([]);

  const [athlete, setAthlete] = useState<AthleteState>({
    x: 50, y: 50, angle: 0, segmentIndex: 0, progress: 0,
  });
  const [completedSegments, setCompletedSegments] = useState<number[]>([]);
  const [touchedCones, setTouchedCones] = useState<Set<string>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentSegProgress, setCurrentSegProgress] = useState(0);

  const cones = drill ? drill.cones : customCones;

  const getCone = useCallback(
    (id: string) => cones.find((c) => c.id === id),
    [cones]
  );

  const computeSegmentTimes = useCallback(
    (drill: Drill, speedMult: number): number[] => {
      const times: number[] = [];
      let cumulative = 0;
      times.push(0);
      for (const seg of drill.path) {
        const from = drill.cones.find((c) => c.id === seg.from);
        const to = drill.cones.find((c) => c.id === seg.to);
        if (!from || !to) {
          cumulative += 1000 / speedMult;
        } else {
          const px = dist(
            pct(from.x, CANVAS_W), pct(from.y, CANVAS_H),
            pct(to.x, CANVAS_W), pct(to.y, CANVAS_H)
          );
          const movSpeed =
            seg.movement === "Sprint" ? 1.0 :
            seg.movement === "Backpedal" ? 0.65 :
            seg.movement === "Shuffle" ? 0.7 :
            seg.movement === "Carioca" ? 0.8 :
            seg.movement === "Crossover" ? 0.85 : 0.75;
          const duration = (px / (BASE_SPEED_PX_PER_SEC * speedMult * movSpeed)) * 1000;
          cumulative += Math.max(duration, 300 / speedMult);
        }
        times.push(cumulative);
      }
      return times;
    },
    []
  );

  const reset = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    startTimeRef.current = null;
    segmentTimesRef.current = [];
    setCompletedSegments([]);
    setTouchedCones(new Set());
    setIsComplete(false);
    setTrail([]);
    setElapsedSec(0);
    setCurrentSegProgress(0);
    if (drill && drill.path.length > 0) {
      const startCone = getCone(drill.path[0].from);
      if (startCone) {
        setAthlete({ x: startCone.x, y: startCone.y, angle: 0, segmentIndex: 0, progress: 0 });
      }
    }
  }, [drill, getCone]);

  useEffect(() => {
    reset();
  }, [drill, reset]);

  useEffect(() => {
    if (!isPlaying || !drill || drill.path.length === 0) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    const segTimes = computeSegmentTimes(drill, speed);
    segmentTimesRef.current = segTimes;
    const totalDuration = segTimes[segTimes.length - 1];
    startTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      setElapsedSec(elapsed / 1000);

      if (elapsed >= totalDuration) {
        const lastSeg = drill.path[drill.path.length - 1];
        const lastCone = getCone(lastSeg.to);
        if (lastCone) {
          setAthlete((prev) => ({ ...prev, x: lastCone.x, y: lastCone.y, progress: 1 }));
        }
        setCompletedSegments(drill.path.map((_, i) => i));
        setTouchedCones(new Set(Array.from(drill.cones.map((c) => c.id))));
        setIsComplete(true);
        setCurrentSegProgress(1);
        onAnimationComplete?.();
        return;
      }

      let segIdx = 0;
      for (let i = 0; i < segTimes.length - 1; i++) {
        if (elapsed >= segTimes[i] && elapsed < segTimes[i + 1]) {
          segIdx = i;
          break;
        }
      }

      const segElapsed = elapsed - segTimes[segIdx];
      const segDuration = segTimes[segIdx + 1] - segTimes[segIdx];
      const rawProgress = Math.min(segElapsed / segDuration, 1);
      const eased = easeInOutCubic(rawProgress);

      const seg = drill.path[segIdx];
      const fromCone = getCone(seg.from);
      const toCone = getCone(seg.to);

      if (fromCone && toCone) {
        const x = fromCone.x + (toCone.x - fromCone.x) * eased;
        const y = fromCone.y + (toCone.y - fromCone.y) * eased;
        const angle = angleDeg(
          pct(fromCone.x, CANVAS_W), pct(fromCone.y, CANVAS_H),
          pct(toCone.x, CANVAS_W), pct(toCone.y, CANVAS_H)
        );

        setAthlete({ x, y, angle, segmentIndex: segIdx, progress: rawProgress });
        setCurrentSegProgress(rawProgress);

        setTrail((prev) => {
          const aged = prev.map((p) => ({ ...p, age: p.age + 1 })).filter((p) => p.age < 80);
          return [...aged, { x, y, age: 0 }];
        });

        setCompletedSegments(Array.from({ length: segIdx }, (_, i) => i));

        if (rawProgress > 0.9) {
          setTouchedCones((prev) => new Set(Array.from(prev).concat(seg.to)));
        }
        if (rawProgress < 0.1) {
          setTouchedCones((prev) => new Set(Array.from(prev).concat(seg.from)));
        }
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, drill, speed, getCone, computeSegmentTimes, onAnimationComplete]);

  function easeInOutCubic(t: number) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function buildSegmentPath(fromCone: ConePosition, toCone: ConePosition) {
    const x1 = pct(fromCone.x, CANVAS_W);
    const y1 = pct(fromCone.y, CANVAS_H);
    const x2 = pct(toCone.x, CANVAS_W);
    const y2 = pct(toCone.y, CANVAS_H);
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }

  function buildTrailPath() {
    if (trail.length < 2) return "";
    return trail
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pct(pt.x, CANVAS_W)} ${pct(pt.y, CANVAS_H)}`)
      .join(" ");
  }

  // Compute equipment overlays for this drill
  const equipmentOverlays = drill
    ? EQUIPMENT_OVERLAYS.filter(
        (ov) => ov.drillId === drill.id && activeEquipment.includes(ov.equipment)
      )
    : [];

  const athleteX = pct(athlete.x, CANVAS_W);
  const athleteY = pct(athlete.y, CANVAS_H);
  const totalDuration = segmentTimesRef.current.length > 0
    ? segmentTimesRef.current[segmentTimesRef.current.length - 1] / 1000
    : 0;

  // Build CSS filter string from lighting config
  const cssFilter = lighting
    ? `brightness(${lighting.brightness}%) contrast(${lighting.contrast}%)`
    : undefined;

  // Pick a stable video index for this session
  const videoIndex = useRef(Math.floor(Math.random() * BASKETBALL_VIDEOS.length));

  return (
    <div className="relative w-full h-full" style={{ filter: cssFilter, transition: "filter 0.5s ease" }}>
      {/* Basketball video background */}
      {landscape === "basketball" && (
        <video
          key={BASKETBALL_VIDEOS[videoIndex.current]}
          src={BASKETBALL_VIDEOS[videoIndex.current]}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full"
          style={{
            objectFit: "cover",
            objectPosition: "center",
            zIndex: 0,
            opacity: 0.72,
          }}
        />
      )}
      {viewMode === "three-d" ? (
        <Drill3DScene
          drill={drill}
          athlete={athlete}
          isPlaying={isPlaying}
          isComplete={isComplete}
          showPath={showPath}
          showLabels={showLabels}
          avatarId={avatarId}
          identity={runnerIdentity}
          landscape={landscape}
        />
      ) : <svg
        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
        className="w-full h-full"
        style={{ background: "transparent", position: "relative", zIndex: 1 }}
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(170,255,0,0.06)" strokeWidth="0.5" />
          </pattern>
          <filter id="glow-lime">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-lime-strong">
            <feGaussianBlur stdDeviation="5" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-orange">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-athlete">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-white">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-amber">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-blue">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-chucky-red" x="-40%" y="-40%" width="180%" height="180%">
            <feColorMatrix type="matrix"
              values="1 0 0 0 0.3  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="redTint" />
            <feGaussianBlur in="redTint" stdDeviation="7" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="field-center" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(170,255,0,0.03)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>

        {/* Field Landscape -- reduced opacity when basketball video is active */}
        <FieldLandscape
          landscape={landscape}
          opacity={landscape === "basketball" ? 0.28 : 0.9}
        />

        {/* Lighting ambient color overlay */}
        {lighting && lighting.ambientOpacity > 0 && (
          <rect
            x="0" y="0"
            width={CANVAS_W} height={CANVAS_H}
            fill={lighting.ambientColor}
            opacity={lighting.ambientOpacity}
            style={{ pointerEvents: "none", transition: "opacity 0.5s ease, fill 0.5s ease" }}
          />
        )}

        {/* -- EQUIPMENT OVERLAYS -- */}
        {equipmentOverlays.map((overlay) => {
          const color = EQUIP_COLORS[overlay.equipment];
          return overlay.positions.map((item, idx) => {
            const cx = pct(item.x, CANVAS_W);
            const cy = pct(item.y, CANVAS_H);
            const rot = item.rotation ?? 0;

            if (item.type === "hurdle") {
              return (
                <g key={`${overlay.equipment}-${idx}`} transform={`translate(${cx},${cy}) rotate(${rot})`}>
                  {/* Hurdle base */}
                  <rect x="-18" y="6" width="36" height="4" rx="2"
                    fill={color} opacity="0.85" filter="url(#glow-amber)" />
                  {/* Hurdle uprights */}
                  <rect x="-16" y="-8" width="4" height="14" rx="1" fill={color} opacity="0.7" />
                  <rect x="12" y="-8" width="4" height="14" rx="1" fill={color} opacity="0.7" />
                  {/* Hurdle crossbar */}
                  <rect x="-14" y="-10" width="28" height="4" rx="2"
                    fill={color} opacity="0.9" filter="url(#glow-amber)" />
                  {/* Label */}
                  <text x="0" y="-16" fill={color} fontSize="8"
                    fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
                    textAnchor="middle" opacity="0.8">H</text>
                </g>
              );
            }

            if (item.type === "ladder-rung") {
              return (
                <g key={`${overlay.equipment}-${idx}`} transform={`translate(${cx},${cy})`}>
                  {/* Ladder rung */}
                  <rect x="-12" y="-2" width="24" height="4" rx="1"
                    fill={color} opacity="0.6" />
                  {/* Side rails (only show on first and last) */}
                  {idx === 0 && (
                    <>
                      <rect x="-14" y="-2" width="3" height="60" rx="1"
                        fill={color} opacity="0.3" />
                      <rect x="11" y="-2" width="3" height="60" rx="1"
                        fill={color} opacity="0.3" />
                    </>
                  )}
                </g>
              );
            }

            if (item.type === "band-anchor") {
              return (
                <g key={`${overlay.equipment}-${idx}`} transform={`translate(${cx},${cy})`}>
                  {/* Anchor post */}
                  <circle r="10" fill={`${color}20`} stroke={color} strokeWidth="1.5"
                    filter="url(#glow-amber)" opacity="0.9" />
                  <circle r="4" fill={color} opacity="0.8" />
                  {/* Band lines radiating out */}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                    <line
                      key={i}
                      x1={Math.cos((angle * Math.PI) / 180) * 10}
                      y1={Math.sin((angle * Math.PI) / 180) * 10}
                      x2={Math.cos((angle * Math.PI) / 180) * 30}
                      y2={Math.sin((angle * Math.PI) / 180) * 30}
                      stroke={color}
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                      opacity="0.5"
                    />
                  ))}
                  <text x="0" y="22" fill={color} fontSize="8"
                    fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
                    textAnchor="middle" opacity="0.9">BAND</text>
                </g>
              );
            }

            if (item.type === "sled-start") {
              return (
                <g key={`${overlay.equipment}-${idx}`} transform={`translate(${cx},${cy})`}>
                  {/* Sled body */}
                  <rect x="-22" y="-12" width="44" height="24" rx="3"
                    fill={`${color}20`} stroke={color} strokeWidth="1.5" opacity="0.9" />
                  {/* Sled runners */}
                  <rect x="-20" y="12" width="40" height="4" rx="2" fill={color} opacity="0.6" />
                  {/* Weight plates */}
                  <circle cx="-8" cy="0" r="8" fill={`${color}30`} stroke={color} strokeWidth="1" opacity="0.8" />
                  <circle cx="8" cy="0" r="8" fill={`${color}30`} stroke={color} strokeWidth="1" opacity="0.8" />
                  {/* Push handles */}
                  <line x1="-14" y1="-12" x2="-14" y2="-28" stroke={color} strokeWidth="2.5"
                    strokeLinecap="round" opacity="0.8" />
                  <line x1="14" y1="-12" x2="14" y2="-28" stroke={color} strokeWidth="2.5"
                    strokeLinecap="round" opacity="0.8" />
                  <line x1="-14" y1="-28" x2="14" y2="-28" stroke={color} strokeWidth="2.5"
                    strokeLinecap="round" opacity="0.8" />
                  <text x="0" y="28" fill={color} fontSize="8"
                    fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
                    textAnchor="middle" opacity="0.9">SLED</text>
                </g>
              );
            }

            if (item.type === "prowler-start") {
              return (
                <g key={`${overlay.equipment}-${idx}`} transform={`translate(${cx},${cy})`}>
                  {/* Prowler frame */}
                  <rect x="-20" y="-8" width="40" height="20" rx="2"
                    fill={`${color}20`} stroke={color} strokeWidth="1.5" opacity="0.9" />
                  {/* Prowler skids */}
                  <rect x="-18" y="12" width="36" height="3" rx="1.5" fill={color} opacity="0.5" />
                  {/* High handles */}
                  <line x1="-12" y1="-8" x2="-12" y2="-32" stroke={color} strokeWidth="2.5"
                    strokeLinecap="round" opacity="0.9" />
                  <line x1="12" y1="-8" x2="12" y2="-32" stroke={color} strokeWidth="2.5"
                    strokeLinecap="round" opacity="0.9" />
                  <line x1="-12" y1="-32" x2="12" y2="-32" stroke={color} strokeWidth="2.5"
                    strokeLinecap="round" opacity="0.9" />
                  {/* Low handles */}
                  <line x1="-12" y1="-8" x2="-12" y2="-18" stroke={color} strokeWidth="2"
                    strokeLinecap="round" opacity="0.6" />
                  <line x1="12" y1="-8" x2="12" y2="-18" stroke={color} strokeWidth="2"
                    strokeLinecap="round" opacity="0.6" />
                  <line x1="-12" y1="-18" x2="12" y2="-18" stroke={color} strokeWidth="2"
                    strokeLinecap="round" opacity="0.6" />
                  {/* Weight post */}
                  <circle cx="0" cy="4" r="6" fill={`${color}30`} stroke={color} strokeWidth="1" opacity="0.8" />
                  <text x="0" y="28" fill={color} fontSize="8"
                    fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
                    textAnchor="middle" opacity="0.9">PROWLER</text>
                </g>
              );
            }

            return null;
          });
        })}

        {/* -- ALL PATH SEGMENTS -- */}
        {showPath && drill && drill.path.map((seg, i) => {
          const fromCone = getCone(seg.from);
          const toCone = getCone(seg.to);
          if (!fromCone || !toCone) return null;
          const color = MOVEMENT_COLORS[seg.movement] || "#AAFF00";
          const isCompleted = completedSegments.includes(i);
          const isCurrent = athlete.segmentIndex === i && isPlaying && !isComplete;
          const dashPattern = DASH_PATTERNS[seg.movement] || "none";
          const strokeW = STROKE_WIDTHS[seg.movement] || 2.5;

          return (
            <g key={`seg-${i}`}>
              <path
                d={buildSegmentPath(fromCone, toCone)}
                fill="none"
                stroke={color}
                strokeWidth={isCurrent ? strokeW + 1 : strokeW}
                strokeDasharray={dashPattern}
                opacity={isCompleted ? 0.85 : isCurrent ? 1 : 0.18}
                filter={isCompleted || isCurrent ? "url(#glow-lime)" : undefined}
                strokeLinecap="round"
              />

              {isCurrent && (() => {
                const x1 = pct(fromCone.x, CANVAS_W);
                const y1 = pct(fromCone.y, CANVAS_H);
                const x2 = pct(toCone.x, CANVAS_W);
                const y2 = pct(toCone.y, CANVAS_H);
                const mx = x1 + (x2 - x1) * currentSegProgress;
                const my = y1 + (y2 - y1) * currentSegProgress;
                return (
                  <path
                    d={`M ${x1} ${y1} L ${mx} ${my}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeW + 2}
                    strokeLinecap="round"
                    opacity="1"
                    filter="url(#glow-lime-strong)"
                  />
                );
              })()}

              {(isCompleted || (!isPlaying && showPath)) && (
                <DirectionArrow fromCone={fromCone} toCone={toCone} color={color}
                  opacity={isCompleted ? 0.9 : 0.35} />
              )}

              {showLabels && (() => {
                const mx = (pct(fromCone.x, CANVAS_W) + pct(toCone.x, CANVAS_W)) / 2;
                const my = (pct(fromCone.y, CANVAS_H) + pct(toCone.y, CANVAS_H)) / 2;
                const angle = angleDeg(
                  pct(fromCone.x, CANVAS_W), pct(fromCone.y, CANVAS_H),
                  pct(toCone.x, CANVAS_W), pct(toCone.y, CANVAS_H)
                );
                const offsetX = -Math.sin((angle * Math.PI) / 180) * 14;
                const offsetY = Math.cos((angle * Math.PI) / 180) * 14;
                return (
                  <g>
                    <circle cx={mx + offsetX} cy={my + offsetY} r="8"
                      fill={`${color}25`} stroke={`${color}50`} strokeWidth="0.5" />
                    <text x={mx + offsetX} y={my + offsetY + 3.5}
                      fill={color} fontSize="9" fontFamily="Barlow Condensed, sans-serif"
                      fontWeight="800" textAnchor="middle" opacity="0.9">
                      {i + 1}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}

        {/* -- PERSISTENT TRAIL -- */}
        {trail.length > 1 && (
          <path
            d={buildTrailPath()}
            fill="none"
            stroke="rgba(170,255,0,0.5)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow-lime)"
          />
        )}

        {/* -- CONES -- */}
        {cones.map((cone) => {
          const cx = pct(cone.x, CANVAS_W);
          const cy = pct(cone.y, CANVAS_H);
          const isStartCone = drill?.startCone === cone.id;
          const isTouched = touchedCones.has(cone.id);
          const isActiveCone =
            drill && isPlaying && !isComplete &&
            (drill.path[athlete.segmentIndex]?.from === cone.id ||
              drill.path[athlete.segmentIndex]?.to === cone.id);

          return (
            <g key={`cone-${cone.id}`}>
              {isActiveCone && (
                <circle cx={cx} cy={cy} r="22" fill="none"
                  stroke={isStartCone ? "rgba(170,255,0,0.5)" : "rgba(249,115,22,0.5)"}
                  strokeWidth="1.5">
                  <animate attributeName="r" values="16;26;16" dur="0.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0.1;0.6" dur="0.8s" repeatCount="indefinite" />
                </circle>
              )}
              {isTouched && (
                <circle cx={cx} cy={cy} r="18"
                  fill={isStartCone ? "rgba(170,255,0,0.12)" : "rgba(249,115,22,0.12)"}
                  filter="url(#glow-orange)" />
              )}
              <circle cx={cx} cy={cy} r={isActiveCone ? 16 : 12}
                fill={isActiveCone ? "rgba(249,115,22,0.18)" : "rgba(249,115,22,0.06)"}
                filter="url(#glow-orange)" />
              <ConeShape cx={cx} cy={cy} isStart={isStartCone} isActive={!!isActiveCone} isTouched={isTouched} />
              {showLabels && (
                <text x={cx} y={cy + 24}
                  fill={isStartCone ? "#AAFF00" : isTouched ? "#FFB347" : "#F97316"}
                  fontSize="11" fontFamily="Barlow Condensed, sans-serif"
                  fontWeight="700" textAnchor="middle" letterSpacing="0.05em">
                  {cone.label}
                </text>
              )}
            </g>
          );
        })}

        {/* -- CHUCKY ATHLETE AVATAR -- */}
        {drill && (() => {
          const isSprinting = drill.path[athlete.segmentIndex]?.movement === "Sprint";
          const isMoving = isPlaying && !isComplete;
          // Bounce offset: bob up/down while running
          const bounceAmt = isMoving ? Math.sin(Date.now() / 120) * 4 : 0;
          // Horror glow color: red when sprinting, lime otherwise
          const glowColor = isSprinting ? "url(#glow-chucky-red)" : "url(#glow-athlete)";
          const avatarSize = 52;
          const halfSize = avatarSize / 2;
          return (
            <g transform={`translate(${athleteX}, ${athleteY + bounceAmt})`}>
              {/* Outer horror pulse ring */}
              <circle r="32" fill="none"
                stroke={isSprinting ? "rgba(220,38,38,0.5)" : "rgba(170,255,0,0.3)"}
                strokeWidth="1.5">
                {isMoving && (
                  <>
                    <animate attributeName="r" values="24;38;24" dur={isSprinting ? "0.6s" : "1.2s"} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.5;0;0.5" dur={isSprinting ? "0.6s" : "1.2s"} repeatCount="indefinite" />
                  </>
                )}
              </circle>
              {/* Speed streaks behind Chucky when sprinting */}
              {isMoving && isSprinting && (
                <g transform={`rotate(${athlete.angle + 180})`} opacity="0.55">
                  <line x1="28" y1="-6" x2="52" y2="-6" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
                  <line x1="26" y1="0" x2="56" y2="0" stroke="#FF4444" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="28" y1="6" x2="52" y2="6" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
                  <line x1="32" y1="-11" x2="46" y2="-11" stroke="#FF4444" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                  <line x1="32" y1="11" x2="46" y2="11" stroke="#FF4444" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                </g>
              )}
              {/* Shadow under Chucky */}
              <ellipse cx="0" cy="22" rx={halfSize * 0.7} ry="7"
                fill="rgba(0,0,0,0.45)" />
              {/* Chucky image -- rotates to face direction of movement */}
              <g transform={`rotate(${isMoving ? athlete.angle - 90 : -90})`}>
                <image
                  href="https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp/chucky-avatar-VirJVTrKtPcChNgbYyuvY3.webp"
                  x={-halfSize}
                  y={-halfSize}
                  width={avatarSize}
                  height={avatarSize}
                  filter={glowColor}
                  style={{ imageRendering: "crisp-edges" }}
                />
              </g>
              {/* "AAAGH!" scream bubble when touching a cone */}
              {isMoving && touchedCones.size > 0 && (() => {
                const lastTouched = Array.from(touchedCones).pop();
                const touchCone = cones.find((c) => c.id === lastTouched);
                if (!touchCone) return null;
                const tcx = pct(touchCone.x, CANVAS_W) - athleteX;
                const tcy = pct(touchCone.y, CANVAS_H) - athleteY;
                const bDist = Math.sqrt(tcx * tcx + tcy * tcy);
                if (bDist > 60) return null;
                return (
                  <g transform="translate(20, -44)">
                    <ellipse cx="0" cy="0" rx="28" ry="14"
                      fill="rgba(220,38,38,0.9)" stroke="#FF4444" strokeWidth="1.5" />
                    <text x="0" y="4.5" fill="white" fontSize="10"
                      fontFamily="Barlow Condensed, sans-serif" fontWeight="900"
                      textAnchor="middle" letterSpacing="0.05em">AAAGH!</text>
                    <polygon points="-4,12 4,12 0,20" fill="rgba(220,38,38,0.9)" />
                  </g>
                );
              })()}
            </g>
          );
        })()}

        {/* -- PROGRESS BAR -- */}
        {isPlaying && !isComplete && totalDuration > 0 && (
          <g>
            <rect x="40" y={CANVAS_H - 16} width={CANVAS_W - 80} height="3"
              fill="rgba(255,255,255,0.08)" rx="1.5" />
            <rect x="40" y={CANVAS_H - 16}
              width={Math.max(0, (elapsedSec / totalDuration) * (CANVAS_W - 80))} height="3"
              fill="#AAFF00" rx="1.5" filter="url(#glow-lime)" />
            <text x={CANVAS_W - 36} y={CANVAS_H - 10}
              fill="rgba(170,255,0,0.7)" fontSize="9"
              fontFamily="Barlow Condensed, sans-serif" fontWeight="700" textAnchor="end">
              {elapsedSec.toFixed(1)}s
            </text>
          </g>
        )}

        {/* -- SEGMENT INDICATOR -- */}
        {isPlaying && !isComplete && drill && (
          <g>
            <rect x="30" y="30" width="120" height="20" rx="3"
              fill="rgba(10,13,18,0.85)" stroke="rgba(170,255,0,0.2)" strokeWidth="0.5" />
            <text x="40" y="43"
              fill="rgba(170,255,0,0.8)" fontSize="10"
              fontFamily="Barlow Condensed, sans-serif" fontWeight="700" letterSpacing="0.06em">
              SEG {athlete.segmentIndex + 1}/{drill.path.length}
              {" . "}
              {drill.path[athlete.segmentIndex]?.movement?.toUpperCase()}
            </text>
          </g>
        )}

        {/* -- EQUIPMENT LEGEND (top-right) -- */}
        {activeEquipment.length > 0 && (
          <g>
            {activeEquipment.map((eId, idx) => {
              const color = EQUIP_COLORS[eId];
              const labels: Record<EquipmentType, string> = {
                hurdles: "🏃 HURDLES",
                ladder: "🪜 LADDER",
                bands: "🔴 BANDS",
                sled: "🛷 SLED",
                prowler: "💪 PROWLER",
              };
              return (
                <g key={eId} transform={`translate(${CANVAS_W - 100}, ${40 + idx * 22})`}>
                  <rect x="-4" y="-12" width="92" height="18" rx="3"
                    fill="rgba(10,13,18,0.85)" stroke={`${color}40`} strokeWidth="0.5" />
                  <text x="4" y="2"
                    fill={color} fontSize="9"
                    fontFamily="Barlow Condensed, sans-serif" fontWeight="700" letterSpacing="0.05em">
                    {labels[eId]}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* -- COMPLETION OVERLAY -- */}
        {isComplete && drill && (
          <g>
            <rect x={CANVAS_W / 2 - 140} y={CANVAS_H / 2 - 40} width="280" height="80"
              rx="4" fill="rgba(10,13,18,0.9)" stroke="rgba(170,255,0,0.4)" strokeWidth="1" />
            <text x={CANVAS_W / 2} y={CANVAS_H / 2 - 10}
              fill="#AAFF00" fontSize="26" fontFamily="Barlow Condensed, sans-serif"
              fontWeight="800" textAnchor="middle" letterSpacing="0.12em"
              filter="url(#glow-lime-strong)">
              ✓ DRILL COMPLETE
            </text>
            <text x={CANVAS_W / 2} y={CANVAS_H / 2 + 18}
              fill="rgba(255,255,255,0.6)" fontSize="12"
              fontFamily="Barlow Condensed, sans-serif" fontWeight="600"
              textAnchor="middle" letterSpacing="0.06em">
              {drill.metrics.coneCount} CONES . {drill.metrics.directionChanges} CUTS . {elapsedSec.toFixed(1)}s
            </text>
          </g>
        )}
      </svg>}
    </div>
  );
}

function ConeShape({
  cx, cy, isStart, isActive, isTouched,
}: {
  cx: number; cy: number; isStart: boolean; isActive: boolean; isTouched: boolean;
}) {
  const color = isStart ? "#AAFF00" : isTouched ? "#FFB347" : "#F97316";
  const size = isActive ? 13 : 10;
  return (
    <g>
      <ellipse cx={cx + 2} cy={cy + size * 0.6 + 2} rx={size * 0.85} ry={size * 0.28}
        fill="rgba(0,0,0,0.4)" />
      <polygon
        points={`${cx},${cy - size} ${cx - size * 0.72},${cy + size * 0.55} ${cx + size * 0.72},${cy + size * 0.55}`}
        fill={color}
        opacity={isActive ? 1 : 0.88}
      />
      <ellipse cx={cx} cy={cy + size * 0.55} rx={size * 0.82} ry={size * 0.27}
        fill={color} opacity={isActive ? 0.95 : 0.75} />
      <line x1={cx - size * 0.32} y1={cy - size * 0.08}
        x2={cx + size * 0.32} y2={cy - size * 0.08}
        stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" strokeLinecap="round" />
      {isActive && (
        <circle cx={cx} cy={cy - size + 2} r="2.5" fill="white" opacity="0.8">
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="0.6s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
}

function DirectionArrow({
  fromCone, toCone, color, opacity,
}: {
  fromCone: ConePosition; toCone: ConePosition; color: string; opacity: number;
}) {
  const x1 = pct(fromCone.x, CANVAS_W);
  const y1 = pct(fromCone.y, CANVAS_H);
  const x2 = pct(toCone.x, CANVAS_W);
  const y2 = pct(toCone.y, CANVAS_H);
  const mx = x1 + (x2 - x1) * 0.55;
  const my = y1 + (y2 - y1) * 0.55;
  const angle = angleDeg(x1, y1, x2, y2);
  return (
    <g transform={`translate(${mx}, ${my}) rotate(${angle})`} opacity={opacity}>
      <polygon points="8,0 -5,-4 -5,4" fill={color} />
    </g>
  );
}
