// ============================================================
// FieldLandscape -- Sport-Specific Field/Court SVG Renderer
// Design: Sports Command Center -- Dark Tactical Dashboard
// Surfaces:
//   * Football Field (NFL/NCAA)
//   * Soccer Pitch (FIFA)
//   * Basketball Court (NBA)
//   * Tennis Court (hard/clay/grass)
//   * Hockey Rink (NHL)
//   * Track & Field
//   * Lacrosse Field
//   * Rugby Pitch
//   * Baseball Diamond
//   * Generic Turf (multi-sport)
// ============================================================

import type { Sport } from "@/lib/drillData";

export type LandscapeType =
  | "football"
  | "soccer"
  | "basketball"
  | "tennis"
  | "hockey"
  | "track"
  | "lacrosse"
  | "rugby"
  | "baseball"
  | "turf";

export const SPORT_TO_LANDSCAPE: Record<Sport, LandscapeType> = {
  "All Sports": "turf",
  Football: "football",
  Soccer: "soccer",
  Basketball: "basketball",
  Tennis: "tennis",
  Hockey: "hockey",
  "Track & Field": "track",
  Lacrosse: "lacrosse",
  Rugby: "rugby",
  Baseball: "baseball",
};

export const LANDSCAPE_LABELS: Record<LandscapeType, string> = {
  football: "Football Field",
  soccer: "Soccer Pitch",
  basketball: "Basketball Court",
  tennis: "Tennis Court",
  hockey: "Hockey Rink",
  track: "Track & Field",
  lacrosse: "Lacrosse Field",
  rugby: "Rugby Pitch",
  baseball: "Baseball Diamond",
  turf: "Multi-Sport Turf",
};

export const LANDSCAPE_COLORS: Record<LandscapeType, { surface: string; lines: string; accent: string; label: string }> = {
  football: { surface: "#1a3a1a", lines: "rgba(255,255,255,0.55)", accent: "#FFD700", label: "#FFD700" },
  soccer: { surface: "#1b3d1b", lines: "rgba(255,255,255,0.5)", accent: "#FFFFFF", label: "#AAFF00" },
  basketball: { surface: "#7B3F00", lines: "rgba(255,255,255,0.7)", accent: "#FF6B00", label: "#FF6B00" },
  tennis: { surface: "#2255AA", lines: "rgba(255,255,255,0.8)", accent: "#FFFFFF", label: "#AAFF00" },
  hockey: { surface: "#c8e8f8", lines: "rgba(0,50,150,0.85)", accent: "#CC0000", label: "#003296" },
  track: { surface: "#8B3A1A", lines: "rgba(255,255,255,0.6)", accent: "#AAFF00", label: "#AAFF00" },
  lacrosse: { surface: "#1a3a1a", lines: "rgba(255,255,255,0.5)", accent: "#FFFFFF", label: "#AAFF00" },
  rugby: { surface: "#1b3d1b", lines: "rgba(255,255,255,0.5)", accent: "#FFD700", label: "#FFD700" },
  baseball: { surface: "#3B2507", lines: "rgba(255,255,255,0.5)", accent: "#FFFFFF", label: "#AAFF00" },
  turf: { surface: "#162b16", lines: "rgba(170,255,0,0.12)", accent: "#AAFF00", label: "#AAFF00" },
};

const W = 800;
const H = 520;

interface FieldLandscapeProps {
  landscape: LandscapeType;
  opacity?: number;
}

export default function FieldLandscape({ landscape, opacity = 1 }: FieldLandscapeProps) {
  const colors = LANDSCAPE_COLORS[landscape];

  return (
    <g opacity={opacity}>
      {/* Surface fill */}
      <rect width={W} height={H} fill={colors.surface} />

      {landscape === "football" && <FootballField colors={colors} />}
      {landscape === "soccer" && <SoccerPitch colors={colors} />}
      {landscape === "basketball" && <BasketballCourt colors={colors} />}
      {landscape === "tennis" && <TennisCourt colors={colors} />}
      {landscape === "hockey" && <HockeyRink colors={colors} />}
      {landscape === "track" && <TrackField colors={colors} />}
      {landscape === "lacrosse" && <LacrosseField colors={colors} />}
      {landscape === "rugby" && <RugbyPitch colors={colors} />}
      {landscape === "baseball" && <BaseballDiamond colors={colors} />}
      {landscape === "turf" && <GenericTurf colors={colors} />}

      {/* Landscape label */}
      <g>
        <rect x={W - 130} y={H - 26} width={122} height={18} rx="3"
          fill="rgba(0,0,0,0.55)" />
        <text x={W - 69} y={H - 13}
          fill={colors.label} fontSize="10"
          fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
          textAnchor="middle" letterSpacing="0.08em" opacity="0.9">
          {LANDSCAPE_LABELS[landscape].toUpperCase()}
        </text>
      </g>
    </g>
  );
}

