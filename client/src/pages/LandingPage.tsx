// ============================================================
// LandingPage -- Cone Drill Builder
// REDESIGN: Full-bleed landscape field hero
//   * Viewport-filling football field SVG as hero background
//   * Title + CTA overlaid center-field
//   * Drill/feature cards arranged around field perimeter
//   * Left column: 3 feature cards
//   * Right column: 3 feature cards
//   * Bottom row: sport pills
//   * Sticky top nav
// ============================================================

import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Play, Zap, Layers, TrendingUp, Video, Share2,
  ChevronRight, Target, Activity, Award, Loader2,
  Sun, Moon, SunDim
} from "lucide-react";
import { useState, useEffect } from "react";
import type { LightingMode } from "@/components/LightingControl";
import { LIGHTING_PRESETS } from "@/components/LightingControl";

// -- Sport data ----------------------------------------------
const SPORTS = [
  { name: "Football", icon: "🏈", color: "#22c55e", drills: 16 },
  { name: "Soccer", icon: "⚽", color: "#3b82f6", drills: 18 },
  { name: "Basketball", icon: "🏀", color: "#f97316", drills: 18 },
  { name: "Baseball", icon: "⚾", color: "#eab308", drills: 6 },
  { name: "Tennis", icon: "🎾", color: "#a855f7", drills: 10 },
  { name: "Hockey", icon: "🏒", color: "#06b6d4", drills: 11 },
  { name: "Lacrosse", icon: "🥍", color: "#f43f5e", drills: 8 },
  { name: "Rugby", icon: "🏉", color: "#84cc16", drills: 8 },
  { name: "Track", icon: "🏃", color: "#fb923c", drills: 1 },
];

// -- Left-side feature cards ----------------------------------
const LEFT_FEATURES = [
  {
    icon: <Play size={18} />,
    color: "#aaff00",
    title: "Animated Drill Simulator",
    desc: "Direction-aware Chucky avatar sprints through cone patterns with smooth bezier curves.",
  },
  {
    icon: <Layers size={18} />,
    color: "#3b82f6",
    title: "10 Field Surfaces",
    desc: "Auto-switching SVG fields -- Football, Soccer, Basketball, Hockey, Tennis, and more.",
  },
  {
    icon: <Zap size={18} />,
    color: "#f97316",
    title: "Equipment Overlays",
    desc: "Place Ladders, Hurdles, Sleds, Prowlers & Bands directly on the live field canvas.",
  },
];

// -- Right-side feature cards ---------------------------------
const RIGHT_FEATURES = [
  {
    icon: <TrendingUp size={18} />,
    color: "#a855f7",
    title: "Progression System",
    desc: "Beginner -> Elite training plans with weekly schedules and session tracking.",
  },
  {
    icon: <Video size={18} />,
    color: "#f43f5e",
    title: "AI Video Analysis",
    desc: "Upload footage and Gemini AI detects drill patterns, movement phases, and coaching cues.",
  },
  {
    icon: <Share2 size={18} />,
    color: "#06b6d4",
    title: "Shareable Drill Links",
    desc: "Encode your entire drill setup into a single URL for instant team sharing.",
  },
];

// -- Stats bar ------------------------------------------------
const STATS = [
  { value: "20+", label: "DRILLS" },
  { value: "9", label: "SPORTS" },
  { value: "10", label: "FIELDS" },
  { value: "5", label: "EQUIPMENT" },
  { value: "4", label: "LEVELS" },
];

// -- Animated cone positions on the field (decorative) -------
const DEMO_CONES = [
  { x: "30%", y: "35%", delay: 0 },
  { x: "50%", y: "55%", delay: 0.3 },
  { x: "70%", y: "35%", delay: 0.6 },
  { x: "50%", y: "72%", delay: 0.9 },
  { x: "38%", y: "62%", delay: 1.2 },
  { x: "62%", y: "62%", delay: 1.5 },
];

