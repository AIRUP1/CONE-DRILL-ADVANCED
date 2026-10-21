// ============================================================
// LightingControl -- Field Lighting Adjustment Panel
// Modes: Day . Dusk . Stadium . Night
// Controls: Brightness, Contrast, Ambient Color, Glow Intensity
// ============================================================

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Zap, Sunset, SunDim, ChevronDown } from "lucide-react";

export type LightingMode = "day" | "dusk" | "stadium" | "night";

export interface LightingConfig {
  mode: LightingMode;
  brightness: number;       // 0-200 (100 = normal)
  contrast: number;         // 50-150
  ambientColor: string;     // CSS color overlay
  ambientOpacity: number;   // 0-0.6
  glowIntensity: number;    // 0-3
  shadowIntensity: number;  // 0-1
}

export const LIGHTING_PRESETS: Record<LightingMode, LightingConfig> = {
  day: {
    mode: "day",
    brightness: 110,
    contrast: 100,
    ambientColor: "#ffffff",
    ambientOpacity: 0,
    glowIntensity: 0.6,
    shadowIntensity: 0.2,
  },
  dusk: {
    mode: "dusk",
    brightness: 80,
    contrast: 105,
    ambientColor: "#ff6b35",
    ambientOpacity: 0.18,
    glowIntensity: 1.4,
    shadowIntensity: 0.5,
  },
  stadium: {
    mode: "stadium",
    brightness: 95,
    contrast: 115,
    ambientColor: "#ffe066",
    ambientOpacity: 0.10,
    glowIntensity: 2.0,
    shadowIntensity: 0.7,
  },
  night: {
    mode: "night",
    brightness: 55,
    contrast: 120,
    ambientColor: "#1a1a4e",
    ambientOpacity: 0.38,
    glowIntensity: 2.8,
    shadowIntensity: 0.9,
  },
};

const MODE_META: Record<LightingMode, { label: string; icon: React.ReactNode; accent: string; desc: string }> = {
  day:     { label: "Day",     icon: <Sun size={14} />,     accent: "#FFD700", desc: "Bright natural sunlight" },
  dusk:    { label: "Dusk",    icon: <SunDim size={14} />,  accent: "#FF6B35", desc: "Golden hour warmth" },
  stadium: { label: "Stadium", icon: <Zap size={14} />,     accent: "#FFE066", desc: "Floodlit arena glow" },
  night:   { label: "Night",   icon: <Moon size={14} />,    accent: "#7C9EFF", desc: "Dark with neon accents" },
};

interface LightingControlProps {
  config: LightingConfig;
  onChange: (config: LightingConfig) => void;
}

export default function LightingControl({ config, onChange }: LightingControlProps) {
  const [open, setOpen] = useState(false);

  const setMode = (mode: LightingMode) => {
    onChange(LIGHTING_PRESETS[mode]);
  };

  const updateField = (field: keyof LightingConfig, value: number) => {
    onChange({ ...config, [field]: value });
  };

  const meta = MODE_META[config.mode];

  return (
    <div className="relative">
      {/* Trigger button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-all"
        style={{
          fontFamily: "Barlow Condensed, sans-serif",
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          background: open ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)",
          border: `1px solid ${open ? meta.accent : "rgba(255,255,255,0.12)"}`,
          color: open ? meta.accent : "rgba(255,255,255,0.7)",
          boxShadow: open ? `0 0 12px ${meta.accent}40` : "none",
        }}
      >
        <span style={{ color: meta.accent }}>{meta.icon}</span>
        <span>{meta.label}</span>
        <ChevronDown
          size={10}
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
            opacity: 0.6,
          }}
        />
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full mt-2 z-50 rounded-lg overflow-hidden"
            style={{
              width: 260,
              background: "rgba(10,12,20,0.97)",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 16px 48px rgba(0,0,0,0.7)",
            }}
          >
            {/* Header */}
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
              <span
                className="text-xs font-bold tracking-widest uppercase"
                style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.5)" }}
              >
                Lighting
              </span>
              <span className="text-xs" style={{ color: meta.accent, fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700 }}>
                {meta.desc}
              </span>
            </div>

            {/* Mode presets */}
            <div className="grid grid-cols-4 gap-1 p-3">
              {(Object.keys(LIGHTING_PRESETS) as LightingMode[]).map((mode) => {
                const m = MODE_META[mode];
                const active = config.mode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => setMode(mode)}
                    className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-md transition-all"
                    style={{
                      background: active ? `${m.accent}22` : "rgba(255,255,255,0.04)",
                      border: `1px solid ${active ? m.accent : "rgba(255,255,255,0.08)"}`,
                      color: active ? m.accent : "rgba(255,255,255,0.45)",
                      boxShadow: active ? `0 0 10px ${m.accent}30` : "none",
                    }}
                  >
                    <span style={{ color: active ? m.accent : "rgba(255,255,255,0.4)" }}>{m.icon}</span>
                    <span
                      className="text-[9px] font-bold tracking-wider uppercase"
                      style={{ fontFamily: "Barlow Condensed, sans-serif" }}
                    >
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Fine-tune sliders */}
            <div className="px-4 pb-4 space-y-3" style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 12 }}>
              <SliderRow
                label="Brightness"
                value={config.brightness}
                min={30}
                max={180}
                accent={meta.accent}
                onChange={(v) => updateField("brightness", v)}
                displayValue={`${config.brightness}%`}
              />
              <SliderRow
                label="Contrast"
                value={config.contrast}
                min={60}
                max={150}
                accent={meta.accent}
                onChange={(v) => updateField("contrast", v)}
                displayValue={`${config.contrast}%`}
              />
              <SliderRow
                label="Glow"
                value={config.glowIntensity * 33.3}
                min={0}
                max={100}
                accent={meta.accent}
                onChange={(v) => updateField("glowIntensity", parseFloat((v / 33.3).toFixed(2)))}
                displayValue={config.glowIntensity.toFixed(1) + "x"}
              />
              <SliderRow
                label="Ambient"
                value={config.ambientOpacity * 100 / 0.6}
                min={0}
                max={100}
                accent={meta.accent}
                onChange={(v) => updateField("ambientOpacity", parseFloat((v * 0.6 / 100).toFixed(3)))}
                displayValue={`${Math.round(config.ambientOpacity * 100)}%`}
              />
            </div>

            {/* Reset button */}
            <div className="px-4 pb-3">
              <button
                onClick={() => setMode(config.mode)}
                className="w-full py-1.5 rounded text-[10px] font-bold tracking-widest uppercase transition-all"
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.4)",
                }}
              >
                Reset to Preset
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -- Reusable slider row --------------------------------------
function SliderRow({
  label, value, min, max, accent, onChange, displayValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  accent: string;
  onChange: (v: number) => void;
  displayValue: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center">
        <span
          className="text-[9px] font-bold tracking-widest uppercase"
          style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.4)" }}
        >
          {label}
        </span>
        <span
          className="text-[10px] font-bold"
          style={{ fontFamily: "Barlow Condensed, sans-serif", color: accent }}
        >
          {displayValue}
        </span>
      </div>
      <div className="relative h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.1)" }}>
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all"
          style={{
            width: `${((value - min) / (max - min)) * 100}%`,
            background: `linear-gradient(90deg, ${accent}88, ${accent})`,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          style={{ margin: 0 }}
        />
      </div>
    </div>
  );
}
