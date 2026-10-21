// ============================================================
// RaceCanvas -- upscaled animator
//   * hi-DPI <canvas> (crisp on retina / 4K, capped for performance)
//   * one, two (dual-player) or racing runners on the same drill
//   * photo avatars in a colored ring (initials badge when no photo)
//   * 3-2-1-GO countdown, live timers, finish line, winner / photo-finish banner
//   * 40-yard dash with yard lines and 10/20/30/40 markers
// Timing comes from lib/raceEngine (unit-tested); this file only draws.
// ============================================================

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import type { Drill } from "@/lib/drillData";
import { MOVEMENT_COLORS } from "@/lib/drillData";
import {
  FIELD_H,
  FIELD_W,
  finishMs,
  formatTime,
  isDashDrill,
  rankRace,
  sampleRunner,
  type Sample,
} from "@/lib/raceEngine";
import { initials, type RaceMode, type RacerConfig } from "@/lib/raceSetup";

export type RacePhase = "idle" | "countdown" | "running" | "paused" | "finished";

export interface RaceCanvasHandle {
  start: () => void;
  pause: () => void;
  reset: () => void;
}

interface RaceCanvasProps {
  drill: Drill;
  mode: RaceMode;
  racers: RacerConfig[];
  speed: number;
  showPath: boolean;
  onPhase?: (phase: RacePhase) => void;
}

const COUNTDOWN_MS = 3000;
const GO_FLASH_MS = 700;
const MAX_BACKING_PX = 2800;
const TRAIL_MAX = 240;
const AVATAR_R = 22;
const FONT = "Barlow Condensed, Inter, sans-serif";

interface Px {
  x: number;
  y: number;
}
interface Trail {
  pts: Px[];
}

const pctX = (v: number) => (v / 100) * FIELD_W;
const pctY = (v: number) => (v / 100) * FIELD_H;

function lerpAngle(prev: number, target: number, k: number): number {
  let d = ((target - prev + 540) % 360) - 180;
  if (!Number.isFinite(d)) d = 0;
  return prev + d * k;
}