// -- Football field SVG (landscape, full-bleed) ---------------
function FootballFieldSVG() {
  // Fixed viewBox -- field fills the entire SVG edge to edge
  const W = 1200;
  const H = 600;
  const lc = "rgba(255,255,255,0.5)";
  const surface = "#1a3a1a";
  const stripeA = "#1e421e";
  const stripeB = "#163316";
  const endZoneColor = "#0d250d";

  // 10 yard stripes across full width (minus end zones)
  const endZoneW = W * 0.09;
  const fieldLeft = endZoneW;
  const fieldRight = W - endZoneW;
  const fieldTop = 0;
  const fieldBottom = H;
  const fieldH = H;
  const stripes = Array.from({ length: 10 }, (_, i) => i);
  const stripeW = (fieldRight - fieldLeft) / 10;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* Sky/atmosphere gradient */}
      <defs>
        <radialGradient id="fieldGlow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#aaff00" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050d05" />
          <stop offset="100%" stopColor="#0a1a0a" />
        </linearGradient>
        <filter id="fieldBlur">
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
      </defs>

      {/* Background -- solid field green */}
      <rect width={W} height={H} fill={surface} />

      {/* Field surface */}
      <rect x={fieldLeft} y={fieldTop} width={fieldRight - fieldLeft} height={fieldH} fill={surface} rx="2" />

      {/* Alternating yard stripes */}
      {stripes.map((i) => (
        <rect
          key={i}
          x={fieldLeft + i * stripeW}
          y={fieldTop}
          width={stripeW}
          height={fieldH}
          fill={i % 2 === 0 ? stripeA : stripeB}
        />
      ))}

      {/* End zones */}
      <rect x={0} y={fieldTop} width={fieldLeft} height={fieldH} fill={endZoneColor} />
      <rect x={fieldRight} y={fieldTop} width={W - fieldRight} height={fieldH} fill={endZoneColor} />

      {/* End zone text LEFT */}
      <text
        x={fieldLeft / 2}
        y={H / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="rgba(255,255,255,0.25)"
        fontSize={H * 0.055}
        fontWeight="900"
        fontFamily="'Barlow Condensed', sans-serif"
        letterSpacing="4"
        transform={`rotate(-90, ${fieldLeft / 2}, ${H / 2})`}
      >
        END ZONE
      </text>
      {/* End zone text RIGHT */}
      <text
        x={fieldRight + (W - fieldRight) / 2}
        y={H / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="rgba(255,255,255,0.25)"
        fontSize={H * 0.055}
        fontWeight="900"
        fontFamily="'Barlow Condensed', sans-serif"
        letterSpacing="4"
        transform={`rotate(90, ${fieldRight + (W - fieldRight) / 2}, ${H / 2})`}
      >
        END ZONE
      </text>

      {/* Yard lines */}
      {Array.from({ length: 11 }, (_, i) => (
        <line
          key={i}
          x1={fieldLeft + i * stripeW}
          y1={fieldTop}
          x2={fieldLeft + i * stripeW}
          y2={fieldBottom}
          stroke={lc}
          strokeWidth={i === 5 ? 2 : 1}
        />
      ))}

      {/* Side lines -- only draw if field has margins */}

      {/* Hash marks */}
      {Array.from({ length: 10 }, (_, i) =>
        [0.33, 0.67].map((frac, j) => (
          <line
            key={`h-${i}-${j}`}
            x1={fieldLeft + i * stripeW + stripeW * 0.5 - 6}
            y1={fieldTop + fieldH * frac}
            x2={fieldLeft + i * stripeW + stripeW * 0.5 + 6}
            y2={fieldTop + fieldH * frac}
            stroke={lc}
            strokeWidth={1}
          />
        ))
      )}

      {/* Yard numbers -- top and bottom */}
      {[10, 20, 30, 40, 50, 40, 30, 20, 10].map((num, i) => (
        <g key={i}>
          <text
            x={fieldLeft + (i + 0.5) * stripeW}
            y={H * 0.15}
            textAnchor="middle"
            fill="rgba(255,255,255,0.4)"
            fontSize={H * 0.07}
            fontWeight="900"
            fontFamily="'Barlow Condensed', sans-serif"
          >
            {num}
          </text>
          <text
            x={fieldLeft + (i + 0.5) * stripeW}
            y={H * 0.88}
            textAnchor="middle"
            fill="rgba(255,255,255,0.4)"
            fontSize={H * 0.07}
            fontWeight="900"
            fontFamily="'Barlow Condensed', sans-serif"
          >
            {num}
          </text>
        </g>
      ))}

      {/* Center circle */}
      <circle
        cx={W / 2}
        cy={H / 2}
        r={H * 0.08}
        fill="none"
        stroke={lc}
        strokeWidth={1.5}
        strokeDasharray="4 4"
      />

      {/* Glow overlay */}
      <rect width={W} height={H} fill="url(#fieldGlow)" />

      {/* Vignette */}
      <defs>
        <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
          <stop offset="60%" stopColor="transparent" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.7)" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#vignette)" />
    </svg>
  );
}