// -- FOOTBALL FIELD ------------------------------------------
function FootballField({ colors }: { colors: typeof LANDSCAPE_COLORS.football }) {
  const lc = colors.lines;
  // Alternating dark/light yard stripes
  const stripes = [];
  for (let i = 0; i < 10; i++) {
    stripes.push(
      <rect key={i} x={40 + i * 72} y={30} width={72} height={H - 60}
        fill={i % 2 === 0 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.04)"} />
    );
  }
  // Yard lines every 72px
  const yardLines = [];
  for (let i = 0; i <= 10; i++) {
    const x = 40 + i * 72;
    yardLines.push(
      <line key={i} x1={x} y1={30} x2={x} y2={H - 30}
        stroke={lc} strokeWidth={i === 0 || i === 10 ? 2.5 : 1.5} />
    );
    if (i > 0 && i < 10) {
      const yardNum = i <= 5 ? i * 10 : (10 - i) * 10;
      yardLines.push(
        <text key={`n-${i}`} x={x} y={H / 2}
          fill={lc} fontSize="22" fontFamily="Barlow Condensed, sans-serif"
          fontWeight="800" textAnchor="middle" opacity="0.25" letterSpacing="0.05em">
          {yardNum}
        </text>
      );
    }
  }
  // Hash marks
  const hashes = [];
  for (let i = 1; i < 10; i++) {
    const x = 40 + i * 72;
    for (let y = 50; y < H - 40; y += 20) {
      hashes.push(
        <line key={`h-${i}-${y}`} x1={x - 6} y1={y} x2={x + 6} y2={y}
          stroke={lc} strokeWidth="1" opacity="0.4" />
      );
    }
  }
  // End zones
  return (
    <>
      {stripes}
      <rect x={40} y={30} width={72} height={H - 60} fill="rgba(0,0,0,0.25)" />
      <rect x={W - 112} y={30} width={72} height={H - 60} fill="rgba(0,0,0,0.25)" />
      <text x={76} y={H / 2 + 8} fill={colors.accent} fontSize="18"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="900"
        textAnchor="middle" opacity="0.5" letterSpacing="0.15em">END ZONE</text>
      <text x={W - 76} y={H / 2 + 8} fill={colors.accent} fontSize="18"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="900"
        textAnchor="middle" opacity="0.5" letterSpacing="0.15em">END ZONE</text>
      {yardLines}
      {hashes}
      {/* Goal posts */}
      <line x1={40} y1={H / 2 - 60} x2={40} y2={H / 2 + 60} stroke={colors.accent} strokeWidth="3" opacity="0.6" />
      <line x1={40} y1={H / 2} x2={10} y2={H / 2} stroke={colors.accent} strokeWidth="3" opacity="0.6" />
      <line x1={W - 40} y1={H / 2 - 60} x2={W - 40} y2={H / 2 + 60} stroke={colors.accent} strokeWidth="3" opacity="0.6" />
      <line x1={W - 40} y1={H / 2} x2={W - 10} y2={H / 2} stroke={colors.accent} strokeWidth="3" opacity="0.6" />
      {/* Sidelines */}
      <rect x={40} y={30} width={W - 80} height={H - 60}
        fill="none" stroke={lc} strokeWidth="2.5" />
    </>
  );
}

