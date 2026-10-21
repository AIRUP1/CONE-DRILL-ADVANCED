// ============================================================
// Home -- Cone Drill Builder Application
// Design: Sports Command Center -- Dark Tactical Dashboard
// Features:
//   * Drill Library with sport/search filtering
//   * Full simulation of every drill with animated athlete
//   * Auto-Play All Drills mode
//   * Equipment overlays: Hurdles, Ladder, Bands, Sled, Prowler
//   * Progression System: Beginner -> Elite training plans
//   * Custom Builder mode
// ============================================================

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, RotateCcw, Eye, EyeOff, Tag, Zap,
  Layers, X, Search, Gauge, BookOpen, Hammer,
  SkipForward, SkipBack, ListVideo, ChevronRight, ChevronDown, Menu,
  Dumbbell, TrendingUp, Copy, Check, Video, Film, FolderOpen, Camera, Download, Sparkles, GraduationCap, ShieldCheck, Droplets, Bone, Timer, ShoppingBag, CreditCard, MapPin, Users, UserRound, Trophy
} from "lucide-react";
import DrillCanvas from "@/components/DrillCanvas";
import DrillCard from "@/components/DrillCard";
import DrillStats from "@/components/DrillStats";
import CustomDrillBuilder from "@/components/CustomDrillBuilder";
import MovementLegend from "@/components/MovementLegend";
import DrillOverviewBar from "@/components/DrillOverviewBar";
import EquipmentPanel from "@/components/EquipmentPanel";
import ProgressionSystem from "@/components/ProgressionSystem";
import { DRILLS, ALL_SPORTS, SPORT_COLORS } from "@/lib/drillData";
import type { Drill, Sport, ConePosition } from "@/lib/drillData";
import type { EquipmentType, ProgressionLevel } from "@/lib/equipmentData";
import { EQUIPMENT_CATALOG } from "@/lib/equipmentData";
import { SPORT_TO_LANDSCAPE, LANDSCAPE_LABELS, LANDSCAPE_COLORS, type LandscapeType } from "@/components/FieldLandscape";
import FieldEquipmentPlacer, { EquipmentToolbar, type PlacedEquipment, type FieldEquipmentType } from "@/components/FieldEquipmentPlacer";
import VideoAnalysisStudio from "@/components/VideoAnalysisStudio";
import VideoLibrary from "@/components/VideoLibrary";
import PositionDrillsToolbox from "@/components/PositionDrillsToolbox";
import type { PositionDrill, FootballPosition } from "@/lib/footballPositionDrills";
import LightingControl, { LIGHTING_PRESETS, type LightingConfig } from "@/components/LightingControl";
import DayNightToggle from "@/components/DayNightToggle";
import { encodeShareState, decodeShareState, hasShareParams, clearShareParams } from "@/lib/shareLink";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import NotificationBell from "@/components/NotificationBell";
import MobileRotationBanner from "@/components/MobileRotationBanner";
import MobileSimulatorControls from "@/components/MobileSimulatorControls";
import MobileSimulatorSheet, { type MobileSheetKind } from "@/components/MobileSimulatorSheet";
import { useDeviceOrientation } from "@/hooks/useDeviceOrientation";
import { useSavedDrillSetups, type SavedDrillSetup } from "@/hooks/useSavedDrillSetups";
import { DEFAULT_RUNNER_AVATAR, RUNNER_AVATARS, getRunnerAvatar, type RunnerAvatarId } from "@/lib/runnerAvatars";
import { estimateClipDurationMs, loadRunnerIdentity, saveRunnerIdentity, type RunnerIdentity } from "@/lib/runnerMotion";
import RunnerIdentityEditor from "@/components/RunnerIdentityEditor";

const FIELD_BG =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp/field-bg-b3aan3agvsxKxMDMEwktvy.webp";

type AppMode = "library" | "custom";
type RightPanel = "details" | "equipment" | "progression" | "video" | "library" | "football";
type FloatingPanel = "drills" | "environments" | "equipment" | "details" | "progression" | "video" | "football" | "avatars" | null;

const AUTO_PLAY_DELAY = 1800;