// -- Animated athlete path (decorative) ----------------------
function AnimatedAthletePath() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => (p >= 1 ? 0 : p + 0.004));
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Path: B->A->C->B (5-10-5 style across center field)
  const cones = [
    { x: 30, y: 50 },  // A
    { x: 50, y: 50 },  // B (start)
    { x: 70, y: 50 },  // C
  ];

  // Segments: B->A, A->C, C->B
  const segments = [
    { from: cones[1], to: cones[0] },
    { from: cones[0], to: cones[2] },
    { from: cones[2], to: cones[1] },
  ];

  const totalSegs = segments.length;
  const segProgress = progress * totalSegs;
  const segIdx = Math.min(Math.floor(segProgress), totalSegs - 1);
  const segFrac = segProgress - segIdx;

  const seg = segments[segIdx];
  const ax = seg.from.x + (seg.to.x - seg.from.x) * segFrac;
  const ay = seg.from.y + (seg.to.y - seg.from.y) * segFrac;

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid meet"
      style={{ zIndex: 5 }}
    >
      {/* Path line */}
      <polyline
        points={`${cones[1].x},${cones[1].y} ${cones[0].x},${cones[0].y} ${cones[2].x},${cones[2].y} ${cones[1].x},${cones[1].y}`}
        fill="none"
        stroke="rgba(170,255,0,0.25)"
        strokeWidth="0.4"
        strokeDasharray="1 1"
      />

      {/* Cones */}
      {cones.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r={1.2} fill="#aaff00" opacity={0.9} />
          <circle cx={c.x} cy={c.y} r={2.5} fill="none" stroke="#aaff00" strokeWidth="0.3" opacity={0.4} />
        </g>
      ))}

      {/* Athlete dot */}
      <circle cx={ax} cy={ay} r={1.5} fill="#aaff00" opacity={0.95} />
      <circle cx={ax} cy={ay} r={3} fill="none" stroke="#aaff00" strokeWidth="0.4" opacity={0.5} />
      {/* Speed streak */}
      <line
        x1={ax}
        y1={ay}
        x2={ax - (seg.to.x - seg.from.x) * 3}
        y2={ay - (seg.to.y - seg.from.y) * 3}
        stroke="#aaff00"
        strokeWidth="0.6"
        opacity={0.35}
      />
    </svg>
  );
}

// -- Feature card ---------------------------------------------
function FeatureCard({
  icon, color, title, desc, delay = 0
}: {
  icon: React.ReactNode;
  color: string;
  title: string;
  desc: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="group relative bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-4 hover:border-white/25 transition-all cursor-default"
      style={{ boxShadow: `0 0 20px ${color}10` }}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-0.5"
          style={{ backgroundColor: color + "20", color }}
        >
          {icon}
        </div>
        <div>
          <div className="text-white text-xs font-bold mb-0.5">{title}</div>
          <div className="text-gray-400 text-[11px] leading-relaxed">{desc}</div>
        </div>
      </div>
      {/* Accent line */}
      <div
        className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full opacity-60"
        style={{ backgroundColor: color }}
      />
    </motion.div>
  );
}