// -- SOCCER PITCH --------------------------------------------
function SoccerPitch({ colors }: { colors: typeof LANDSCAPE_COLORS.soccer }) {
  const lc = colors.lines;
  // Alternating grass stripes
  const stripes = [];
  for (let i = 0; i < 8; i++) {
    stripes.push(
      <rect key={i} x={0} y={i * (H / 8)} width={W} height={H / 8}
        fill={i % 2 === 0 ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.04)"} />
    );
  }
  return (
    <>
      {stripes}
      {/* Outer boundary */}
      <rect x={30} y={25} width={W - 60} height={H - 50}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Center line */}
      <line x1={W / 2} y1={25} x2={W / 2} y2={H - 25} stroke={lc} strokeWidth="2" />
      {/* Center circle */}
      <circle cx={W / 2} cy={H / 2} r={70} fill="none" stroke={lc} strokeWidth="2" />
      <circle cx={W / 2} cy={H / 2} r={5} fill={lc} opacity="0.8" />
      {/* Penalty areas */}
      <rect x={30} y={H / 2 - 110} width={130} height={220}
        fill="none" stroke={lc} strokeWidth="2" />
      <rect x={W - 160} y={H / 2 - 110} width={130} height={220}
        fill="none" stroke={lc} strokeWidth="2" />
      {/* Goal areas (6-yard box) */}
      <rect x={30} y={H / 2 - 55} width={55} height={110}
        fill="none" stroke={lc} strokeWidth="1.5" />
      <rect x={W - 85} y={H / 2 - 55} width={55} height={110}
        fill="none" stroke={lc} strokeWidth="1.5" />
      {/* Goals */}
      <rect x={10} y={H / 2 - 35} width={20} height={70}
        fill="none" stroke={lc} strokeWidth="2.5" />
      <rect x={W - 30} y={H / 2 - 35} width={20} height={70}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Penalty spots */}
      <circle cx={150} cy={H / 2} r={4} fill={lc} opacity="0.7" />
      <circle cx={W - 150} cy={H / 2} r={4} fill={lc} opacity="0.7" />
      {/* Penalty arcs */}
      <path d={`M 160 ${H / 2 - 60} A 70 70 0 0 1 160 ${H / 2 + 60}`}
        fill="none" stroke={lc} strokeWidth="2" />
      <path d={`M ${W - 160} ${H / 2 - 60} A 70 70 0 0 0 ${W - 160} ${H / 2 + 60}`}
        fill="none" stroke={lc} strokeWidth="2" />
      {/* Corner arcs */}
      <path d="M 30 45 A 20 20 0 0 1 50 25" fill="none" stroke={lc} strokeWidth="1.5" />
      <path d={`M ${W - 30} 45 A 20 20 0 0 0 ${W - 50} 25`} fill="none" stroke={lc} strokeWidth="1.5" />
      <path d={`M 30 ${H - 45} A 20 20 0 0 0 50 ${H - 25}`} fill="none" stroke={lc} strokeWidth="1.5" />
      <path d={`M ${W - 30} ${H - 45} A 20 20 0 0 1 ${W - 50} ${H - 25}`} fill="none" stroke={lc} strokeWidth="1.5" />
    </>
  );
}