const RaceCanvas = forwardRef<RaceCanvasHandle, RaceCanvasProps>(function RaceCanvas(props, ref) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const phaseRef = useRef<RacePhase>("idle");
  const pausedFromRef = useRef<RacePhase>("running");
  const cdMsRef = useRef(0);
  const simMsRef = useRef(0);
  const finishedAtRef = useRef<Map<string, number>>(new Map());
  const trailsRef = useRef<Map<string, Trail>>(new Map());
  const headingRef = useRef<Map<string, number>>(new Map());
  const imagesRef = useRef<Map<string, HTMLImageElement | "loading" | "error">>(new Map());
  const sizeRef = useRef({ w: FIELD_W, h: FIELD_H, scale: 1 });

  const setPhase = useCallback((p: RacePhase) => {
    if (phaseRef.current === p) return;
    phaseRef.current = p;
    propsRef.current.onPhase?.(p);
  }, []);

  const runs = () => propsRef.current.racers.map((r) => ({ id: r.id, pace: r.pace, dashTimeS: r.dashTimeS }));
  const finishTimes = () => runs().map((r) => ({ id: r.id, ms: finishMs(propsRef.current.drill, r) }));

  // ---------------------------------------------------------------- images
  const photoFor = useCallback((src: string | null): HTMLImageElement | null => {
    if (!src) return null;
    const cached = imagesRef.current.get(src);
    if (cached && cached !== "loading" && cached !== "error") return cached;
    if (!cached) {
      imagesRef.current.set(src, "loading");
      const img = new Image();
      img.onload = () => {
        imagesRef.current.set(src, img);
        draw();
      };
      img.onerror = () => imagesRef.current.set(src, "error");
      img.src = src;
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------- drawing
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { drill, mode, racers, showPath } = propsRef.current;
    const { scale } = sizeRef.current;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, FIELD_W, FIELD_H);

    const dash = isDashDrill(drill);
    drawBackground(ctx, drill, dash, racers.length);
    if (showPath || phaseRef.current === "idle") drawPath(ctx, drill, dash);
    drawCones(ctx, drill, dash, dashHalf(racers.length));

    const phase = phaseRef.current;
    const simMs = simMsRef.current;
    const laneGap = dash ? 62 : 54;

    // trails
    racers.forEach((r) => {
      const t = trailsRef.current.get(r.id);
      if (t && t.pts.length > 1) drawTrail(ctx, t.pts, r.color);
    });

    // runners (draw back-to-front by y so lower runners overlap upper)
    const states = racers.map((r, i) => {
      const run = { id: r.id, pace: r.pace, dashTimeS: r.dashTimeS };
      const total = finishMs(drill, run);
      const s: Sample = sampleRunner(drill, run, Math.min(simMs, total));
      const target = s.angle;
      const prev = headingRef.current.get(r.id) ?? target;
      const smooth = phase === "running" ? lerpAngle(prev, target, 0.18) : prev;
      headingRef.current.set(r.id, smooth);
      const lane = racers.length === 1 ? 0 : (i === 0 ? -1 : 1) * laneGap * 0.5;
      const rad = (smooth * Math.PI) / 180;
      const px = pctX(s.x) + -Math.sin(rad) * lane;
      const py = pctY(s.y) + Math.cos(rad) * lane;
      return { r, s, px, py, heading: smooth };
    });
    states
      .sort((a, b) => a.py - b.py)
      .forEach(({ r, s, px, py, heading }) => {
        const finishedAt = finishedAtRef.current.get(r.id);
        const moving = phase === "running" && finishedAt === undefined && s.movement !== "Idle";
        drawRunner(ctx, r, px, py, heading, moving, s.movement === "Sprint", photoFor(r.photo), racers.length > 1 && r.id === "B");
      });

    drawHud(ctx, mode, racers, simMs, phase, cdMsRef.current, finishedAtRef.current, finishTimes(), dash);
  }, [photoFor]);

  // ---------------------------------------------------------------- loop
  const tick = useCallback(
    (ts: number) => {
      rafRef.current = null;
      const last = lastTsRef.current ?? ts;
      const dt = Math.min(64, ts - last); // clamp so a background tab can't skip the race
      lastTsRef.current = ts;
      const phase = phaseRef.current;
      const { drill, speed, racers } = propsRef.current;

      if (phase === "countdown") {
        cdMsRef.current += dt;
        if (cdMsRef.current >= COUNTDOWN_MS) {
          simMsRef.current = 0;
          setPhase("running");
        }
      } else if (phase === "running") {
        simMsRef.current += dt * speed;
        const finishes = finishTimes();
        for (const f of finishes) {
          if (simMsRef.current >= f.ms && !finishedAtRef.current.has(f.id)) finishedAtRef.current.set(f.id, f.ms);
        }
        racers.forEach((r) => {
          const run = { id: r.id, pace: r.pace, dashTimeS: r.dashTimeS };
          const total = finishMs(drill, run);
          if (finishedAtRef.current.has(r.id)) return;
          const s = sampleRunner(drill, run, Math.min(simMsRef.current, total));
          const t = trailsRef.current.get(r.id) ?? { pts: [] };
          const p = { x: pctX(s.x), y: pctY(s.y) };
          const lastPt = t.pts[t.pts.length - 1];
          if (!lastPt || Math.hypot(p.x - lastPt.x, p.y - lastPt.y) > 1.5) t.pts.push(p);
          if (t.pts.length > TRAIL_MAX) t.pts.shift();
          trailsRef.current.set(r.id, t);
        });
        if (finishedAtRef.current.size >= racers.length) setPhase("finished");
      }

      draw();
      if (phaseRef.current === "countdown" || phaseRef.current === "running") {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        lastTsRef.current = null;
      }
    },
    [draw, setPhase],
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current === null) {
      lastTsRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const reset = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    lastTsRef.current = null;
    cdMsRef.current = 0;
    simMsRef.current = 0;
    finishedAtRef.current = new Map();
    trailsRef.current = new Map();
    headingRef.current = new Map();
    setPhase("idle");
    draw();
  }, [draw, setPhase]);

  const start = useCallback(() => {
    const phase = phaseRef.current;
    if (phase === "paused") {
      setPhase(pausedFromRef.current);
      ensureLoop();
      return;
    }
    if (phase === "countdown" || phase === "running") return;
    reset();
    if (propsRef.current.mode === "race") setPhase("countdown");
    else setPhase("running");
    ensureLoop();
  }, [ensureLoop, reset, setPhase]);

  const pause = useCallback(() => {
    const phase = phaseRef.current;
    if (phase === "countdown" || phase === "running") {
      pausedFromRef.current = phase;
      setPhase("paused");
    }
  }, [setPhase]);

  useImperativeHandle(ref, () => ({ start, pause, reset }), [start, pause, reset]);

  // ---------------------------------------------------------------- sizing
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const cssW = Math.max(1, wrap.clientWidth);
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const backW = Math.min(MAX_BACKING_PX, Math.round(cssW * dpr));
      const backH = Math.round((backW * FIELD_H) / FIELD_W);
      if (canvas.width !== backW || canvas.height !== backH) {
        canvas.width = backW;
        canvas.height = backH;
      }
      sizeRef.current = { w: backW, h: backH, scale: backW / FIELD_W };
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [draw]);

  // reset whenever something that changes the result changes
  const resetKey = `${props.drill.id}|${props.mode}|${props.racers.map((r) => `${r.id}:${r.pace}:${r.dashTimeS}`).join(",")}`;
  useEffect(() => {
    reset();
  }, [resetKey, reset]);

  // purely visual changes just redraw
  useEffect(() => {
    draw();
  }, [props.racers, props.showPath, draw]);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  return (
    <div ref={wrapRef} className="relative w-full" style={{ aspectRatio: `${FIELD_W} / ${FIELD_H}` }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full rounded-xl"
        role="img"
        aria-label={`${props.drill.name} race animation`}
        style={{ background: "#0a0d12" }}
      />
    </div>
  );
});