export default function Home() {
  const [, navigate] = useLocation();
  const device = useDeviceOrientation();
  const [appMode, setAppMode] = useState<AppMode>("library");

  // Drill selection
  const [selectedDrill, setSelectedDrill] = useState<Drill | null>(DRILLS[0]);
  const [isPlaying, setIsPlaying] = useState(() => new URLSearchParams(window.location.search).get("play") === "1");
  const [speed, setSpeed] = useState(1);
  const [animKey, setAnimKey] = useState(0);

  // Auto-play
  const [autoPlayAll, setAutoPlayAll] = useState(false);
  const [autoPlayIndex, setAutoPlayIndex] = useState(0);
  const autoPlayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Filters
  const [selectedSport, setSelectedSport] = useState<Sport>("All Sports");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPath, setShowPath] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [simulatorView, setSimulatorView] = useState<"tactical" | "three-d">(() =>
    new URLSearchParams(window.location.search).get("view") === "3d" ? "three-d" : "tactical",
  );
  const [runnerAvatarId, setRunnerAvatarId] = useState<RunnerAvatarId>(DEFAULT_RUNNER_AVATAR);
  const [runnerIdentity, setRunnerIdentity] = useState<RunnerIdentity>(loadRunnerIdentity);
  const [isExporting3D, setIsExporting3D] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSheet, setMobileSheet] = useState<MobileSheetKind | null>(() => {
    const requestedSheet = new URLSearchParams(window.location.search).get("mobile");
    return requestedSheet === "tools" || requestedSheet === "drills" || requestedSheet === "saved" ? requestedSheet : null;
  });

  // Right panel tab
  const [rightPanel, setRightPanel] = useState<RightPanel>("details");

  // Floating panel (new field-centered layout)
  const [floatingPanel, setFloatingPanel] = useState<FloatingPanel>(() =>
    new URLSearchParams(window.location.search).get("panel") === "avatars" ? "avatars" : null,
  );
  const floatingPanelRef = useRef<HTMLDivElement>(null);

  // Close floating panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (floatingPanelRef.current && !floatingPanelRef.current.contains(e.target as Node)) {
        setFloatingPanel(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggleFloating = (panel: Exclude<FloatingPanel, null>) => {
    setFloatingPanel((p) => (p === panel ? null : panel));
  };

  // Equipment
  const [activeEquipment, setActiveEquipment] = useState<EquipmentType[]>([]);

  // Progression
  const [progressionLevel, setProgressionLevel] = useState<ProgressionLevel>("Beginner");

  // Landscape
  const [landscape, setLandscape] = useState<LandscapeType>("turf");
  const [landscapeAuto, setLandscapeAuto] = useState(true);

  // Field equipment placement
  const [placedEquipment, setPlacedEquipment] = useState<PlacedEquipment[]>([]);
  const [equipPlaceActive, setEquipPlaceActive] = useState(false);
  const [activeEquipType, setActiveEquipType] = useState<FieldEquipmentType | null>(null);

  // Custom builder
  const [customCones, setCustomCones] = useState<ConePosition[]>([]);
  const { savedSetups, saveSetup, removeSetup } = useSavedDrillSetups();

  // Share link state
  const [shareUrl, setShareUrl] = useState<string>("");
  const [shareCopied, setShareCopied] = useState(false);

  // Lighting -- default to night; overridden by ?lighting= URL param from landing page
  const [lighting, setLighting] = useState<LightingConfig>(() => {
    const params = new URLSearchParams(window.location.search);
    const lp = params.get("lighting") as import("@/components/LightingControl").LightingMode | null;
    if (lp && LIGHTING_PRESETS[lp]) return LIGHTING_PRESETS[lp];
    return LIGHTING_PRESETS.night;
  });
  const isDay = lighting.mode === "day";

  const handleDayNightToggle = (toDay: boolean) => {
    setLighting(toDay ? LIGHTING_PRESETS.day : LIGHTING_PRESETS.night);
  };

  // Drill dropdown
  const [drillDropdownOpen, setDrillDropdownOpen] = useState(false);
  const drillDropdownRef = useRef<HTMLDivElement>(null);

  // Close drill dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (drillDropdownRef.current && !drillDropdownRef.current.contains(e.target as Node)) {
        setDrillDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Nav menu dropdown
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const navMenuRef = useRef<HTMLDivElement>(null);
  // Expanded drill card state — tracks which drill is expanded in the floating library panel
  const [expandedDrillId, setExpandedDrillId] = useState<string | null>(null);
  // Accordion section open state for the expanded drill card
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const toggleAccordion = (drillId: string, section: string) => {
    const key = `${drillId}-${section}`;
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const isAccordionOpen = (drillId: string, section: string) => !!openAccordions[`${drillId}-${section}`];
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (navMenuRef.current && !navMenuRef.current.contains(e.target as Node)) {
        setNavMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Sidebar scroll
  const activeCardRef = useRef<HTMLDivElement>(null);

  // On mount: restore state from URL share params OR ?drill= deep-link
  useEffect(() => {
    if (hasShareParams()) {
      const s = decodeShareState();
      if (s.drillId) {
        const drill = DRILLS.find((d) => d.id === s.drillId);
        if (drill) setSelectedDrill(drill);
      }
      if (s.landscape) { setLandscape(s.landscape); setLandscapeAuto(false); }
      if (s.equipment) setActiveEquipment(s.equipment);
      if (s.speed) setSpeed(s.speed);
      if (s.showPath === false) setShowPath(false);
      if (s.showLabels === false) setShowLabels(false);
      clearShareParams();
      toast.success("Drill loaded from shared link!");
    } else {
      // Handle ?drill= deep-link from Drills Intelligence page
      const params = new URLSearchParams(window.location.search);
      const drillParam = params.get("drill");
      if (drillParam) {
        const drill = DRILLS.find((d) => d.id === drillParam);
        if (drill) {
          setSelectedDrill(drill);
          setAnimKey((k) => k + 1);
          toast.success(`\u25b6 ${drill.name} loaded on field!`, { icon: "\ud83c\udfc8" });
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep share URL in sync with current state
  useEffect(() => {
    const url = encodeShareState({
      drillId: selectedDrill?.id,
      landscape,
      equipment: activeEquipment,
      speed,
      showPath,
      showLabels,
    });
    setShareUrl(url);
  }, [selectedDrill, landscape, activeEquipment, speed, showPath, showLabels]);

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setShareCopied(true);
      toast.success("Share link copied to clipboard!");
      setTimeout(() => setShareCopied(false), 2500);
    });
  };

  const filteredDrills = DRILLS.filter((drill) => {
    const matchesSport = selectedSport === "All Sports" || drill.sports.includes(selectedSport);
    const matchesSearch =
      searchQuery === "" ||
      drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.sports.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSport && matchesSearch;
  });

  const currentDrillIndex = DRILLS.findIndex((d) => d.id === selectedDrill?.id);

  const handleSelectDrill = useCallback((drill: Drill) => {
    setSelectedDrill(drill);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, []);

  // Auto-switch landscape when drill changes
  useEffect(() => {
    if (landscapeAuto && selectedDrill) {
      const primarySport = selectedDrill.sports[0] ?? "All Sports";
      const auto = SPORT_TO_LANDSCAPE[primarySport as import("@/lib/drillData").Sport] ?? "turf";
      setLandscape(auto);
    }
  }, [selectedDrill, landscapeAuto]);

  const handlePlay = () => {
    if (!selectedDrill) return;
    if (!isPlaying) setAnimKey((k) => k + 1);
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setAutoPlayAll(false);
    if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    setAnimKey((k) => k + 1);
  };

  const handleRunnerIdentityChange = useCallback((identity: RunnerIdentity) => {
    setRunnerIdentity(identity);
    saveRunnerIdentity(identity);
  }, []);

  const handleExport3DClip = async () => {
    if (!selectedDrill || isExporting3D) return;
    if (!("MediaRecorder" in window)) {
      toast.error("This browser cannot export a WebM clip. Try Chrome or Edge.");
      return;
    }

    setIsExporting3D(true);
    setAutoPlayAll(false);
    setSimulatorView("three-d");
    setIsPlaying(false);
    setAnimKey((key) => key + 1);

    await new Promise((resolve) => window.setTimeout(resolve, 260));
    const canvas = document.querySelector<HTMLCanvasElement>("[data-testid='drill-3d-scene'] canvas");
    if (!canvas || typeof canvas.captureStream !== "function") {
      setIsExporting3D(false);
      toast.error("3D canvas is not ready for capture. Try again in a moment.");
      return;
    }

    try {
      const stream = canvas.captureStream(30);
      const preferredMime = "video/webm;codecs=vp9";
      const recorder = MediaRecorder.isTypeSupported(preferredMime)
        ? new MediaRecorder(stream, { mimeType: preferredMime, videoBitsPerSecond: 4_000_000 })
        : new MediaRecorder(stream, { videoBitsPerSecond: 4_000_000 });
      const chunks: BlobPart[] = [];
      const durationMs = estimateClipDurationMs(selectedDrill.metrics.estimatedTime);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => {
        setIsPlaying(false);
        setIsExporting3D(false);
        toast.error("The 3D clip could not be exported. Please try again.");
      };
      recorder.onstop = () => {
        const clip = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
        const url = URL.createObjectURL(clip);
        const link = document.createElement("a");
        const slug = selectedDrill.shortName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        link.href = url;
        link.download = `cone-drill-3d-${slug || "clip"}.webm`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4_000);
        setIsPlaying(false);
        setIsExporting3D(false);
        toast.success("3D drill clip downloaded — ready to share.");
      };

      recorder.start(250);
      setIsPlaying(true);
      toast.message(`Recording ${Math.round(durationMs / 1000)}s 3D drill clip…`);
      window.setTimeout(() => {
        setIsPlaying(false);
        if (recorder.state !== "inactive") recorder.stop();
      }, durationMs);
    } catch {
      setIsPlaying(false);
      setIsExporting3D(false);
      toast.error("The 3D clip could not be exported. Please try again.");
    }
  };

  const handleNext = useCallback(() => {
    const nextIdx = (currentDrillIndex + 1) % DRILLS.length;
    setSelectedDrill(DRILLS[nextIdx]);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, [currentDrillIndex]);

  const handlePrev = useCallback(() => {
    const prevIdx = (currentDrillIndex - 1 + DRILLS.length) % DRILLS.length;
    setSelectedDrill(DRILLS[prevIdx]);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, [currentDrillIndex]);

  const handleToggleAutoPlay = () => {
    if (autoPlayAll) {
      setAutoPlayAll(false);
      setIsPlaying(false);
      if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    } else {
      setAutoPlayAll(true);
      setAutoPlayIndex(currentDrillIndex >= 0 ? currentDrillIndex : 0);
      setSelectedDrill(DRILLS[currentDrillIndex >= 0 ? currentDrillIndex : 0]);
      setAnimKey((k) => k + 1);
      setIsPlaying(true);
    }
  };

  const handleAnimComplete = useCallback(() => {
    setIsPlaying(false);
    if (autoPlayAll) {
      autoPlayTimeoutRef.current = setTimeout(() => {
        setAutoPlayIndex((prev) => {
          const nextIdx = (prev + 1) % DRILLS.length;
          setSelectedDrill(DRILLS[nextIdx]);
          setAnimKey((k) => k + 1);
          setIsPlaying(true);
          return nextIdx;
        });
      }, AUTO_PLAY_DELAY);
    }
  }, [autoPlayAll]);

  useEffect(() => {
    return () => {
      if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (activeCardRef.current) {
      activeCardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedDrill?.id]);

  const handleModeSwitch = (mode: AppMode) => {
    setAppMode(mode);
    setIsPlaying(false);
    setAutoPlayAll(false);
    if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    setAnimKey((k) => k + 1);
  };

  const handleSaveCurrentSetup = () => {
    const label = appMode === "custom"
      ? `Custom setup · ${customCones.length} cones`
      : selectedDrill?.name ?? "Cone drill setup";
    saveSetup({
      label,
      mode: appMode,
      drillId: selectedDrill?.id ?? null,
      customCones,
      landscape,
      activeEquipment,
      placedEquipment,
    });
    toast.success("Saved to this device");
  };

  const handleRestoreSavedSetup = (setup: SavedDrillSetup) => {
    const drill = setup.drillId ? DRILLS.find((item) => item.id === setup.drillId) ?? null : null;
    if (drill) handleSelectDrill(drill);
    setAppMode(setup.mode);
    setCustomCones(setup.customCones);
    setLandscape(setup.landscape);
    setLandscapeAuto(false);
    setActiveEquipment(setup.activeEquipment);
    setPlacedEquipment(setup.placedEquipment);
    setMobileSheet(null);
    toast.success("Saved setup loaded on the field");
  };

  // Sport icons map (reused in multiple places)
  const SPORT_ICONS: Record<string, string> = {
    "All Sports": "🏟️", Football: "🏈", Soccer: "⚽", Basketball: "🏀",
    Baseball: "⚾", Tennis: "🎾", Hockey: "🏒", Lacrosse: "🥍",
    Rugby: "🏉", "Track & Field": "🏃",
  };

   return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: "#0A0D12" }}>
      {/* Mobile rotation prompt */}
      <MobileRotationBanner fullscreen={false} mobileOnly={true} />
      <header className="md:hidden flex-shrink-0 flex items-center justify-between px-3 py-2" style={{ minHeight: 58, borderBottom: "1px solid rgba(170,255,0,0.12)", background: "rgba(10,13,18,0.98)" }}>
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg" style={{ background: "rgba(170,255,0,0.12)", border: "1px solid rgba(170,255,0,0.28)" }}>🔺</div>
          <div className="min-w-0"><h1 className="truncate text-sm font-black uppercase tracking-[0.09em]" style={{ fontFamily: "Barlow Condensed, sans-serif", color: "#AAFF00" }}>Cone Drill Builder</h1><p className="text-[9px] uppercase tracking-[0.12em] text-white/35">Training field</p></div>
        </div>
        <div className="ml-2 flex flex-shrink-0 items-center gap-1">
          <button onClick={() => handleModeSwitch("library")} className="flex h-9 items-center gap-1 rounded-lg px-2 text-[10px] font-black uppercase tracking-[0.05em]" style={{ background: appMode === "library" ? "rgba(170,255,0,0.13)" : "rgba(255,255,255,0.04)", border: `1px solid ${appMode === "library" ? "rgba(170,255,0,0.32)" : "rgba(255,255,255,0.09)"}`, color: appMode === "library" ? "#AAFF00" : "rgba(255,255,255,0.52)", fontFamily: "Barlow Condensed, sans-serif" }}><BookOpen size={13} />Library</button>
          <button onClick={() => handleModeSwitch("custom")} className="flex h-9 items-center gap-1 rounded-lg px-2 text-[10px] font-black uppercase tracking-[0.05em]" style={{ background: appMode === "custom" ? "rgba(249,115,22,0.13)" : "rgba(255,255,255,0.04)", border: `1px solid ${appMode === "custom" ? "rgba(249,115,22,0.32)" : "rgba(255,255,255,0.09)"}`, color: appMode === "custom" ? "#fb923c" : "rgba(255,255,255,0.52)", fontFamily: "Barlow Condensed, sans-serif" }}><Hammer size={13} /></button>
        </div>
      </header>

      {/* -- TOP NAV -- */}
      <header
        className="hidden md:flex flex-shrink-0 items-center justify-between px-4 h-12 border-b"
        style={{ borderColor: "rgba(170,255,0,0.1)", background: "rgba(10,13,18,0.98)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-sm flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(170,255,0,0.12)", border: "1px solid rgba(170,255,0,0.3)" }}
          >
            <span style={{ fontSize: "15px" }}>🔺</span>
          </div>
          <div>
            <h1
              className="text-sm leading-none"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#AAFF00",
                textShadow: "0 0 10px rgba(170,255,0,0.4)",
              }}
            >
              Cone Drill Builder
            </h1>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Change of Direction Simulator
            </p>
          </div>
        </div>

        {/* Mode tabs */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleModeSwitch("library")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: appMode === "library" ? "rgba(170,255,0,0.12)" : "transparent",
              border: `1px solid ${appMode === "library" ? "rgba(170,255,0,0.35)" : "rgba(255,255,255,0.08)"}`,
              color: appMode === "library" ? "#AAFF00" : "rgba(255,255,255,0.4)",
            }}
          >
            <BookOpen size={12} />
            <span className="hidden sm:inline">Drill Library</span>
          </button>
          <button
            onClick={() => handleModeSwitch("custom")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: appMode === "custom" ? "rgba(249,115,22,0.12)" : "transparent",
              border: `1px solid ${appMode === "custom" ? "rgba(249,115,22,0.35)" : "rgba(255,255,255,0.08)"}`,
              color: appMode === "custom" ? "#F97316" : "rgba(255,255,255,0.4)",
            }}
          >
            <Hammer size={12} />
            <span className="hidden sm:inline">Custom Builder</span>
          </button>
        </div>

        {/* Right controls -- minimal in new layout, main controls are floating panels */}
        <div className="flex items-center gap-2">
          {/* Active equipment badges */}
          {activeEquipment.length > 0 && (
            <div className="hidden md:flex items-center gap-1">
              {activeEquipment.map((eId) => {
                const eq = EQUIPMENT_CATALOG.find((e) => e.id === eId)!;
                return (
                  <span
                    key={eId}
                    className="px-1.5 py-0.5 rounded-sm text-[10px]"
                    style={{
                      background: `${eq.color}20`,
                      border: `1px solid ${eq.color}40`,
                      color: eq.color,
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {eq.icon}
                  </span>
                );
              })}
            </div>
          )}

          {/* Old drill dropdown -- kept for legacy ref but hidden; new floating panel replaces it */}
          <div className="relative hidden" ref={drillDropdownRef}>
            <button
              onClick={() => setDrillDropdownOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all"
              style={{
                border: `1px solid ${drillDropdownOpen ? "rgba(170,255,0,0.5)" : "rgba(255,255,255,0.12)"}`,
                color: drillDropdownOpen ? "#AAFF00" : "rgba(255,255,255,0.6)",
                background: drillDropdownOpen ? "rgba(170,255,0,0.1)" : "rgba(255,255,255,0.03)",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                letterSpacing: "0.08em",
                boxShadow: drillDropdownOpen ? "0 0 12px rgba(170,255,0,0.15)" : "none",
              }}
            >
              <ListVideo size={13} />
              <span>DRILL LIBRARY</span>
              <span
                className="ml-1 px-1.5 py-0.5 rounded text-[9px] font-black"
                style={{ background: "rgba(170,255,0,0.15)", color: "#AAFF00" }}
              >
                {filteredDrills.length}
              </span>
              <motion.span
                animate={{ rotate: drillDropdownOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: "inline-flex", marginLeft: 2 }}
              >
                <ChevronRight size={11} style={{ transform: "rotate(90deg)" }} />
              </motion.span>
            </button>

            <AnimatePresence>
              {drillDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="absolute right-0 top-full mt-2 z-50 flex flex-col"
                  style={{
                    width: "min(460px, calc(100vw - 16px))",
                    maxHeight: "min(520px, 80dvh)",
                    background: "rgba(8,12,18,0.98)",
                    border: "1px solid rgba(170,255,0,0.18)",
                    borderRadius: 10,
                    boxShadow: "0 16px 48px rgba(0,0,0,0.75), 0 0 0 1px rgba(170,255,0,0.05), inset 0 1px 0 rgba(255,255,255,0.04)",
                    backdropFilter: "blur(20px)",
                  }}
                >
                  {/* Header */}
                  <div
                    className="flex-shrink-0 px-4 pt-3 pb-2"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <ListVideo size={13} style={{ color: "#AAFF00" }} />
                        <span
                          className="text-xs font-black tracking-widest uppercase"
                          style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.7)" }}
                        >
                          Drill Library
                        </span>
                        <span
                          className="text-[9px] px-1.5 py-0.5 rounded font-black"
                          style={{ background: "rgba(170,255,0,0.12)", color: "#AAFF00", fontFamily: "Barlow Condensed" }}
                        >
                          {filteredDrills.length} / {DRILLS.length}
                        </span>
                      </div>
                      <button
                        onClick={() => setDrillDropdownOpen(false)}
                        className="text-muted-foreground hover:text-white transition-colors"
                      >
                        <X size={13} />
                      </button>
                    </div>

                    {/* Search */}
                    <div className="relative mb-2.5">
                      <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.3)" }} />
                      <input
                        type="text"
                        placeholder="Search drills, categories, sports..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 text-xs bg-transparent outline-none rounded-md"
                        style={{
                          border: "1px solid rgba(255,255,255,0.1)",
                          color: "rgba(255,255,255,0.85)",
                          background: "rgba(255,255,255,0.03)",
                        }}
                        autoFocus
                      />
                    </div>

                    {/* Sport filter pills -- all sports */}
                    <div className="flex gap-1 flex-wrap">
                      {ALL_SPORTS.map((sport) => {
                        const sc = SPORT_COLORS[sport];
                        const isSelected = selectedSport === sport;
                        const icons: Record<string, string> = {
                          "All Sports": "🏟️", Football: "🏈", Soccer: "⚽", Basketball: "🏀",
                          Baseball: "⚾", Tennis: "🎾", Hockey: "🏒", Lacrosse: "🥍",
                          Rugby: "🏉", "Track & Field": "🏃",
                        };
                        return (
                          <button
                            key={sport}
                            onClick={() => setSelectedSport(sport)}
                            className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition-all"
                            style={{
                              background: isSelected ? sc + "22" : "rgba(255,255,255,0.04)",
                              color: isSelected ? sc : "rgba(255,255,255,0.4)",
                              border: `1px solid ${isSelected ? sc + "55" : "rgba(255,255,255,0.07)"}`,
                              fontFamily: "Barlow Condensed, sans-serif",
                              letterSpacing: "0.04em",
                              boxShadow: isSelected ? `0 0 8px ${sc}25` : "none",
                            }}
                          >
                            <span style={{ fontSize: "10px" }}>{icons[sport]}</span>
                            {sport === "All Sports" ? "All" : sport}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Drill cards grid */}
                  <div className="flex-1 overflow-y-auto p-3" style={{ scrollbarWidth: "thin" }}>
                    {filteredDrills.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2">
                        <span style={{ fontSize: 28 }}>🔍</span>
                        <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>No drills match your filters</div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {filteredDrills.map((drill) => {
                          const isActive = selectedDrill?.id === drill.id;
                          const primarySport = drill.sports[0] ?? "All Sports";
                          const sportColor = SPORT_COLORS[primarySport] ?? "#aaff00";
                          const diffColors: Record<string, string> = { Beginner: "#22C55E", Intermediate: "#F59E0B", Advanced: "#EF4444" };
                          const diffColor = diffColors[drill.difficulty] ?? "#AAFF00";
                          const icons: Record<string, string> = {
                            "All Sports": "🏟️", Football: "🏈", Soccer: "⚽", Basketball: "🏀",
                            Baseball: "⚾", Tennis: "🎾", Hockey: "🏒", Lacrosse: "🥍",
                            Rugby: "🏉", "Track & Field": "🏃",
                          };
                          return (
                            <button
                              key={drill.id}
                              onClick={() => {
                                handleSelectDrill(drill);
                                setDrillDropdownOpen(false);
                                if (autoPlayAll) { setAutoPlayAll(false); if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current); }
                              }}
                              className="text-left transition-all group rounded-lg p-3"
                              style={{
                                background: isActive
                                  ? `linear-gradient(135deg, ${drill.color}15 0%, ${drill.color}08 100%)`
                                  : "rgba(255,255,255,0.025)",
                                border: `1px solid ${isActive ? drill.color + "55" : "rgba(255,255,255,0.07)"}`,
                                borderLeft: `3px solid ${isActive ? drill.color : sportColor + "40"}`,
                                boxShadow: isActive ? `0 0 16px ${drill.color}15` : "none",
                              }}
                            >
                              {/* Drill name */}
                              <div
                                className="text-xs font-black truncate mb-1"
                                style={{
                                  fontFamily: "Barlow Condensed, sans-serif",
                                  letterSpacing: "0.06em",
                                  textTransform: "uppercase",
                                  color: isActive ? drill.color : "rgba(255,255,255,0.88)",
                                  textShadow: isActive ? `0 0 10px ${drill.color}50` : "none",
                                }}
                              >
                                {drill.shortName}
                              </div>
                              {/* Category */}
                              <div className="text-[9px] mb-2" style={{ color: "rgba(255,255,255,0.35)" }}>
                                {drill.category}
                              </div>
                              {/* Tags row */}
                              <div className="flex items-center gap-1 flex-wrap">
                                <span
                                  className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-bold"
                                  style={{
                                    background: sportColor + "18",
                                    color: sportColor,
                                    border: `1px solid ${sportColor}30`,
                                    fontFamily: "Barlow Condensed, sans-serif",
                                  }}
                                >
                                  <span style={{ fontSize: "8px" }}>{icons[primarySport]}</span>
                                  {primarySport === "All Sports" ? "Multi" : primarySport}
                                </span>
                                <span
                                  className="px-1.5 py-0.5 rounded text-[8px] font-bold"
                                  style={{
                                    background: diffColor + "18",
                                    color: diffColor,
                                    border: `1px solid ${diffColor}30`,
                                    fontFamily: "Barlow Condensed, sans-serif",
                                  }}
                                >
                                  {drill.difficulty.slice(0, 3).toUpperCase()}
                                </span>
                                <span className="flex-1" />
                                <span className="text-[8px]" style={{ color: isActive ? drill.color : "rgba(255,255,255,0.3)", fontFamily: "Barlow Condensed" }}>
                                  🔺{drill.metrics.coneCount} . {drill.metrics.directionChanges}↩
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div
                    className="flex-shrink-0 flex items-center justify-between px-4 py-2"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.3)" }}
                  >
                    <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "Barlow Condensed" }}>
                      {filteredDrills.length} drills shown . Click to load on field
                    </span>
                    <button
                      onClick={handleToggleAutoPlay}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                      style={{
                        background: autoPlayAll ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.04)",
                        border: `1px solid ${autoPlayAll ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.1)"}`,
                        color: autoPlayAll ? "#AAFF00" : "rgba(255,255,255,0.4)",
                        fontFamily: "Barlow Condensed, sans-serif",
                      }}
                    >
                      <ListVideo size={10} />
                      {autoPlayAll ? "STOP AUTO-PLAY" : "AUTO-PLAY ALL"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ===== FEATURES DROPDOWN MENU ===== */}
          <div className="relative" ref={navMenuRef}>
            <button
              onClick={() => setNavMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs transition-all"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                background: navMenuOpen ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${navMenuOpen ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.12)"}`,
                color: navMenuOpen ? "#AAFF00" : "rgba(255,255,255,0.6)",
                boxShadow: navMenuOpen ? "0 0 10px rgba(170,255,0,0.12)" : "none",
              }}
            >
              <Menu size={13} />
              <span className="hidden sm:inline">Features</span>
              <ChevronDown
                size={11}
                style={{
                  transform: navMenuOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s",
                }}
              />
            </button>

            <AnimatePresence>
              {navMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute right-0 top-full mt-2 z-50"
                  style={{
                    width: "min(260px, calc(100vw - 16px))",
                    background: "rgba(8,12,18,0.98)",
                    border: "1px solid rgba(170,255,0,0.15)",
                    borderRadius: 10,
                    boxShadow: "0 16px 48px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.04)",
                    backdropFilter: "blur(20px)",
                    padding: "6px",
                  }}
                >
                  {/* Section: Training */}
                  <div className="px-2 pt-1 pb-1">
                    <span className="text-[9px] font-black tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "Barlow Condensed" }}>Training</span>
                  </div>
                  {([
                    { label: "Drill Intel", icon: <BookOpen size={13} />, path: "/drills", color: "#3b82f6" },
                    { label: "Drill Guide", icon: <BookOpen size={13} />, path: "/drill-guide", color: "#4ade80" },
                    { label: "FK Method", icon: <span style={{ fontSize: 13 }}>👑</span>, path: "/footwork-king", color: "#aaff00" },
                    { label: "AI Coach", icon: <Sparkles size={13} />, path: "/ai-coach", color: "#a78bfa" },
                    { label: "Courses", icon: <GraduationCap size={13} />, path: "/courses", color: "#AAFF00" },
                  ] as { label: string; icon: React.ReactNode; path: string; color: string }[]).map((item) => (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); setNavMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs transition-all hover:bg-white/5"
                      style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: item.color }}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}

                  <div className="my-1" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} />

                  {/* Section: Performance */}
                  <div className="px-2 pt-1 pb-1">
                    <span className="text-[9px] font-black tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "Barlow Condensed" }}>Performance</span>
                  </div>
                  {([
                    { label: "Timer", icon: <Timer size={13} />, path: "/performance", color: "#fbbf24" },
                    { label: "Assessment", icon: <Gauge size={13} />, path: "/assessment", color: "#aaff00" },
                    { label: "Team Performance", icon: <Users size={13} />, path: "/team-performance", color: "#a78bfa" },
                    { label: "Video AI", icon: <Video size={13} />, path: "/video-analysis", color: "#fb923c" },
                    { label: "Hudl Import", icon: <Film size={13} />, path: "/hudl", color: "#fb923c" },
                    { label: "Videos", icon: <Video size={13} />, path: "/video-links", color: "#60a5fa" },
                  ] as { label: string; icon: React.ReactNode; path: string; color: string }[]).map((item) => (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); setNavMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs transition-all hover:bg-white/5"
                      style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: item.color }}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}

                  <div className="my-1" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} />

                  {/* Section: Health */}
                  <div className="px-2 pt-1 pb-1">
                    <span className="text-[9px] font-black tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "Barlow Condensed" }}>Health</span>
                  </div>
                  {([
                    { label: "Injuries", icon: <ShieldCheck size={13} />, path: "/injuries", color: "#f87171" },
                    { label: "Hydration", icon: <Droplets size={13} />, path: "/hydration", color: "#22d3ee" },
                    { label: "Anatomy", icon: <Bone size={13} />, path: "/anatomy", color: "#c084fc" },
                  ] as { label: string; icon: React.ReactNode; path: string; color: string }[]).map((item) => (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); setNavMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs transition-all hover:bg-white/5"
                      style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: item.color }}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}

                  <div className="my-1" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} />

                  {/* Section: Media & Store */}
                  <div className="px-2 pt-1 pb-1">
                    <span className="text-[9px] font-black tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "Barlow Condensed" }}>Media & Store</span>
                  </div>
                  {([
                    { label: "Race Animator", icon: <Trophy size={13} />, path: "/race-animator", color: "#aaff00" },
                    { label: "Media Gallery", icon: <Camera size={13} />, path: "/media-gallery", color: "#34d399" },
                    { label: "Documents", icon: <FolderOpen size={13} />, path: "/documents", color: "#fb923c" },
                    { label: "Shoe Store", icon: <ShoppingBag size={13} />, path: "/shoe-store", color: "#34d399" },
                    { label: "Strength & Conditioning", icon: <Dumbbell size={13} />, path: "/strength-conditioning", color: "#ef4444" },
                    { label: "Camp Locations", icon: <MapPin size={13} />, path: "/camps", color: "#22c55e" },
                    { label: "My Profile & Access", icon: <UserRound size={13} />, path: "/profile", color: "#aaff00" },
                    { label: "Pricing", icon: <CreditCard size={13} />, path: "/pricing", color: "#aaff00" },
                    { label: "My Plan", icon: <Zap size={13} />, path: "/subscription", color: "#aaff00" },
                  ] as { label: string; icon: React.ReactNode; path: string; color: string }[]).map((item) => (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); setNavMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs transition-all hover:bg-white/5"
                      style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: item.color }}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => navigate("/profile")}
            title="My Profile & Access"
            aria-label="Open profile and access"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/[0.035] text-white/55 transition-colors hover:border-[#AAFF00]/40 hover:bg-[#AAFF00]/10 hover:text-[#AAFF00]"
          >
            <UserRound size={14} />
          </button>

          {/* Notification Bell */}
          <NotificationBell />
        </div>
      </header>

      {/* -- AUTO-PLAY PROGRESS BAR -- */}
      <AnimatePresence>
        {autoPlayAll && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex-shrink-0 border-b overflow-hidden"
            style={{ borderColor: "rgba(170,255,0,0.15)", background: "rgba(10,13,18,0.98)" }}
          >
            <div className="flex items-center gap-3 px-4 py-1.5">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-400"></span>
                </span>
                <span
                  className="text-xs"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#AAFF00",
                  }}
                >
                  Auto-Simulating All Drills
                </span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto flex-1" style={{ scrollbarWidth: "none" }}>
                {DRILLS.map((drill, idx) => (
                  <div
                    key={drill.id}
                    className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] transition-all"
                    style={{
                      background: idx === autoPlayIndex ? `${drill.color}25` : idx < autoPlayIndex ? "rgba(170,255,0,0.06)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${idx === autoPlayIndex ? `${drill.color}60` : idx < autoPlayIndex ? "rgba(170,255,0,0.2)" : "rgba(255,255,255,0.06)"}`,
                      color: idx === autoPlayIndex ? drill.color : idx < autoPlayIndex ? "rgba(170,255,0,0.5)" : "rgba(255,255,255,0.25)",
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {idx < autoPlayIndex && "✓ "}
                    {idx === autoPlayIndex && <span className="mr-0.5" style={{ color: drill.color }}>▶ </span>}
                    {drill.shortName}
                  </div>
                ))}
              </div>
              <span className="text-xs text-muted-foreground flex-shrink-0">
                {autoPlayIndex + 1} / {DRILLS.length}
              </span>
            </div>
            <div className="h-0.5 w-full" style={{ background: "rgba(255,255,255,0.06)" }}>
              <motion.div
                className="h-full"
                style={{ background: "#AAFF00", boxShadow: "0 0 8px rgba(170,255,0,0.6)" }}
                animate={{ width: `${((autoPlayIndex + 1) / DRILLS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* -- MAIN LAYOUT -- -- Field-centered with floating panels */}
      <div className="flex-1 relative overflow-hidden" ref={floatingPanelRef}>

        {/* ===== FIELD CANVAS (full workspace) ===== */}
        {appMode === "library" ? (
          <div className="absolute inset-x-0 top-0 bottom-[138px] md:inset-0">
              <DrillCanvas
                key={animKey}
                drill={selectedDrill}
                isPlaying={isPlaying}
                speed={speed}
                onAnimationComplete={handleAnimComplete}
                showPath={showPath}
                showLabels={showLabels}
                autoPlayMode={autoPlayAll}
                activeEquipment={activeEquipment}
                landscape={landscape}
                lighting={lighting}
                viewMode={simulatorView}
                avatarId={runnerAvatarId}
                runnerIdentity={runnerIdentity}
              />
              {simulatorView === "tactical" && <FieldEquipmentPlacer
                  items={placedEquipment}
                  onChange={setPlacedEquipment}
                  activeType={activeEquipType}
                  canvasW={800}
                  canvasH={520}
                  enabled={equipPlaceActive}
                />}
              {!selectedDrill && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
                      style={{ background: "rgba(170,255,0,0.06)", border: "1px solid rgba(170,255,0,0.2)" }}>
                      <span style={{ fontSize: "36px" }}>🔺</span>
                    </div>
                    <p className="text-lg" style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, color: "rgba(170,255,0,0.7)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Select a Drill</p>
                    <p className="text-xs text-muted-foreground mt-1">Open Drill Library to begin</p>
                  </div>
                </div>
              )}
          </div>
        ) : (
          <div className="absolute inset-x-0 top-0 bottom-[138px] md:inset-0" style={{ backgroundImage: `url(${FIELD_BG})`, backgroundSize: "cover", backgroundPosition: "center" }}>
            <div className="absolute inset-0" style={{ background: "rgba(8,12,16,0.78)" }} />
            <div className="absolute inset-0 flex flex-col">
              <CustomDrillBuilder cones={customCones} onConesChange={setCustomCones} />
            </div>
          </div>
        )}

        {/* ===== TOP-LEFT FLOATING PANELS (Drill Library + Environments) ===== */}
        <div className="absolute top-3 left-3 z-30 hidden md:flex flex-col gap-2">

          {/* -- DRILL LIBRARY BUTTON + PANEL -- */}
          <div className="relative">
            <button
              onClick={() => toggleFloating("drills")}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-black transition-all"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                background: floatingPanel === "drills" ? "rgba(170,255,0,0.18)" : "rgba(8,12,18,0.88)",
                border: `1px solid ${floatingPanel === "drills" ? "rgba(170,255,0,0.55)" : "rgba(255,255,255,0.12)"}`,
                color: floatingPanel === "drills" ? "#AAFF00" : "rgba(255,255,255,0.75)",
                boxShadow: floatingPanel === "drills" ? "0 0 16px rgba(170,255,0,0.2)" : "0 4px 16px rgba(0,0,0,0.5)",
                backdropFilter: "blur(12px)",
              }}
            >
              <ListVideo size={14} />
              <span>DRILL LIBRARY</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black" style={{ background: "rgba(170,255,0,0.2)", color: "#AAFF00" }}>
                {filteredDrills.length}
              </span>
              <motion.span animate={{ rotate: floatingPanel === "drills" ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ display: "inline-flex" }}>
                <ChevronRight size={11} style={{ transform: "rotate(90deg)" }} />
              </motion.span>
            </button>

            <AnimatePresence>
              {floatingPanel === "drills" && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="absolute left-0 top-full mt-2 flex flex-col"
                  style={{
                    width: "min(480px, calc(100vw - 16px))",
                    maxHeight: "min(calc(100vh - 120px), 80dvh)",
                    background: "rgba(8,12,18,0.97)",
                    border: "1px solid rgba(170,255,0,0.18)",
                    borderRadius: 12,
                    boxShadow: "0 20px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(170,255,0,0.05), inset 0 1px 0 rgba(255,255,255,0.04)",
                    backdropFilter: "blur(24px)",
                  }}
                >
                  {/* Header */}
                  <div className="flex-shrink-0 px-4 pt-3 pb-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <ListVideo size={13} style={{ color: "#AAFF00" }} />
                        <span className="text-xs font-black tracking-widest uppercase" style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.75)" }}>Drill Library</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-black" style={{ background: "rgba(170,255,0,0.12)", color: "#AAFF00", fontFamily: "Barlow Condensed" }}>{filteredDrills.length} / {DRILLS.length}</span>
                      </div>
                      <button onClick={() => setFloatingPanel(null)} className="text-muted-foreground hover:text-white transition-colors"><X size={13} /></button>
                    </div>
                    <div className="relative mb-2.5">
                      <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.3)" }} />
                      <input type="text" placeholder="Search drills, categories, sports..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 text-xs bg-transparent outline-none rounded-md"
                        style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.03)" }} autoFocus />
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {ALL_SPORTS.map((sport) => {
                        const sc = SPORT_COLORS[sport]; const isSel = selectedSport === sport;
                        return (
                          <button key={sport} onClick={() => setSelectedSport(sport)}
                            className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition-all"
                            style={{ background: isSel ? sc+"22" : "rgba(255,255,255,0.04)", color: isSel ? sc : "rgba(255,255,255,0.4)", border: `1px solid ${isSel ? sc+"55" : "rgba(255,255,255,0.07)"}`, fontFamily: "Barlow Condensed, sans-serif", boxShadow: isSel ? `0 0 8px ${sc}25` : "none" }}>
                            <span style={{ fontSize: "10px" }}>{SPORT_ICONS[sport]}</span>{sport === "All Sports" ? "All" : sport}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {/* Drill list with expandable accordion cards */}
                  <div className="flex-1 overflow-y-auto p-3" style={{ scrollbarWidth: "thin" }}>
                    {filteredDrills.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2">
                        <span style={{ fontSize: 28 }}>🔍</span>
                        <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>No drills match your filters</div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {filteredDrills.map((drill) => {
                          const isActive = selectedDrill?.id === drill.id;
                          const isExpanded = expandedDrillId === drill.id;
                          const primarySport = drill.sports[0] ?? "All Sports";
                          const sportColor = SPORT_COLORS[primarySport] ?? "#aaff00";
                          const diffColors: Record<string, string> = { Beginner: "#22C55E", Intermediate: "#F59E0B", Advanced: "#EF4444" };
                          const diffColor = diffColors[drill.difficulty] ?? "#AAFF00";
                          return (
                            <div key={drill.id} className="rounded-lg overflow-hidden transition-all"
                              style={{ background: isActive ? `linear-gradient(135deg, ${drill.color}15 0%, ${drill.color}08 100%)` : "rgba(255,255,255,0.025)", border: `1px solid ${isExpanded ? drill.color+"55" : isActive ? drill.color+"40" : "rgba(255,255,255,0.07)"}`, borderLeft: `3px solid ${isActive ? drill.color : sportColor+"40"}`, boxShadow: isExpanded ? `0 0 20px ${drill.color}20` : isActive ? `0 0 16px ${drill.color}15` : "none" }}>
                              {/* Card header row */}
                              <div className="flex items-center gap-2 p-3">
                                <button className="flex-1 text-left"
                                  onClick={() => { handleSelectDrill(drill); setFloatingPanel(null); if (autoPlayAll) { setAutoPlayAll(false); if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current); } }}>
                                  <div className="text-xs font-black truncate mb-0.5" style={{ fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.06em", textTransform: "uppercase", color: isActive ? drill.color : "rgba(255,255,255,0.88)", textShadow: isActive ? `0 0 10px ${drill.color}50` : "none" }}>{drill.shortName}</div>
                                  <div className="text-[9px]" style={{ color: "rgba(255,255,255,0.35)" }}>{drill.category}</div>
                                </button>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                  <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-bold" style={{ background: sportColor+"18", color: sportColor, border: `1px solid ${sportColor}30`, fontFamily: "Barlow Condensed, sans-serif" }}>
                                    <span style={{ fontSize: "8px" }}>{SPORT_ICONS[primarySport]}</span>
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded text-[8px] font-bold" style={{ background: diffColor+"18", color: diffColor, border: `1px solid ${diffColor}30`, fontFamily: "Barlow Condensed, sans-serif" }}>{drill.difficulty.slice(0,3).toUpperCase()}</span>
                                </div>
                                {/* Expand/collapse chevron */}
                                <button
                                  onClick={(e) => { e.stopPropagation(); setExpandedDrillId(isExpanded ? null : drill.id); if (!isExpanded) setOpenAccordions({}); }}
                                  className="flex-shrink-0 p-1 rounded transition-all"
                                  style={{ color: isExpanded ? drill.color : "rgba(255,255,255,0.3)", background: isExpanded ? drill.color+"15" : "transparent" }}
                                  title={isExpanded ? "Collapse" : "Expand details"}
                                >
                                  <motion.span animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ display: "inline-flex" }}>
                                    <ChevronDown size={13} />
                                  </motion.span>
                                </button>
                              </div>
                              {/* Expanded viewing frame */}
                              <AnimatePresence>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.22, ease: "easeInOut" }}
                                    style={{ overflow: "hidden" }}
                                  >
                                    <div className="px-3 pb-3" style={{ borderTop: `1px solid ${drill.color}20` }}>
                                      {/* Metrics bar */}
                                      <div className="flex items-center gap-3 py-2 mb-2 flex-wrap" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                                        <span className="text-[9px] font-bold" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "Barlow Condensed" }}>📏 {drill.metrics.totalDistance}</span>
                                        <span className="text-[9px] font-bold" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "Barlow Condensed" }}>🔺 {drill.metrics.coneCount} cones</span>
                                        <span className="text-[9px] font-bold" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "Barlow Condensed" }}>↩ {drill.metrics.directionChanges} cuts</span>
                                        <span className="text-[9px] font-bold" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "Barlow Condensed" }}>⏱ {drill.metrics.estimatedTime}</span>
                                      </div>
                                      {/* Accordion: Drill Details */}
                                      <div className="mb-1.5">
                                        <button onClick={() => toggleAccordion(drill.id, "desc")}
                                          className="w-full flex items-center justify-between px-2 py-1.5 rounded text-[10px] font-black transition-all"
                                          style={{ background: isAccordionOpen(drill.id, "desc") ? drill.color+"12" : "rgba(255,255,255,0.04)", color: isAccordionOpen(drill.id, "desc") ? drill.color : "rgba(255,255,255,0.6)", fontFamily: "Barlow Condensed", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                          <span>📋 Drill Details</span>
                                          <motion.span animate={{ rotate: isAccordionOpen(drill.id, "desc") ? 180 : 0 }} transition={{ duration: 0.15 }} style={{ display: "inline-flex" }}><ChevronDown size={11} /></motion.span>
                                        </button>
                                        <AnimatePresence>
                                          {isAccordionOpen(drill.id, "desc") && (
                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} style={{ overflow: "hidden" }}>
                                              <div className="px-2 pt-2 pb-1 text-[10px] leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>{drill.description}</div>
                                              <div className="px-2 pb-2 text-[9px]" style={{ color: "rgba(255,255,255,0.35)" }}>Field: {drill.fieldDimensions} · Start: Cone {drill.startCone}</div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                      {/* Accordion: Coaching Cues */}
                                      <div className="mb-1.5">
                                        <button onClick={() => toggleAccordion(drill.id, "cues")}
                                          className="w-full flex items-center justify-between px-2 py-1.5 rounded text-[10px] font-black transition-all"
                                          style={{ background: isAccordionOpen(drill.id, "cues") ? drill.color+"12" : "rgba(255,255,255,0.04)", color: isAccordionOpen(drill.id, "cues") ? drill.color : "rgba(255,255,255,0.6)", fontFamily: "Barlow Condensed", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                          <span>🎯 Coaching Cues</span>
                                          <motion.span animate={{ rotate: isAccordionOpen(drill.id, "cues") ? 180 : 0 }} transition={{ duration: 0.15 }} style={{ display: "inline-flex" }}><ChevronDown size={11} /></motion.span>
                                        </button>
                                        <AnimatePresence>
                                          {isAccordionOpen(drill.id, "cues") && (
                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} style={{ overflow: "hidden" }}>
                                              <ul className="px-2 pt-2 pb-1 space-y-1">
                                                {drill.coachingPoints.map((cue, i) => (
                                                  <li key={i} className="flex items-start gap-1.5 text-[10px]" style={{ color: "rgba(255,255,255,0.65)" }}>
                                                    <span className="flex-shrink-0 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-black mt-0.5" style={{ background: drill.color+"25", color: drill.color }}>{i+1}</span>
                                                    {cue}
                                                  </li>
                                                ))}
                                              </ul>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                      {/* Accordion: Movement Pattern */}
                                      <div className="mb-1.5">
                                        <button onClick={() => toggleAccordion(drill.id, "movement")}
                                          className="w-full flex items-center justify-between px-2 py-1.5 rounded text-[10px] font-black transition-all"
                                          style={{ background: isAccordionOpen(drill.id, "movement") ? drill.color+"12" : "rgba(255,255,255,0.04)", color: isAccordionOpen(drill.id, "movement") ? drill.color : "rgba(255,255,255,0.6)", fontFamily: "Barlow Condensed", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                          <span>🏃 Movement Pattern</span>
                                          <motion.span animate={{ rotate: isAccordionOpen(drill.id, "movement") ? 180 : 0 }} transition={{ duration: 0.15 }} style={{ display: "inline-flex" }}><ChevronDown size={11} /></motion.span>
                                        </button>
                                        <AnimatePresence>
                                          {isAccordionOpen(drill.id, "movement") && (
                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} style={{ overflow: "hidden" }}>
                                              <div className="px-2 pt-2 pb-1 space-y-1">
                                                {drill.path.map((seg, i) => (
                                                  <div key={i} className="flex items-center gap-2 text-[9px]" style={{ color: "rgba(255,255,255,0.55)" }}>
                                                    <span className="font-black" style={{ color: drill.color, fontFamily: "Barlow Condensed" }}>{seg.from}→{seg.to}</span>
                                                    <span className="px-1.5 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.5)" }}>{seg.movement}</span>
                                                    <span style={{ color: "rgba(255,255,255,0.3)" }}>{seg.direction?.replace(/-/g, " ")}</span>
                                                  </div>
                                                ))}
                                              </div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                      {/* Accordion: Sport Applications */}
                                      <div className="mb-2">
                                        <button onClick={() => toggleAccordion(drill.id, "sports")}
                                          className="w-full flex items-center justify-between px-2 py-1.5 rounded text-[10px] font-black transition-all"
                                          style={{ background: isAccordionOpen(drill.id, "sports") ? drill.color+"12" : "rgba(255,255,255,0.04)", color: isAccordionOpen(drill.id, "sports") ? drill.color : "rgba(255,255,255,0.6)", fontFamily: "Barlow Condensed", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                          <span>🏅 Sport Applications</span>
                                          <motion.span animate={{ rotate: isAccordionOpen(drill.id, "sports") ? 180 : 0 }} transition={{ duration: 0.15 }} style={{ display: "inline-flex" }}><ChevronDown size={11} /></motion.span>
                                        </button>
                                        <AnimatePresence>
                                          {isAccordionOpen(drill.id, "sports") && (
                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} style={{ overflow: "hidden" }}>
                                              <div className="px-2 pt-2 pb-1 flex flex-wrap gap-1">
                                                {drill.sports.map((sport) => {
                                                  const sc = SPORT_COLORS[sport] ?? "#AAFF00";
                                                  return (
                                                    <span key={sport} className="flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold" style={{ background: sc+"15", color: sc, border: `1px solid ${sc}30`, fontFamily: "Barlow Condensed" }}>
                                                      {SPORT_ICONS[sport]} {sport}
                                                    </span>
                                                  );
                                                })}
                                              </div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                      {/* Action buttons */}
                                      <div className="flex gap-2 pt-1">
                                        <button
                                          onClick={() => { handleSelectDrill(drill); setFloatingPanel(null); if (autoPlayAll) { setAutoPlayAll(false); if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current); } }}
                                          className="flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded text-[10px] font-black transition-all"
                                          style={{ background: drill.color+"18", border: `1px solid ${drill.color}40`, color: drill.color, fontFamily: "Barlow Condensed", letterSpacing: "0.06em", textTransform: "uppercase" }}
                                        >
                                          <Play size={10} /> Load on Field
                                        </button>
                                        <button
                                          onClick={() => {
                                            const desc = encodeURIComponent(drill.description + " Coaching cues: " + drill.coachingPoints.join("; "));
                                            navigate(`/video-analysis?drillId=${encodeURIComponent(drill.id)}&drillName=${encodeURIComponent(drill.name)}&description=${desc}`);
                                          }}
                                          className="flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded text-[10px] font-black transition-all"
                                          style={{ background: "rgba(251,146,60,0.15)", border: "1px solid rgba(251,146,60,0.4)", color: "#fb923c", fontFamily: "Barlow Condensed", letterSpacing: "0.06em", textTransform: "uppercase" }}
                                        >
                                          <Video size={10} /> Analyze in AI
                                        </button>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {/* Footer */}
                  <div className="flex-shrink-0 flex items-center justify-between px-4 py-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.3)" }}>
                    <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "Barlow Condensed" }}>{filteredDrills.length} drills . Click to load on field</span>
                    <button onClick={handleToggleAutoPlay}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                      style={{ background: autoPlayAll ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${autoPlayAll ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.1)"}`, color: autoPlayAll ? "#AAFF00" : "rgba(255,255,255,0.4)", fontFamily: "Barlow Condensed, sans-serif" }}>
                      <ListVideo size={10} />{autoPlayAll ? "STOP AUTO-PLAY" : "AUTO-PLAY ALL"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* -- ENVIRONMENTS BUTTON + PANEL -- */}
          <div className="relative">
            <button
              onClick={() => toggleFloating("environments")}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-black transition-all"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                background: floatingPanel === "environments" ? `${LANDSCAPE_COLORS[landscape]?.label ?? "#AAFF00"}22` : "rgba(8,12,18,0.88)",
                border: `1px solid ${floatingPanel === "environments" ? (LANDSCAPE_COLORS[landscape]?.label ?? "#AAFF00")+"55" : "rgba(255,255,255,0.12)"}`,
                color: floatingPanel === "environments" ? (LANDSCAPE_COLORS[landscape]?.label ?? "#AAFF00") : "rgba(255,255,255,0.75)",
                boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
                backdropFilter: "blur(12px)",
              }}
            >
              <span style={{ fontSize: "13px" }}>🏟️</span>
              <span>FIELD: {LANDSCAPE_LABELS[landscape] ?? landscape.toUpperCase()}</span>
              {landscapeAuto && <span className="text-[9px] px-1 py-0.5 rounded" style={{ background: "rgba(170,255,0,0.15)", color: "#AAFF00" }}>⚡AUTO</span>}
              <motion.span animate={{ rotate: floatingPanel === "environments" ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ display: "inline-flex" }}>
                <ChevronRight size={11} style={{ transform: "rotate(90deg)" }} />
              </motion.span>
            </button>

            <AnimatePresence>
              {floatingPanel === "environments" && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="absolute left-0 top-full mt-2"
                  style={{
                    width: "min(340px, calc(100vw - 16px))",
                    background: "rgba(8,12,18,0.97)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
                    backdropFilter: "blur(24px)",
                    padding: "16px",
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-black tracking-widest uppercase" style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.75)" }}>🏟️ Field Environment</span>
                    <button onClick={() => setFloatingPanel(null)} className="text-muted-foreground hover:text-white"><X size={13} /></button>
                  </div>
                  {/* Auto toggle */}
                  <button onClick={() => setLandscapeAuto((a) => !a)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold mb-3 transition-all"
                    style={{ background: landscapeAuto ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${landscapeAuto ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.1)"}`, color: landscapeAuto ? "#AAFF00" : "rgba(255,255,255,0.5)", fontFamily: "Barlow Condensed, sans-serif" }}>
                    <Zap size={12} />
                    <span>⚡ AUTO-SWITCH (follows sport)</span>
                    {landscapeAuto && <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded" style={{ background: "rgba(170,255,0,0.2)", color: "#AAFF00" }}>ON</span>}
                  </button>
                  {/* Field grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.entries(LANDSCAPE_LABELS) as [LandscapeType, string][]).map(([id, label]) => {
                      const lc = LANDSCAPE_COLORS[id];
                      const isActive = landscape === id;
                      const fieldEmojis: Record<string, string> = { football: "🏈", soccer: "⚽", basketball: "🏀", baseball: "⚾", tennis: "🎾", hockey: "🏒", lacrosse: "🥍", rugby: "🏉", track: "🏃", turf: "🏟️" };
                      return (
                        <button key={id} onClick={() => { setLandscape(id); setLandscapeAuto(false); setFloatingPanel(null); }}
                          className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-bold transition-all"
                          style={{ background: isActive ? `${lc.label}18` : "rgba(255,255,255,0.04)", border: `1px solid ${isActive ? `${lc.label}50` : "rgba(255,255,255,0.07)"}`, color: isActive ? lc.label : "rgba(255,255,255,0.55)", fontFamily: "Barlow Condensed, sans-serif", boxShadow: isActive ? `0 0 12px ${lc.label}20` : "none" }}>
                          <span style={{ fontSize: "14px" }}>{fieldEmojis[id] ?? "🏟️"}</span>
                          <div className="text-left">
                            <div className="font-black text-[11px]" style={{ letterSpacing: "0.05em" }}>{label}</div>
                            {isActive && <div className="text-[8px] opacity-60">ACTIVE</div>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {/* Lighting row */}
                  <div className="mt-3 pt-3 flex items-center gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
                    <span className="text-[10px] font-bold" style={{ fontFamily: "Barlow Condensed", color: "rgba(255,255,255,0.4)" }}>LIGHTING</span>
                    <div className="flex-1 flex gap-1">
                      <LightingControl config={lighting} onChange={setLighting} />
                      <DayNightToggle isDay={isDay} onChange={handleDayNightToggle} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ===== TOP-RIGHT FLOATING PANELS (Details, Equipment, Progression, Video, Football) ===== */}
        <div className="absolute top-3 right-3 z-30 hidden md:flex flex-col gap-2 items-end">

          {/* Panel trigger buttons row */}
          <div className="flex items-center gap-1.5">
            {/* Drill name badge */}
            {selectedDrill && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs" style={{ background: "rgba(8,12,18,0.88)", border: `1px solid ${selectedDrill.color}40`, backdropFilter: "blur(12px)", boxShadow: "0 4px 16px rgba(0,0,0,0.5)" }}>
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: selectedDrill.color, boxShadow: `0 0 6px ${selectedDrill.color}` }} />
                <span className="font-black text-[11px] tracking-wide" style={{ fontFamily: "Barlow Condensed, sans-serif", color: selectedDrill.color, textTransform: "uppercase" }}>{selectedDrill.shortName ?? selectedDrill.name}</span>
                <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.3)" }}>{currentDrillIndex + 1}/{DRILLS.length}</span>
              </div>
            )}

            {/* View toggles */}
            <button onClick={() => setSimulatorView((mode) => mode === "tactical" ? "three-d" : "tactical")}
              className="flex items-center gap-1.5 px-2 py-2 rounded-lg transition-all text-[10px] font-black" title="Switch between tactical and 3D field views"
              style={{ fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.05em", background: simulatorView === "three-d" ? "rgba(125,211,252,0.15)" : "rgba(8,12,18,0.88)", border: `1px solid ${simulatorView === "three-d" ? "rgba(125,211,252,0.5)" : "rgba(255,255,255,0.12)"}`, color: simulatorView === "three-d" ? "#7dd3fc" : "rgba(255,255,255,0.5)", backdropFilter: "blur(12px)" }}>
              <Layers size={13} /> {simulatorView === "three-d" ? "3D" : "2D"}
            </button>
            <button onClick={() => setShowPath((p) => !p)}
              className="p-2 rounded-lg transition-all" title="Toggle path"
              style={{ background: showPath ? "rgba(170,255,0,0.12)" : "rgba(8,12,18,0.88)", border: `1px solid ${showPath ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.12)"}`, color: showPath ? "#AAFF00" : "rgba(255,255,255,0.5)", backdropFilter: "blur(12px)" }}>
              {showPath ? <Eye size={13} /> : <EyeOff size={13} />}
            </button>
            <button onClick={() => setShowLabels((l) => !l)}
              className="p-2 rounded-lg transition-all" title="Toggle labels"
              style={{ background: showLabels ? "rgba(170,255,0,0.12)" : "rgba(8,12,18,0.88)", border: `1px solid ${showLabels ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.12)"}`, color: showLabels ? "#AAFF00" : "rgba(255,255,255,0.5)", backdropFilter: "blur(12px)" }}>
              <Tag size={13} />
            </button>
            <button onClick={handleCopyShareLink}
              className="p-2 rounded-lg transition-all" title="Share link"
              style={{ background: shareCopied ? "rgba(170,255,0,0.12)" : "rgba(8,12,18,0.88)", border: `1px solid ${shareCopied ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.12)"}`, color: shareCopied ? "#AAFF00" : "rgba(255,255,255,0.5)", backdropFilter: "blur(12px)" }}>
              {shareCopied ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>

          {/* Panel tabs row */}
          <div className="flex items-center gap-1">
            {([
              { id: "details", icon: <BookOpen size={12} />, label: "Details", color: "#AAFF00" },
              { id: "equipment", icon: <Dumbbell size={12} />, label: "Equipment", color: "#F59E0B", badge: activeEquipment.length > 0 ? activeEquipment.length : undefined },
              { id: "progression", icon: <TrendingUp size={12} />, label: "Progress", color: "#22C55E" },
              { id: "video", icon: <Video size={12} />, label: "AI Video", color: "#8B5CF6" },
              { id: "football", icon: <span style={{ fontSize: "12px" }}>🏈</span>, label: "Positions", color: "#F97316" },
              { id: "avatars", icon: <Sparkles size={12} />, label: "Avatars", color: getRunnerAvatar(runnerAvatarId).accent },
            ] as { id: Exclude<FloatingPanel, null | "drills" | "environments">, icon: React.ReactNode, label: string, color: string, badge?: number }[]).map(({ id, icon, label, color, badge }) => (
              <button key={id} onClick={() => toggleFloating(id)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-black transition-all"
                style={{ fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.06em", textTransform: "uppercase", background: floatingPanel === id ? color+"22" : "rgba(8,12,18,0.88)", border: `1px solid ${floatingPanel === id ? color+"55" : "rgba(255,255,255,0.12)"}`, color: floatingPanel === id ? color : "rgba(255,255,255,0.6)", backdropFilter: "blur(12px)", boxShadow: floatingPanel === id ? `0 0 12px ${color}20` : "0 4px 16px rgba(0,0,0,0.4)" }}>
                {icon}{label}
                {badge !== undefined && <span className="px-1 rounded-full text-[8px] font-black" style={{ background: color, color: "#000" }}>{badge}</span>}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <AnimatePresence mode="wait">
            {floatingPanel && !["drills", "environments"].includes(floatingPanel) && (
              <motion.div
                key={floatingPanel}
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{
                  width: "min(300px, calc(100vw - 16px))",
                  maxHeight: "min(calc(100vh - 200px), 80dvh)",
                  background: "rgba(8,12,18,0.97)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 12,
                  boxShadow: "0 20px 60px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.04)",
                  backdropFilter: "blur(24px)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* Panel header */}
                <div className="flex-shrink-0 flex items-center justify-between px-4 py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                  <span className="text-xs font-black tracking-widest uppercase" style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.7)" }}>
                    {floatingPanel === "details" && "📊 Drill Details"}
                    {floatingPanel === "equipment" && "🏋️ Equipment"}
                    {floatingPanel === "progression" && "📈 Progression"}
                    {floatingPanel === "video" && "🎥 AI Video Analysis"}
                    {floatingPanel === "football" && "🏈 Position Drills"}
                    {floatingPanel === "avatars" && "✨ 3D Runner Avatars"}
                  </span>
                  <button onClick={() => setFloatingPanel(null)} className="text-muted-foreground hover:text-white transition-colors"><X size={13} /></button>
                </div>
                {/* Panel body */}
                <div className="flex-1 overflow-hidden">
                  {floatingPanel === "details" && <DrillStats drill={selectedDrill} />}
                  {floatingPanel === "equipment" && (
                    <EquipmentPanel selectedEquipment={activeEquipment} onEquipmentChange={setActiveEquipment} selectedDrill={selectedDrill} progressionLevel={progressionLevel} />
                  )}
                  {floatingPanel === "progression" && (
                    <ProgressionSystem progressionLevel={progressionLevel} onLevelChange={setProgressionLevel}
                      onSelectDrill={(drill) => { handleSelectDrill(drill); setFloatingPanel(null); }}
                      onEquipmentChange={setActiveEquipment} />
                  )}
                  {floatingPanel === "video" && (
                    <VideoAnalysisStudio shareUrl={shareUrl}
                      onDrillDetected={(drillName) => {
                        const match = DRILLS.find((d) => d.name.toLowerCase().includes(drillName.toLowerCase()) || drillName.toLowerCase().includes(d.shortName?.toLowerCase() ?? ""));
                        if (match) { handleSelectDrill(match); setFloatingPanel("details"); toast.success(`Loaded: ${match.name}`); }
                        else { toast.info(`Detected: ${drillName} -- not in library, try Custom Builder`); }
                      }} />
                  )}
                  {floatingPanel === "football" && (
                    <PositionDrillsToolbox
                      onDrillSelect={(drill: PositionDrill, position: FootballPosition) => {
                        setLandscape("football"); setLandscapeAuto(false); setAppMode("library");
                        const match = DRILLS.find(d => d.name.toLowerCase().includes(drill.name.toLowerCase().split(" ")[0]) || drill.name.toLowerCase().includes(d.shortName?.toLowerCase() ?? ""));
                        if (match) { handleSelectDrill(match); setFloatingPanel("details"); toast.success(`Loaded: ${match.name} (${position.name})`); }
                        else { toast.info(`${drill.name} -- ${position.name} drill. Set up ${drill.coneCount} cones!`); }
                      }} />
                  )}
                  {floatingPanel === "avatars" && (
                    <div className="h-full overflow-y-auto p-3" style={{ scrollbarWidth: "thin" }}>
                      <div className="rounded-lg border p-2.5 mb-3" style={{ borderColor: "rgba(125,211,252,0.24)", background: "rgba(125,211,252,0.06)" }}>
                        <p className="text-[10px] leading-4" style={{ color: "rgba(255,255,255,0.62)" }}>Original AI-generated sports archetypes. Select a runner, then switch to <b style={{ color: "#7dd3fc" }}>3D</b> to orbit the live drill field.</p>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {RUNNER_AVATARS.map((avatar) => {
                          const selected = runnerAvatarId === avatar.id;
                          return <button key={avatar.id} onClick={() => { setRunnerAvatarId(avatar.id); toast.success(`${avatar.name} loaded for the drill.`); }} className="group flex items-center gap-2.5 rounded-lg border p-2 text-left transition-all" style={{ borderColor: selected ? `${avatar.accent}80` : "rgba(255,255,255,0.09)", background: selected ? `${avatar.accent}14` : "rgba(255,255,255,0.025)", boxShadow: selected ? `0 0 14px ${avatar.accent}15` : "none" }}>
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border" style={{ borderColor: `${avatar.accent}55`, background: avatar.secondary }}>
                              {avatar.imageUrl ? <img src={avatar.imageUrl} alt="" className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-110" /> : <span className="flex h-full items-center justify-center text-lg">🏃</span>}
                            </div>
                            <div className="min-w-0 flex-1"><div className="flex items-center gap-1.5"><span className="truncate text-[11px] font-black uppercase tracking-wide" style={{ fontFamily: "Barlow Condensed, sans-serif", color: selected ? avatar.accent : "rgba(255,255,255,0.78)" }}>{avatar.name}</span>{selected && <Check size={11} style={{ color: avatar.accent }} />}</div><p className="mt-0.5 text-[9px] font-black tracking-[0.08em]" style={{ color: avatar.accent }}>{avatar.callSign}</p><p className="mt-1 text-[9px] leading-3" style={{ color: "rgba(255,255,255,0.4)" }}>{avatar.description}</p></div>
                          </button>;
                        })}
                      </div>
                      <RunnerIdentityEditor identity={runnerIdentity} onChange={handleRunnerIdentityChange} compact />
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button onClick={() => setSimulatorView("three-d")} className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[10px] font-black uppercase tracking-[0.08em]" style={{ background: "rgba(125,211,252,0.16)", border: "1px solid rgba(125,211,252,0.42)", color: "#7dd3fc", fontFamily: "Barlow Condensed, sans-serif" }}><Layers size={12} /> 3D field</button>
                        <button onClick={handleExport3DClip} disabled={!selectedDrill || isExporting3D} className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[10px] font-black uppercase tracking-[0.08em] disabled:cursor-not-allowed disabled:opacity-45" style={{ background: "rgba(170,255,0,0.12)", border: "1px solid rgba(170,255,0,0.35)", color: "#AAFF00", fontFamily: "Barlow Condensed, sans-serif" }}><Download size={12} /> {isExporting3D ? "Recording" : "Export clip"}</button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ===== BOTTOM PLAYBACK BAR ===== */}
        <div
          className="absolute bottom-0 left-0 right-0 z-30 hidden md:flex items-center gap-2 px-4 py-2.5"
          style={{ background: "rgba(8,12,18,0.92)", borderTop: "1px solid rgba(170,255,0,0.1)", backdropFilter: "blur(16px)" }}
        >
          {/* Prev/Play/Reset/Next */}
          <button onClick={handlePrev} disabled={!selectedDrill} className="p-1.5 rounded-lg disabled:opacity-30 transition-all hover:bg-white/5" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }} title="Previous">
            <SkipBack size={14} />
          </button>
          <motion.button onClick={handlePlay} disabled={!selectedDrill || autoPlayAll}
            className="flex items-center gap-2 px-5 py-1.5 rounded-lg text-sm font-black disabled:opacity-40 transition-all"
            style={{ fontFamily: "Barlow Condensed, sans-serif", letterSpacing: "0.06em", textTransform: "uppercase", background: isPlaying && !autoPlayAll ? "rgba(249,115,22,0.15)" : "rgba(170,255,0,0.12)", border: `1px solid ${isPlaying && !autoPlayAll ? "rgba(249,115,22,0.4)" : "rgba(170,255,0,0.35)"}`, color: isPlaying && !autoPlayAll ? "#F97316" : "#AAFF00", boxShadow: isPlaying && !autoPlayAll ? "0 0 16px rgba(249,115,22,0.25)" : "0 0 16px rgba(170,255,0,0.2)" }}
            whileTap={{ scale: 0.95 }}>
            {isPlaying && !autoPlayAll ? <Pause size={14} /> : <Play size={14} />}
            {isPlaying && !autoPlayAll ? "PAUSE" : "PLAY"}
          </motion.button>
          <button onClick={handleReset} disabled={!selectedDrill} className="p-1.5 rounded-lg disabled:opacity-30 transition-all hover:bg-white/5" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }} title="Reset">
            <RotateCcw size={14} />
          </button>
          <button onClick={handleNext} disabled={!selectedDrill} className="p-1.5 rounded-lg disabled:opacity-30 transition-all hover:bg-white/5" style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }} title="Next">
            <SkipForward size={14} />
          </button>

          <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

          {/* Auto-play */}
          <motion.button onClick={handleToggleAutoPlay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
            style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", background: autoPlayAll ? "rgba(168,85,247,0.2)" : "rgba(168,85,247,0.08)", border: `1px solid ${autoPlayAll ? "rgba(168,85,247,0.6)" : "rgba(168,85,247,0.25)"}`, color: autoPlayAll ? "#C084FC" : "rgba(168,85,247,0.7)", boxShadow: autoPlayAll ? "0 0 12px rgba(168,85,247,0.25)" : "none" }}
            whileTap={{ scale: 0.95 }}>
            <ListVideo size={13} /><span>{autoPlayAll ? "Stop All" : "Simulate All"}</span>
          </motion.button>

          <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

          {/* Speed */}
          <div className="flex items-center gap-1.5">
            <Gauge size={12} style={{ color: "rgba(255,255,255,0.35)" }} />
            <div className="flex gap-0.5">
              {[0.5, 1, 1.5, 2].map((s) => (
                <button key={s} onClick={() => setSpeed(s)}
                  className="px-1.5 py-0.5 rounded-md text-xs transition-all"
                  style={{ background: speed === s ? "rgba(170,255,0,0.15)" : "transparent", border: `1px solid ${speed === s ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.08)"}`, color: speed === s ? "#AAFF00" : "rgba(255,255,255,0.35)", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, fontSize: "11px" }}>
                  {s}x
                </button>
              ))}
            </div>
          </div>

          <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

          {/* Equipment placement toolbar inline */}
          <EquipmentToolbar
            activeType={activeEquipType}
            onSelect={(t) => { setActiveEquipType(t); if (t) setEquipPlaceActive(true); }}
            placedCount={placedEquipment.length}
            onClearAll={() => setPlacedEquipment([])}
            enabled={equipPlaceActive}
            onToggle={() => { setEquipPlaceActive((v) => { if (v) setActiveEquipType(null); return !v; }); }}
          />

          {/* Drill metrics */}
          {selectedDrill && (
            <div className="ml-auto hidden lg:flex items-center gap-3 text-xs text-muted-foreground">
              <span><span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.coneCount}</span> cones</span>
              <span><span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.directionChanges}</span> cuts</span>
              <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.totalDistance}</span>
              <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.estimatedTime}</span>
            </div>
          )}
        </div>

        {/* ===== BOTTOM-LEFT: Field type label ===== */}
        <div className="absolute bottom-14 left-3 z-20 hidden md:flex items-center gap-1.5" style={{ pointerEvents: "none" }}>
          <span className="px-2.5 py-1 rounded-lg text-[10px]" style={{ background: "rgba(0,0,0,0.65)", border: `1px solid ${LANDSCAPE_COLORS[landscape]?.label ?? "rgba(255,255,255,0.15)"}40`, color: LANDSCAPE_COLORS[landscape]?.label ?? "rgba(255,255,255,0.5)", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", backdropFilter: "blur(4px)" }}>
            🏟 {LANDSCAPE_LABELS[landscape] ?? landscape.toUpperCase()}
          </span>
          {landscapeAuto && (
            <span className="px-1.5 py-1 rounded-lg text-[9px]" style={{ background: "rgba(170,255,0,0.1)", border: "1px solid rgba(170,255,0,0.25)", color: "#AAFF00", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.06em", backdropFilter: "blur(4px)" }}>⚡ AUTO</span>
          )}
        </div>

        {/* Movement legend overlay */}
        <div className="absolute bottom-12 right-3 z-20 hidden md:block" style={{ pointerEvents: "none" }}>
          <MovementLegend />
        </div>

      </div>

      <MobileSimulatorSheet
        activeSheet={mobileSheet}
        drills={DRILLS}
        filteredDrills={filteredDrills}
        selectedDrill={selectedDrill}
        selectedSport={selectedSport}
        sports={ALL_SPORTS}
        searchQuery={searchQuery}
        appMode={appMode}
        speed={speed}
        autoPlayAll={autoPlayAll}
        showPath={showPath}
        showLabels={showLabels}
        landscape={landscape}
        landscapeLabels={LANDSCAPE_LABELS}
        landscapeColors={LANDSCAPE_COLORS}
        activeEquipmentType={activeEquipType}
        equipmentPlacementEnabled={equipPlaceActive}
        placedEquipmentCount={placedEquipment.length}
        savedSetups={savedSetups}
        simulatorView={simulatorView}
        runnerAvatarId={runnerAvatarId}
        runnerAvatars={RUNNER_AVATARS}
        runnerIdentity={runnerIdentity}
        isExporting3D={isExporting3D}
        onClose={() => setMobileSheet(null)}
        onViewChange={(view) => {
          if (view === "saved" && mobileSheet === "tools") handleSaveCurrentSetup();
          setMobileSheet(view);
        }}
        onSelectDrill={(drill) => { handleModeSwitch("library"); handleSelectDrill(drill); setMobileSheet(null); }}
        onRestoreSetup={handleRestoreSavedSetup}
        onRemoveSetup={removeSetup}
        onSportChange={setSelectedSport}
        onSearchChange={setSearchQuery}
        onModeChange={(mode) => { handleModeSwitch(mode); if (mode === "custom") setMobileSheet(null); }}
        onSpeedChange={setSpeed}
        onToggleAutoPlay={handleToggleAutoPlay}
        onTogglePath={() => setShowPath((value) => !value)}
        onToggleLabels={() => setShowLabels((value) => !value)}
        onLandscapeChange={(value) => { setLandscape(value); setLandscapeAuto(false); }}
        onEquipmentSelect={(type) => { setActiveEquipType(type); if (type) setEquipPlaceActive(true); }}
        onEquipmentToggle={() => setEquipPlaceActive((value) => { if (value) setActiveEquipType(null); return !value; })}
        onClearEquipment={() => setPlacedEquipment([])}
        onSimulatorViewChange={(view) => {
          setSimulatorView(view);
          if (view === "three-d") {
            setEquipPlaceActive(false);
            setActiveEquipType(null);
          }
        }}
        onRunnerAvatarChange={(avatarId) => {
          setRunnerAvatarId(avatarId);
          toast.success(`${getRunnerAvatar(avatarId).name} loaded for the drill.`);
        }}
        onRunnerIdentityChange={handleRunnerIdentityChange}
        onExport3DClip={handleExport3DClip}
      />
      {/* Mobile bottom controls bar */}
      <MobileSimulatorControls
        isPlaying={isPlaying}
        speed={speed}
        selectedDrill={selectedDrill}
        drillCount={DRILLS.length}
        onPlayPause={handlePlay}
        onSpeedChange={setSpeed}
        onPrev={handlePrev}
        onNext={handleNext}
        onOpenDrillList={() => setMobileSheet("drills")}
        onOpenTools={() => setMobileSheet("tools")}
        onOpenSaved={() => setMobileSheet("saved")}
      />
    </div>
  );
}