// -- BASKETBALL COURT ----------------------------------------
function BasketballCourt({ colors }: { colors: typeof LANDSCAPE_COLORS.basketball }) {
  const lc = colors.lines;
  // Wood grain stripes
  const grains = [];
  for (let i = 0; i < 26; i++) {
    grains.push(
      <rect key={i} x={0} y={i * 20} width={W} height={10}
        fill={i % 2 === 0 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.04)"} />
    );
  }
  return (
    <>
      {grains}
      {/* Court boundary */}
      <rect x={30} y={25} width={W - 60} height={H - 50}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Center line */}
      <line x1={W / 2} y1={25} x2={W / 2} y2={H - 25} stroke={lc} strokeWidth="2" />
      {/* Center circle */}
      <circle cx={W / 2} cy={H / 2} r={60} fill="none" stroke={lc} strokeWidth="2" />
      <circle cx={W / 2} cy={H / 2} r={6} fill={lc} opacity="0.7" />
      {/* Left 3-point arc */}
      <path d={`M 30 ${H / 2 - 140} A 220 220 0 0 1 30 ${H / 2 + 140}`}
        fill="none" stroke={lc} strokeWidth="2" />
      <line x1={30} y1={H / 2 - 140} x2={190} y2={H / 2 - 140} stroke={lc} strokeWidth="2" />
      <line x1={30} y1={H / 2 + 140} x2={190} y2={H / 2 + 140} stroke={lc} strokeWidth="2" />
      {/* Right 3-point arc */}
      <path d={`M ${W - 30} ${H / 2 - 140} A 220 220 0 0 0 ${W - 30} ${H / 2 + 140}`}
        fill="none" stroke={lc} strokeWidth="2" />
      <line x1={W - 30} y1={H / 2 - 140} x2={W - 190} y2={H / 2 - 140} stroke={lc} strokeWidth="2" />
      <line x1={W - 30} y1={H / 2 + 140} x2={W - 190} y2={H / 2 + 140} stroke={lc} strokeWidth="2" />
      {/* Left paint (key) */}
      <rect x={30} y={H / 2 - 80} width={160} height={160}
        fill="rgba(255,100,0,0.12)" stroke={lc} strokeWidth="2" />
      {/* Right paint */}
      <rect x={W - 190} y={H / 2 - 80} width={160} height={160}
        fill="rgba(255,100,0,0.12)" stroke={lc} strokeWidth="2" />
      {/* Left free throw circle */}
      <circle cx={190} cy={H / 2} r={60} fill="none" stroke={lc} strokeWidth="2" strokeDasharray="8 6" />
      {/* Right free throw circle */}
      <circle cx={W - 190} cy={H / 2} r={60} fill="none" stroke={lc} strokeWidth="2" strokeDasharray="8 6" />
      {/* Left basket */}
      <circle cx={70} cy={H / 2} r={18} fill="none" stroke={colors.accent} strokeWidth="2.5" opacity="0.8" />
      <line x1={30} y1={H / 2} x2={52} y2={H / 2} stroke={colors.accent} strokeWidth="3" opacity="0.8" />
      {/* Right basket */}
      <circle cx={W - 70} cy={H / 2} r={18} fill="none" stroke={colors.accent} strokeWidth="2.5" opacity="0.8" />
      <line x1={W - 30} y1={H / 2} x2={W - 52} y2={H / 2} stroke={colors.accent} strokeWidth="3" opacity="0.8" />
      {/* Restricted area arcs */}
      <path d={`M 52 ${H / 2 - 40} A 40 40 0 0 1 52 ${H / 2 + 40}`}
        fill="none" stroke={lc} strokeWidth="1.5" opacity="0.6" />
      <path d={`M ${W - 52} ${H / 2 - 40} A 40 40 0 0 0 ${W - 52} ${H / 2 + 40}`}
        fill="none" stroke={lc} strokeWidth="1.5" opacity="0.6" />
    </>
  );
}

// -- TENNIS COURT --------------------------------------------
function TennisCourt({ colors }: { colors: typeof LANDSCAPE_COLORS.tennis }) {
  const lc = colors.lines;
  return (
    <>
      {/* Net shadow */}
      <rect x={0} y={H / 2 - 4} width={W} height={8}
        fill="rgba(0,0,0,0.15)" />
      {/* Court boundary */}
      <rect x={40} y={30} width={W - 80} height={H - 60}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Service boxes */}
      <line x1={40} y1={H / 2} x2={W - 40} y2={H / 2} stroke={lc} strokeWidth="2" />
      <line x1={W / 2} y1={30} x2={W / 2} y2={H - 30} stroke={lc} strokeWidth="2" />
      {/* Service lines */}
      <line x1={40} y1={H / 2 - 100} x2={W - 40} y2={H / 2 - 100} stroke={lc} strokeWidth="2" />
      <line x1={40} y1={H / 2 + 100} x2={W - 40} y2={H / 2 + 100} stroke={lc} strokeWidth="2" />
      {/* Singles sidelines */}
      <line x1={80} y1={30} x2={80} y2={H - 30} stroke={lc} strokeWidth="1.5" />
      <line x1={W - 80} y1={30} x2={W - 80} y2={H - 30} stroke={lc} strokeWidth="1.5" />
      {/* Net */}
      <line x1={40} y1={H / 2} x2={W - 40} y2={H / 2}
        stroke={lc} strokeWidth="4" opacity="0.9" />
      {/* Net posts */}
      <circle cx={40} cy={H / 2} r={5} fill={lc} opacity="0.8" />
      <circle cx={W - 40} cy={H / 2} r={5} fill={lc} opacity="0.8" />
      {/* Center service marks */}
      <line x1={W / 2 - 5} y1={H / 2 - 100} x2={W / 2 + 5} y2={H / 2 - 100}
        stroke={lc} strokeWidth="2" />
      <line x1={W / 2 - 5} y1={H / 2 + 100} x2={W / 2 + 5} y2={H / 2 + 100}
        stroke={lc} strokeWidth="2" />
      {/* Baseline center marks */}
      <line x1={W / 2} y1={30} x2={W / 2} y2={45} stroke={lc} strokeWidth="2" />
      <line x1={W / 2} y1={H - 30} x2={W / 2} y2={H - 45} stroke={lc} strokeWidth="2" />
      {/* Court labels */}
      <text x={W / 4} y={H / 2 - 120} fill={lc} fontSize="11"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" opacity="0.4" letterSpacing="0.1em">DEUCE</text>
      <text x={3 * W / 4} y={H / 2 - 120} fill={lc} fontSize="11"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700"
        textAnchor="middle" opacity="0.4" letterSpacing="0.1em">AD</text>
    </>
  );
}