// -- Main component -------------------------------------------
// -- Lighting mode metadata -----------------------------------
const LIGHTING_META: Record<LightingMode, { label: string; icon: React.ReactNode; accent: string; desc: string; fieldFilter: string }> = {
  day:     { label: "Day",     icon: <Sun size={14} />,     accent: "#FFD700", desc: "Bright natural sunlight",  fieldFilter: "brightness(110%) contrast(100%)" },
  dusk:    { label: "Dusk",    icon: <SunDim size={14} />,  accent: "#FF6B35", desc: "Golden hour warmth",       fieldFilter: "brightness(80%) contrast(105%) sepia(30%)" },
  stadium: { label: "Stadium", icon: <Zap size={14} />,     accent: "#FFE066", desc: "Floodlit arena glow",      fieldFilter: "brightness(95%) contrast(115%) saturate(120%)" },
  night:   { label: "Night",   icon: <Moon size={14} />,    accent: "#7C9EFF", desc: "Dark with neon accents",   fieldFilter: "brightness(55%) contrast(120%) hue-rotate(200deg)" },
};

export default function LandingPage() {
  const [, navigate] = useLocation();
  const [launching, setLaunching] = useState(false);
  const [activeSport, setActiveSport] = useState(0);
  const [lightingMode, setLightingMode] = useState<LightingMode>("stadium");

  // Cycle through sports for the pill highlight
  useEffect(() => {
    const t = setInterval(() => setActiveSport((s) => (s + 1) % SPORTS.length), 1800);
    return () => clearInterval(t);
  }, []);

  const handleLaunch = (mode?: LightingMode) => {
    const m = mode ?? lightingMode;
    setLaunching(true);
    setTimeout(() => navigate(`/simulator?lighting=${m}`), 900);
  };

  return (
    <div className="min-h-screen bg-[#050d05] text-white overflow-x-hidden flex flex-col">
      {/* -- Sticky Nav --------------------------------------- */}
      <nav
        className="relative z-50 flex items-center justify-between px-5 py-3 border-b border-white/10"
        style={{ background: "rgba(5,13,5,0.92)", backdropFilter: "blur(12px)" }}
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#aaff00] rounded flex items-center justify-center shadow-[0_0_12px_rgba(170,255,0,0.5)]">
            <Target size={15} className="text-black" />
          </div>
          <div>
            <div
              className="font-black text-sm tracking-wider leading-none"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              CONE DRILL BUILDER
            </div>
            <div className="text-gray-500 text-[9px] tracking-widest">CHANGE OF DIRECTION SIMULATOR</div>
          </div>
        </div>

        {/* Stats pills */}
        <div className="hidden lg:flex items-center gap-3">
          {STATS.map((s, i) => (
            <div key={i} className="flex flex-col items-center px-3 py-1 rounded-lg bg-white/5 border border-white/10">
              <span className="text-[#aaff00] text-sm font-black leading-none" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                {s.value}
              </span>
              <span className="text-gray-500 text-[9px] tracking-widest">{s.label}</span>
            </div>
          ))}
        </div>

        <button
          onClick={() => handleLaunch()}
          disabled={launching}
          className="flex items-center gap-2 bg-[#aaff00] text-black font-black text-sm px-5 py-2 rounded-lg hover:bg-[#ccff44] transition-all active:scale-95 disabled:opacity-80 shadow-[0_0_16px_rgba(170,255,0,0.35)]"
        >
          {launching ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
          {launching ? "LAUNCHING..." : "LAUNCH SIMULATOR"}
        </button>
      </nav>

      {/* -- Hero: Full-bleed landscape field ----------------- */}
      <section className="relative flex-1 flex flex-col" style={{ minHeight: "calc(100vh - 53px)" }}>

        {/* Field background -- absolutely fills the section, edge to edge, with live lighting filter */}
        <div
          className="absolute inset-0 z-0 overflow-hidden"
          style={{
            filter: LIGHTING_META[lightingMode].fieldFilter,
            transition: "filter 0.7s ease",
          }}
        >
          <FootballFieldSVG />
        </div>

        {/* Animated athlete path overlay */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <AnimatedAthletePath />
        </div>

        {/* -- Three-column layout over the field ----------- */}
        <div className="relative z-20 flex flex-1 items-stretch">

          {/* LEFT column -- feature cards, overlaid on field */}
          <div className="hidden lg:flex flex-col justify-center gap-3 px-4 py-8 w-72 xl:w-80 flex-shrink-0" style={{zIndex:20}}>
            {LEFT_FEATURES.map((f, i) => (
              <FeatureCard key={i} {...f} delay={0.4 + i * 0.1} />
            ))}
          </div>

          {/* CENTER -- title + CTA */}
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-12">

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-[#aaff00]/10 border border-[#aaff00]/30 rounded-full px-4 py-1.5 mb-6"
            >
              <Activity size={12} className="text-[#aaff00]" />
              <span className="text-[#aaff00] text-[10px] font-bold tracking-widest uppercase">
                Elite Sports Training Platform
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 120 }}
              className="text-5xl sm:text-7xl xl:text-8xl font-black tracking-tight leading-none mb-4"
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                textShadow: "0 4px 40px rgba(0,0,0,0.8)",
              }}
            >
              CONE DRILL
              <br />
              <span
                className="text-[#aaff00]"
                style={{ textShadow: "0 0 40px rgba(170,255,0,0.5)" }}
              >
                BUILDER
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="text-gray-300 text-sm sm:text-base max-w-sm mb-8"
              style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}
            >
              Design, simulate, and analyze change-of-direction drills.
              <br />
              AI-powered video analysis . Animated athlete simulation
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <button
                onClick={() => handleLaunch()}
                disabled={launching}
                className="relative flex items-center justify-center gap-2 bg-[#aaff00] text-black font-black text-base px-8 py-4 rounded-xl hover:bg-[#ccff44] transition-all active:scale-95 shadow-[0_0_40px_rgba(170,255,0,0.5)] disabled:opacity-90 overflow-hidden"
              >
                {launching && (
                  <motion.div
                    className="absolute inset-0 bg-[#ccff44]"
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {launching ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Play size={18} />
                  )}
                  {launching ? "LAUNCHING..." : "START TRAINING"}
                  {!launching && <ChevronRight size={18} />}
                </span>
              </button>

              <button
                onClick={() => navigate("/pricing")}
                className="flex items-center justify-center gap-2 border border-white/25 text-white font-bold text-base px-8 py-4 rounded-xl hover:border-[#aaff00]/50 hover:bg-[#aaff00]/5 transition-all backdrop-blur-sm"
                style={{ background: "rgba(0,0,0,0.4)" }}
              >
                <Award size={18} className="text-[#aaff00]" />
                VIEW PRICING
              </button>
            </motion.div>

            {/* -- Lighting preset selector ------------------------------------------------------------------ */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="flex flex-col items-center gap-2 mt-6"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[9px] tracking-widest uppercase font-bold" style={{ color: "rgba(255,255,255,0.35)" }}>Field Lighting</span>
                <span
                  className="text-[9px] font-bold tracking-wide"
                  style={{ color: LIGHTING_META[lightingMode].accent, fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  -- {LIGHTING_META[lightingMode].desc}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {(["day", "dusk", "stadium", "night"] as LightingMode[]).map((mode) => {
                  const meta = LIGHTING_META[mode];
                  const active = lightingMode === mode;
                  return (
                    <motion.button
                      key={mode}
                      onClick={() => setLightingMode(mode)}
                      whileTap={{ scale: 0.93 }}
                      className="flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all"
                      style={{
                        background: active ? `${meta.accent}20` : "rgba(0,0,0,0.45)",
                        border: `1px solid ${active ? meta.accent : "rgba(255,255,255,0.12)"}`,
                        color: active ? meta.accent : "rgba(255,255,255,0.45)",
                        boxShadow: active ? `0 0 16px ${meta.accent}35, inset 0 0 12px ${meta.accent}10` : "none",
                        backdropFilter: "blur(10px)",
                        minWidth: 68,
                      }}
                    >
                      <span style={{ color: active ? meta.accent : "rgba(255,255,255,0.4)" }}>{meta.icon}</span>
                      <span
                        className="text-[10px] font-black tracking-widest uppercase"
                        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                      >
                        {meta.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Sport pills -- cycling highlight */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap justify-center gap-2 mt-6 max-w-sm"
            >
              {SPORTS.map((sport, i) => (
                <motion.button
                  key={i}
                  onClick={() => navigate("/simulator")}
                  animate={{
                    scale: activeSport === i ? 1.08 : 1,
                    borderColor: activeSport === i ? sport.color : "rgba(255,255,255,0.12)",
                    backgroundColor: activeSport === i ? sport.color + "20" : "rgba(0,0,0,0.4)",
                  }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold backdrop-blur-sm"
                  style={{
                    color: activeSport === i ? sport.color : "rgba(255,255,255,0.55)",
                  }}
                >
                  <span>{sport.icon}</span>
                  <span>{sport.name}</span>
                  <span
                    className="text-[9px] font-bold opacity-70"
                    style={{ color: sport.color }}
                  >
                    {sport.drills}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          </div>

          {/* RIGHT column -- feature cards, overlaid on field */}
          <div className="hidden lg:flex flex-col justify-center gap-3 px-4 py-8 w-72 xl:w-80 flex-shrink-0" style={{zIndex:20}}>
            {RIGHT_FEATURES.map((f, i) => (
              <FeatureCard key={i} {...f} delay={0.4 + i * 0.1} />
            ))}
          </div>
        </div>

        {/* -- Bottom strip: drill type badges -------------- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="relative z-20 border-t border-white/15 px-4 py-3 flex items-center justify-center gap-2 flex-wrap"
          style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(16px)" }}
        >
          <span className="text-gray-500 text-[10px] tracking-widest mr-2">DRILL TYPES</span>
          {[
            { label: "5-10-5 Shuttle", color: "#aaff00" },
            { label: "L-Drill", color: "#3b82f6" },
            { label: "T-Drill", color: "#f97316" },
            { label: "Box Drill", color: "#a855f7" },
            { label: "W-Drill", color: "#f43f5e" },
            { label: "Star Drill", color: "#06b6d4" },
            { label: "Zig-Zag", color: "#eab308" },
            { label: "Figure-8", color: "#84cc16" },
            { label: "Cone Weave", color: "#fb923c" },
            { label: "4-Corner", color: "#22c55e" },
          ].map((d, i) => (
            <button
              key={i}
              onClick={() => handleLaunch()}
              className="px-3 py-1 rounded-full text-[10px] font-bold border transition-all hover:scale-105"
              style={{
                borderColor: d.color + "40",
                color: d.color,
                background: d.color + "12",
              }}
            >
              {d.label}
            </button>
          ))}
          <button
            onClick={() => handleLaunch()}
            className="px-3 py-1 rounded-full text-[10px] font-bold border border-white/15 text-gray-400 hover:text-white transition-all"
          >
            +10 more &rarr;
          </button>
        </motion.div>
      </section>

      {/* -- Mobile feature cards (shown below hero on small screens) -- */}
      <section className="lg:hidden px-4 py-8 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#050d05]">
        {[...LEFT_FEATURES, ...RIGHT_FEATURES].map((f, i) => (
          <FeatureCard key={i} {...f} delay={0} />
        ))}
      </section>

      {/* -- Footer strip ------------------------------------- */}
      <footer className="border-t border-white/10 px-6 py-4 flex items-center justify-between text-xs text-gray-600"
        style={{ background: "rgba(5,13,5,0.95)" }}>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-[#aaff00] rounded flex items-center justify-center">
            <Target size={10} className="text-black" />
          </div>
          <span>Cone Drill Builder -- Change of Direction Simulator</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/simulator")} className="hover:text-white transition-colors">Simulator</button>
          <button onClick={() => navigate("/pricing")} className="hover:text-white transition-colors">Pricing</button>
        </div>
      </footer>
    </div>
  );
}
