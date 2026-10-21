// DayNightToggle — Animated Day/Night pill switch for the field canvas
// Renders a compact toggle with animated sun/moon icons and sky gradient transitions

import { motion, AnimatePresence } from "framer-motion";

interface DayNightToggleProps {
  isDay: boolean;
  onChange: (isDay: boolean) => void;
}

export default function DayNightToggle({ isDay, onChange }: DayNightToggleProps) {
  return (
    <button
      onClick={() => onChange(!isDay)}
      className="relative flex items-center gap-0 rounded-full overflow-hidden select-none focus:outline-none"
      style={{
        width: 80,
        height: 32,
        background: isDay
          ? "linear-gradient(135deg, #87CEEB 0%, #FDB813 100%)"
          : "linear-gradient(135deg, #0a0d2e 0%, #1a1040 100%)",
        border: isDay
          ? "1.5px solid rgba(253,184,19,0.6)"
          : "1.5px solid rgba(100,120,255,0.4)",
        boxShadow: isDay
          ? "0 0 16px rgba(253,184,19,0.45), inset 0 1px 0 rgba(255,255,255,0.3)"
          : "0 0 16px rgba(80,60,200,0.35), inset 0 1px 0 rgba(255,255,255,0.05)",
        transition: "background 0.6s ease, border-color 0.6s ease, box-shadow 0.6s ease",
        cursor: "pointer",
      }}
      title={isDay ? "Switch to Night" : "Switch to Day"}
    >
      {/* Stars (night only) */}
      <AnimatePresence>
        {!isDay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 pointer-events-none"
          >
            {[
              { x: 12, y: 7, r: 1.2 },
              { x: 22, y: 14, r: 0.8 },
              { x: 16, y: 20, r: 1 },
              { x: 30, y: 9, r: 0.7 },
            ].map((star, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  left: star.x,
                  top: star.y,
                  width: star.r * 2,
                  height: star.r * 2,
                  opacity: 0.8,
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clouds (day only) */}
      <AnimatePresence>
        {isDay && (
          <motion.div
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.4 }}
            className="absolute pointer-events-none"
            style={{ left: 6, top: 10 }}
          >
            <div
              className="rounded-full bg-white"
              style={{ width: 18, height: 8, opacity: 0.55 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sliding thumb — Sun or Moon */}
      <motion.div
        layout
        animate={{ x: isDay ? 48 : 4 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        className="absolute flex items-center justify-center rounded-full"
        style={{
          width: 26,
          height: 26,
          top: 2,
          background: isDay
            ? "radial-gradient(circle at 40% 35%, #FFE066, #FDB813)"
            : "radial-gradient(circle at 60% 40%, #E8E8F0, #C0C8E8)",
          boxShadow: isDay
            ? "0 0 10px rgba(253,184,19,0.8), 0 2px 6px rgba(0,0,0,0.2)"
            : "0 0 8px rgba(180,190,255,0.5), 0 2px 6px rgba(0,0,0,0.4)",
        }}
      >
        {isDay ? (
          // Sun rays
          <svg width="26" height="26" viewBox="0 0 26 26">
            <circle cx="13" cy="13" r="6" fill="#FDB813" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 13 + 7.5 * Math.cos(rad);
              const y1 = 13 + 7.5 * Math.sin(rad);
              const x2 = 13 + 10 * Math.cos(rad);
              const y2 = 13 + 10 * Math.sin(rad);
              return (
                <line
                  key={i}
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="#FFE066"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        ) : (
          // Moon crescent
          <svg width="26" height="26" viewBox="0 0 26 26">
            <path
              d="M14 7 C10 7, 7 10, 7 13 C7 16, 10 19, 14 19 C11 17.5, 9.5 15.5, 9.5 13 C9.5 10.5, 11 8.5, 14 7Z"
              fill="#C0C8E8"
            />
            <circle cx="14" cy="13" r="5.5" fill="#D8DCEF" />
            <circle cx="16" cy="11" r="5" fill="#1a1040" />
          </svg>
        )}
      </motion.div>

      {/* Label */}
      <span
        className="absolute text-[8px] font-black tracking-widest pointer-events-none"
        style={{
          left: isDay ? 6 : "auto",
          right: isDay ? "auto" : 6,
          top: "50%",
          transform: "translateY(-50%)",
          color: isDay ? "rgba(255,255,255,0.85)" : "rgba(180,200,255,0.7)",
          fontFamily: "Barlow Condensed, sans-serif",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          transition: "all 0.3s ease",
        }}
      >
        {isDay ? "DAY" : "NIGHT"}
      </span>
    </button>
  );
}