// -- HOCKEY RINK ---------------------------------------------
function HockeyRink({ colors }: { colors: typeof LANDSCAPE_COLORS.hockey }) {
  const lc = colors.lines;
  return (
    <>
      {/* Ice surface */}
      <rect x={0} y={0} width={W} height={H} fill="#d4eef8" />
      {/* Rink rounded rectangle */}
      <rect x={20} y={20} width={W - 40} height={H - 40} rx="80" ry="60"
        fill="#e8f4fc" stroke={lc} strokeWidth="3" />
      {/* Center red line */}
      <line x1={W / 2} y1={20} x2={W / 2} y2={H - 20}
        stroke="#CC0000" strokeWidth="4" opacity="0.8" />
      {/* Blue lines */}
      <line x1={W * 0.3} y1={20} x2={W * 0.3} y2={H - 20}
        stroke="#003296" strokeWidth="3.5" opacity="0.8" />
      <line x1={W * 0.7} y1={20} x2={W * 0.7} y2={H - 20}
        stroke="#003296" strokeWidth="3.5" opacity="0.8" />
      {/* Center circle */}
      <circle cx={W / 2} cy={H / 2} r={70}
        fill="none" stroke="#CC0000" strokeWidth="2.5" opacity="0.7" />
      <circle cx={W / 2} cy={H / 2} r={5} fill="#CC0000" opacity="0.8" />
      {/* Face-off circles */}
      <circle cx={160} cy={160} r={55} fill="none" stroke="#CC0000" strokeWidth="2" opacity="0.6" />
      <circle cx={160} cy={H - 160} r={55} fill="none" stroke="#CC0000" strokeWidth="2" opacity="0.6" />
      <circle cx={W - 160} cy={160} r={55} fill="none" stroke="#CC0000" strokeWidth="2" opacity="0.6" />
      <circle cx={W - 160} cy={H - 160} r={55} fill="none" stroke="#CC0000" strokeWidth="2" opacity="0.6" />
      {/* Face-off dots */}
      <circle cx={160} cy={160} r={5} fill="#CC0000" opacity="0.7" />
      <circle cx={160} cy={H - 160} r={5} fill="#CC0000" opacity="0.7" />
      <circle cx={W - 160} cy={160} r={5} fill="#CC0000" opacity="0.7" />
      <circle cx={W - 160} cy={H - 160} r={5} fill="#CC0000" opacity="0.7" />
      {/* Goal creases */}
      <path d={`M 70 ${H / 2 - 45} A 50 50 0 0 1 70 ${H / 2 + 45}`}
        fill="rgba(0,50,150,0.15)" stroke="#003296" strokeWidth="2.5" />
      <path d={`M ${W - 70} ${H / 2 - 45} A 50 50 0 0 0 ${W - 70} ${H / 2 + 45}`}
        fill="rgba(0,50,150,0.15)" stroke="#003296" strokeWidth="2.5" />
      {/* Goals */}
      <rect x={20} y={H / 2 - 30} width={30} height={60}
        fill="none" stroke="#CC0000" strokeWidth="3" opacity="0.8" />
      <rect x={W - 50} y={H / 2 - 30} width={30} height={60}
        fill="none" stroke="#CC0000" strokeWidth="3" opacity="0.8" />
      {/* Neutral zone dots */}
      <circle cx={W / 2 - 80} cy={H / 2} r={4} fill="#CC0000" opacity="0.6" />
      <circle cx={W / 2 + 80} cy={H / 2} r={4} fill="#CC0000" opacity="0.6" />
    </>
  );
}