export default RaceCanvas;

// ================================================================ drawing helpers

/** Half-height of the dash track: wide enough that two avatars never overlap. */
function dashHalf(racerCount: number): number {
  return racerCount === 1 ? 40 : 62;
}

function drawBackground(ctx: CanvasRenderingContext2D, drill: Drill, dash: boolean, racerCount: number) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD_H);
  g.addColorStop(0, "#0e131b");
  g.addColorStop(1, "#080b10");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);

  ctx.strokeStyle = "rgba(170,255,0,0.05)";
  ctx.lineWidth = 0.6;
  for (let x = 0; x <= FIELD_W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FIELD_H);
    ctx.stroke();
  }
  for (let y = 0; y <= FIELD_H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD_W, y);
    ctx.stroke();
  }

  if (!dash) return;
  const start = drill.cones[0];
  const end = drill.cones[drill.cones.length - 1];
  const x0 = pctX(start.x);
  const x1 = pctX(end.x);
  const cy = pctY(start.y);
  const half = dashHalf(racerCount);

  // track surface
  const tg = ctx.createLinearGradient(0, cy - half, 0, cy + half);
  tg.addColorStop(0, "rgba(190,70,50,0.22)");
  tg.addColorStop(1, "rgba(150,50,40,0.30)");
  ctx.fillStyle = tg;
  ctx.fillRect(x0 - 24, cy - half, x1 - x0 + 70, half * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x0 - 24, cy - half, x1 - x0 + 70, half * 2);
  if (racerCount === 2) {
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(x0 - 24, cy);
    ctx.lineTo(x1 + 46, cy);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // yard ticks every 5 yards, bold every 10
  ctx.textAlign = "center";
  for (let yd = 0; yd <= 40; yd += 5) {
    const x = x0 + ((x1 - x0) * yd) / 40;
    const major = yd % 10 === 0;
    ctx.strokeStyle = major ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.2)";
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x, cy - half);
    ctx.lineTo(x, cy + half);
    ctx.stroke();
    if (major && yd > 0 && yd < 40) {
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = `700 15px ${FONT}`;
      ctx.fillText(String(yd), x, cy - half - 8);
    }
  }
  // finish checker
  const sq = 8;
  for (let i = 0; i < (half * 2) / sq; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#111111";
    ctx.fillRect(x1 + 4, cy - half + i * sq, sq / 2, sq);
    ctx.fillStyle = i % 2 === 0 ? "#111111" : "#ffffff";
    ctx.fillRect(x1 + 4 + sq / 2, cy - half + i * sq, sq / 2, sq);
  }
  ctx.fillStyle = "rgba(170,255,0,0.9)";
  ctx.font = `800 16px ${FONT}`;
  ctx.fillText("START", x0, cy + half + 44);
  ctx.fillText("FINISH", x1 + 8, cy + half + 44);
}