// -- TRACK & FIELD -------------------------------------------
function TrackField({ colors }: { colors: typeof LANDSCAPE_COLORS.track }) {
  const lc = colors.lines;
  return (
    <>
      {/* Infield grass */}
      <ellipse cx={W / 2} cy={H / 2} rx={280} ry={180} fill="#1a3a1a" />
      {/* Track lanes (8 lanes) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((lane) => (
        <ellipse key={lane}
          cx={W / 2} cy={H / 2}
          rx={290 + lane * 30} ry={190 + lane * 20}
          fill="none" stroke={lc} strokeWidth="1.5" opacity="0.5" />
      ))}
      {/* Outer track boundary */}
      <ellipse cx={W / 2} cy={H / 2} rx={530} ry={230}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Start/finish line */}
      <line x1={W / 2 - 50} y1={H / 2 - 230} x2={W / 2 + 50} y2={H / 2 - 230}
        stroke={lc} strokeWidth="3" />
      {/* Stagger lines */}
      {[1, 2, 3, 4, 5, 6, 7].map((lane) => (
        <line key={lane}
          x1={W / 2 - 50 + lane * 8} y1={H / 2 - 230 + lane * 12}
          x2={W / 2 + 50 + lane * 8} y2={H / 2 - 230 + lane * 12}
          stroke={lc} strokeWidth="1.5" opacity="0.5" />
      ))}
      {/* Infield markings */}
      <line x1={W / 2 - 200} y1={H / 2} x2={W / 2 + 200} y2={H / 2}
        stroke={lc} strokeWidth="1.5" opacity="0.3" strokeDasharray="8 4" />
      <circle cx={W / 2} cy={H / 2} r={15} fill="none" stroke={lc} strokeWidth="1.5" opacity="0.3" />
      {/* Lane numbers */}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((lane) => (
        <text key={lane}
          x={W / 2} y={H / 2 - 195 - (lane - 1) * 20}
          fill={lc} fontSize="9" fontFamily="Barlow Condensed, sans-serif"
          fontWeight="700" textAnchor="middle" opacity="0.5">
          {lane}
        </text>
      ))}
    </>
  );
}

// -- LACROSSE FIELD ------------------------------------------
function LacrosseField({ colors }: { colors: typeof LANDSCAPE_COLORS.lacrosse }) {
  const lc = colors.lines;
  const stripes = [];
  for (let i = 0; i < 8; i++) {
    stripes.push(
      <rect key={i} x={0} y={i * (H / 8)} width={W} height={H / 8}
        fill={i % 2 === 0 ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.04)"} />
    );
  }
  return (
    <>
      {stripes}
      <rect x={30} y={25} width={W - 60} height={H - 50}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Center line */}
      <line x1={W / 2} y1={25} x2={W / 2} y2={H - 25} stroke={lc} strokeWidth="2" />
      {/* Center circle */}
      <circle cx={W / 2} cy={H / 2} r={50} fill="none" stroke={lc} strokeWidth="2" />
      {/* Crease circles */}
      <circle cx={120} cy={H / 2} r={70} fill="rgba(255,255,255,0.04)" stroke={lc} strokeWidth="2" />
      <circle cx={W - 120} cy={H / 2} r={70} fill="rgba(255,255,255,0.04)" stroke={lc} strokeWidth="2" />
      {/* Goals */}
      <rect x={30} y={H / 2 - 25} width={30} height={50}
        fill="none" stroke={lc} strokeWidth="2.5" />
      <rect x={W - 60} y={H / 2 - 25} width={30} height={50}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Wing areas */}
      <line x1={W / 2 - 100} y1={25} x2={W / 2 - 100} y2={H - 25}
        stroke={lc} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" />
      <line x1={W / 2 + 100} y1={25} x2={W / 2 + 100} y2={H - 25}
        stroke={lc} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" />
    </>
  );
}

// -- RUGBY PITCH ---------------------------------------------
function RugbyPitch({ colors }: { colors: typeof LANDSCAPE_COLORS.rugby }) {
  const lc = colors.lines;
  const stripes = [];
  for (let i = 0; i < 10; i++) {
    stripes.push(
      <rect key={i} x={i * 72 + 40} y={25} width={72} height={H - 50}
        fill={i % 2 === 0 ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.04)"} />
    );
  }
  return (
    <>
      {stripes}
      <rect x={40} y={25} width={W - 80} height={H - 50}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Try lines */}
      <line x1={110} y1={25} x2={110} y2={H - 25} stroke={lc} strokeWidth="2.5" />
      <line x1={W - 110} y1={25} x2={W - 110} y2={H - 25} stroke={lc} strokeWidth="2.5" />
      {/* 22m lines */}
      <line x1={200} y1={25} x2={200} y2={H - 25} stroke={lc} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.6" />
      <line x1={W - 200} y1={25} x2={W - 200} y2={H - 25} stroke={lc} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.6" />
      {/* Halfway */}
      <line x1={W / 2} y1={25} x2={W / 2} y2={H - 25} stroke={lc} strokeWidth="2" />
      {/* 10m lines */}
      <line x1={W / 2 - 72} y1={25} x2={W / 2 - 72} y2={H - 25}
        stroke={lc} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />
      <line x1={W / 2 + 72} y1={25} x2={W / 2 + 72} y2={H - 25}
        stroke={lc} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />
      {/* H-posts */}
      <line x1={40} y1={H / 2 - 60} x2={40} y2={H / 2 + 60} stroke={colors.accent} strokeWidth="3" opacity="0.7" />
      <line x1={40} y1={H / 2 - 60} x2={20} y2={H / 2 - 60} stroke={colors.accent} strokeWidth="2.5" opacity="0.7" />
      <line x1={40} y1={H / 2 + 60} x2={20} y2={H / 2 + 60} stroke={colors.accent} strokeWidth="2.5" opacity="0.7" />
      <line x1={W - 40} y1={H / 2 - 60} x2={W - 40} y2={H / 2 + 60} stroke={colors.accent} strokeWidth="3" opacity="0.7" />
      <line x1={W - 40} y1={H / 2 - 60} x2={W - 20} y2={H / 2 - 60} stroke={colors.accent} strokeWidth="2.5" opacity="0.7" />
      <line x1={W - 40} y1={H / 2 + 60} x2={W - 20} y2={H / 2 + 60} stroke={colors.accent} strokeWidth="2.5" opacity="0.7" />
      {/* In-goal areas */}
      <rect x={40} y={25} width={70} height={H - 50}
        fill="rgba(255,215,0,0.06)" />
      <rect x={W - 110} y={25} width={70} height={H - 50}
        fill="rgba(255,215,0,0.06)" />
    </>
  );
}