function drawPath(ctx: CanvasRenderingContext2D, drill: Drill, dash: boolean) {
  if (dash) return;
  ctx.lineCap = "round";
  drill.path.forEach((seg) => {
    const a = drill.cones.find((c) => c.id === seg.from);
    const b = drill.cones.find((c) => c.id === seg.to);
    if (!a || !b) return;
    ctx.strokeStyle = MOVEMENT_COLORS[seg.movement] + "66";
    ctx.lineWidth = 2.5;
    ctx.setLineDash(seg.movement === "Sprint" ? [] : [8, 6]);
    ctx.beginPath();
    ctx.moveTo(pctX(a.x), pctY(a.y));
    ctx.lineTo(pctX(b.x), pctY(b.y));
    ctx.stroke();
  });
  ctx.setLineDash([]);
}

function drawCones(ctx: CanvasRenderingContext2D, drill: Drill, dash: boolean, half: number) {
  ctx.textAlign = "center";
  drill.cones.forEach((c) => {
    const x = pctX(c.x);
    const y = pctY(c.y);
    const isStart = c.id === drill.startCone;
    const color = isStart ? "#AAFF00" : "#F97316";
    const size = dash ? 8 : 10;
    const yy = dash ? y + half + 14 : y;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(x + 2, yy + size * 0.6 + 2, size * 0.85, size * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, yy - size);
    ctx.lineTo(x - size * 0.72, yy + size * 0.55);
    ctx.lineTo(x + size * 0.72, yy + size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillRect(x - size * 0.3, yy - size * 0.1, size * 0.6, 1.6);
    if (!dash) {
      ctx.fillStyle = isStart ? "#AAFF00" : "#FFB347";
      ctx.font = `700 12px ${FONT}`;
      ctx.fillText(c.label, x, yy + 24);
    }
  });
}

function drawTrail(ctx: CanvasRenderingContext2D, pts: Px[], color: string) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const n = pts.length;
  for (let i = 1; i < n; i++) {
    const a = i / n;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.08 + a * 0.5;
    ctx.lineWidth = 2 + a * 4;
    ctx.beginPath();
    ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
    ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRunner(
  ctx: CanvasRenderingContext2D,
  r: RacerConfig,
  x: number,
  y: number,
  heading: number,
  moving: boolean,
  sprinting: boolean,
  photo: HTMLImageElement | null,
  tagBelow: boolean,
) {
  const bob = moving ? Math.sin(performance.now() / 95) * 2.4 : 0;
  ctx.save();
  ctx.translate(x, y + bob);

  // speed streaks
  if (moving && sprinting) {
    ctx.save();
    ctx.rotate(((heading + 180) * Math.PI) / 180);
    ctx.strokeStyle = r.color;
    ctx.lineCap = "round";
    [-8, 0, 8].forEach((o, i) => {
      ctx.globalAlpha = 0.55 - i * 0.1;
      ctx.lineWidth = i === 1 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(AVATAR_R + 6, o);
      ctx.lineTo(AVATAR_R + 30 + (i === 1 ? 14 : 0), o);
      ctx.stroke();
    });
    ctx.restore();
  }

  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(0, AVATAR_R + 5 - bob, AVATAR_R * 0.8, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // glow ring
  ctx.shadowColor = r.color;
  ctx.shadowBlur = moving ? 16 : 8;
  ctx.fillStyle = r.color;
  ctx.beginPath();
  ctx.arc(0, 0, AVATAR_R + 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // face: photo clipped to a circle, or initials badge
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, AVATAR_R, 0, Math.PI * 2);
  ctx.clip();
  if (photo) {
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo, -AVATAR_R, -AVATAR_R, AVATAR_R * 2, AVATAR_R * 2);
  } else {
    ctx.fillStyle = "#121821";
    ctx.fillRect(-AVATAR_R, -AVATAR_R, AVATAR_R * 2, AVATAR_R * 2);
    ctx.fillStyle = r.color;
    ctx.font = `800 20px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials(r.name), 0, 1);
  }
  ctx.restore();

  // jersey badge
  ctx.fillStyle = "#0a0d12";
  ctx.strokeStyle = r.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(AVATAR_R - 3, AVATAR_R - 3, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 12px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(r.jersey, AVATAR_R - 3, AVATAR_R - 2);

  // name tag
  ctx.textBaseline = "alphabetic";
  ctx.font = `800 13px ${FONT}`;
  const w = ctx.measureText(r.name).width + 14;
  const tagY = tagBelow ? AVATAR_R + 12 : -AVATAR_R - 24;
  ctx.fillStyle = "rgba(10,13,18,0.82)";
  ctx.fillRect(-w / 2, tagY, w, 17);
  ctx.fillStyle = r.color;
  ctx.fillText(r.name, 0, tagY + 13);
  ctx.restore();
}

function drawHud(
  ctx: CanvasRenderingContext2D,
  mode: RaceMode,
  racers: RacerConfig[],
  simMs: number,
  phase: RacePhase,
  cdMs: number,
  finishedAt: Map<string, number>,
  totals: { id: string; ms: number }[],
  dash: boolean,
) {
  // timers
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  racers.forEach((r, i) => {
    const done = finishedAt.get(r.id);
    const shown = done ?? Math.min(simMs, totals.find((t) => t.id === r.id)?.ms ?? simMs);
    const x = 20;
    const y = 28 + i * 26;
    ctx.fillStyle = "rgba(10,13,18,0.82)";
    ctx.fillRect(x - 8, y - 18, 200, 23);
    ctx.fillStyle = r.color;
    ctx.fillRect(x - 8, y - 18, 4, 23);
    ctx.font = `800 15px ${FONT}`;
    ctx.fillText(r.name, x + 2, y);
    ctx.textAlign = "right";
    ctx.font = `800 17px ${FONT}`;
    ctx.fillStyle = done !== undefined ? "#ffffff" : "rgba(255,255,255,0.85)";
    ctx.fillText(`${formatTime(shown)}s`, x + 186, y);
    ctx.textAlign = "left";
  });

  // countdown / GO
  if (phase === "countdown") {
    const n = 3 - Math.floor(cdMs / 1000);
    const within = (cdMs % 1000) / 1000;
    ctx.save();
    ctx.translate(FIELD_W / 2, FIELD_H / 2);
    const s = 1 + (1 - within) * 0.35;
    ctx.scale(s, s);
    ctx.globalAlpha = 0.35 + (1 - within) * 0.65;
    ctx.fillStyle = "#AAFF00";
    ctx.shadowColor = "#AAFF00";
    ctx.shadowBlur = 24;
    ctx.font = `800 120px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(Math.max(1, n)), 0, 0);
    ctx.restore();
  } else if (phase === "running" && simMs < GO_FLASH_MS && mode === "race") {
    ctx.save();
    ctx.globalAlpha = 1 - simMs / GO_FLASH_MS;
    ctx.fillStyle = "#AAFF00";
    ctx.shadowColor = "#AAFF00";
    ctx.shadowBlur = 28;
    ctx.font = `800 110px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GO!", FIELD_W / 2, FIELD_H / 2);
    ctx.restore();
  }

  // finish banner
  if (phase === "finished") {
    const res = rankRace(totals);
    const name = (id: string) => racers.find((r) => r.id === id)?.name ?? id;
    const lines: string[] = [];
    let head = "DRILL COMPLETE";
    if (mode === "race" && racers.length > 1) {
      head = res.tie ? "PHOTO FINISH - TIE" : `${name(res.winnerId ?? "")} WINS`;
      res.order.forEach((o) => lines.push(`${o.tied ? "T1" : ordinal(o.place)}  ${name(o.id)}  ${formatTime(o.ms)}s${o.gapMs > 0 ? `  (+${formatTime(o.gapMs)})` : ""}`));
    } else {
      res.order.forEach((o) => lines.push(`${name(o.id)}  ${formatTime(o.ms)}s`));
    }
    const h = 58 + lines.length * 24;
    const w = 340;
    const x = FIELD_W / 2 - w / 2;
    const y = dash ? 40 : FIELD_H / 2 - h / 2;
    ctx.fillStyle = "rgba(10,13,18,0.93)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(170,255,0,0.5)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    ctx.textAlign = "center";
    ctx.fillStyle = "#AAFF00";
    ctx.shadowColor = "#AAFF00";
    ctx.shadowBlur = 10;
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText(head, FIELD_W / 2, y + 34);
    ctx.shadowBlur = 0;
    ctx.font = `700 17px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    lines.forEach((l, i) => ctx.fillText(l, FIELD_W / 2, y + 62 + i * 24));
  }
}

function ordinal(n: number): string {
  return n === 1 ? "1ST" : n === 2 ? "2ND" : n === 3 ? "3RD" : `${n}TH`;
}