// -- BASEBALL DIAMOND ----------------------------------------
function BaseballDiamond({ colors }: { colors: typeof LANDSCAPE_COLORS.baseball }) {
  const lc = colors.lines;
  const cx = W * 0.5;
  const cy = H * 0.6;
  const r = 160;
  return (
    <>
      {/* Outfield grass */}
      <path d={`M ${cx} ${cy} L ${cx - 320} ${cy - 200} A 380 380 0 0 1 ${cx + 320} ${cy - 200} Z`}
        fill="#1a3a1a" />
      {/* Infield dirt */}
      <path d={`M ${cx} ${cy} L ${cx - r} ${cy - r * 0.7} L ${cx} ${cy - r * 1.4} L ${cx + r} ${cy - r * 0.7} Z`}
        fill="#5a3510" />
      {/* Foul lines */}
      <line x1={cx} y1={cy} x2={cx - 350} y2={cy - 220}
        stroke={lc} strokeWidth="2" opacity="0.7" />
      <line x1={cx} y1={cy} x2={cx + 350} y2={cy - 220}
        stroke={lc} strokeWidth="2" opacity="0.7" />
      {/* Diamond */}
      <polygon
        points={`${cx},${cy} ${cx - r},${cy - r * 0.7} ${cx},${cy - r * 1.4} ${cx + r},${cy - r * 0.7}`}
        fill="none" stroke={lc} strokeWidth="2.5" />
      {/* Bases */}
      <rect x={cx - 12} y={cy - 12} width={24} height={24} fill="white" rx="2" opacity="0.9" />
      <rect x={cx - r - 12} y={cy - r * 0.7 - 12} width={24} height={24} fill="white" rx="2" opacity="0.9" />
      <rect x={cx - 12} y={cy - r * 1.4 - 12} width={24} height={24} fill="white" rx="2" opacity="0.9" />
      <rect x={cx + r - 12} y={cy - r * 0.7 - 12} width={24} height={24} fill="white" rx="2" opacity="0.9" />
      {/* Pitcher's mound */}
      <circle cx={cx} cy={cy - r * 0.7} r={18} fill="#6b4015" stroke={lc} strokeWidth="1.5" opacity="0.8" />
      {/* Pitcher's rubber */}
      <rect x={cx - 8} y={cy - r * 0.7 - 3} width={16} height={6} fill="white" rx="1" opacity="0.9" />
      {/* Home plate */}
      <polygon points={`${cx},${cy - 14} ${cx - 10},${cy - 5} ${cx - 10},${cy + 5} ${cx + 10},${cy + 5} ${cx + 10},${cy - 5}`}
        fill="white" opacity="0.9" />
      {/* Outfield warning track */}
      <path d={`M ${cx - 300} ${cy - 190} A 350 350 0 0 1 ${cx + 300} ${cy - 190}`}
        fill="none" stroke="#8B5A2B" strokeWidth="12" opacity="0.4" />
      {/* Outfield fence */}
      <path d={`M ${cx - 320} ${cy - 200} A 380 380 0 0 1 ${cx + 320} ${cy - 200}`}
        fill="none" stroke={lc} strokeWidth="2.5" opacity="0.7" />
      {/* Base labels */}
      <text x={cx} y={cy + 28} fill={lc} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700" textAnchor="middle" opacity="0.5">HOME</text>
      <text x={cx - r - 16} y={cy - r * 0.7 - 18} fill={lc} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700" textAnchor="middle" opacity="0.5">3B</text>
      <text x={cx} y={cy - r * 1.4 - 18} fill={lc} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700" textAnchor="middle" opacity="0.5">2B</text>
      <text x={cx + r + 16} y={cy - r * 0.7 - 18} fill={lc} fontSize="9"
        fontFamily="Barlow Condensed, sans-serif" fontWeight="700" textAnchor="middle" opacity="0.5">1B</text>
    </>
  );
}

// -- GENERIC TURF --------------------------------------------
function GenericTurf({ colors }: { colors: typeof LANDSCAPE_COLORS.turf }) {
  const lc = colors.lines;
  const stripes = [];
  for (let i = 0; i < 13; i++) {
    stripes.push(
      <rect key={i} x={0} y={i * 40} width={W} height={40}
        fill={i % 2 === 0 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.04)"} />
    );
  }
  const gridLines = [];
  for (let x = 40; x < W; x += 80) {
    gridLines.push(
      <line key={`v-${x}`} x1={x} y1={20} x2={x} y2={H - 20}
        stroke={lc} strokeWidth="0.8" />
    );
  }
  for (let y = 40; y < H; y += 80) {
    gridLines.push(
      <line key={`h-${y}`} x1={20} y1={y} x2={W - 20} y2={y}
        stroke={lc} strokeWidth="0.8" />
    );
  }
  return (
    <>
      {stripes}
      {gridLines}
      <rect x={20} y={20} width={W - 40} height={H - 40}
        fill="none" stroke={lc} strokeWidth="2" />
      <line x1={W / 2} y1={20} x2={W / 2} y2={H - 20} stroke={lc} strokeWidth="1.5" />
      <line x1={20} y1={H / 2} x2={W - 20} y2={H / 2} stroke={lc} strokeWidth="1.5" />
      <circle cx={W / 2} cy={H / 2} r={60} fill="none" stroke={lc} strokeWidth="1.5" />
    </>
  );
}
