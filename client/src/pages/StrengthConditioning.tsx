// ============================================================
// Strength & Conditioning Hub — Muscle Buster Integration
// Design: Dark cyberpunk/tactical sports science aesthetic
// Features:
//   • Partner hero banner with Muscle Buster branding
//   • Feature overview cards (7-Day Protocol, HIIT Timer, etc.)
//   • Full-width iframe embed of musclebuster.manus.space
//   • Cross-platform CTA: Complete Athlete program
// ============================================================

import { useState } from "react";
import {
  Dumbbell,
  Zap,
  Timer,
  Activity,
  Apple,
  Pill,
  ExternalLink,
  ChevronRight,
  Shield,
  TrendingUp,
  Target,
  Flame,
  ArrowLeft,
  Maximize2,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    icon: Dumbbell,
    title: "7-Day Workout Protocol",
    description:
      "Dorian Yates Heavy-Duty split — 4 training days, 3 rest days. Legs, Chest/Back, Arms/Shoulders, Full Body. Each day has ordered exercises with sets, reps, and coaching cues.",
    accent: "#AAFF00",
    tag: "PROTOCOL",
  },
  {
    icon: Timer,
    title: "HIIT Cardio Timer",
    description:
      "Interval training timer with customizable work/rest periods. Perfect for cone drill conditioning — combine agility work with metabolic conditioning.",
    accent: "#FF6B35",
    tag: "CONDITIONING",
  },
  {
    icon: TrendingUp,
    title: "Progression Calculator",
    description:
      "Yates Heavy-Duty progression system. Input your current load and reps to failure — the calculator outputs your next session's target weight for continuous overload.",
    accent: "#00D4FF",
    tag: "ANALYTICS",
  },
  {
    icon: Activity,
    title: "Muscle Map & BIO-Scanner",
    description:
      "Interactive anterior/posterior body map with targeted muscle group highlighting. See exactly which muscles are activated on each training day.",
    accent: "#FF3366",
    tag: "ANATOMY",
  },
  {
    icon: Apple,
    title: "Diet Plan Hub",
    description:
      "Nutrition planning aligned with training intensity. Caloric targets, macro splits, and meal timing for pre/post workout fueling.",
    accent: "#AAFF00",
    tag: "NUTRITION",
  },
  {
    icon: Pill,
    title: "Supplements Guide",
    description:
      "Evidence-based supplement stack recommendations. Creatine, protein, pre-workout, and recovery protocols timed to your training schedule.",
    accent: "#9B59B6",
    tag: "SUPPLEMENTS",
  },
];

const ATHLETE_BENEFITS = [
  {
    icon: Zap,
    title: "Explosive Power",
    text: "Strength training builds the fast-twitch muscle fibers that power your first-step explosiveness in cone drills.",
  },
  {
    icon: Shield,
    title: "Injury Prevention",
    text: "Balanced strength development protects joints and connective tissue from the high-impact demands of agility training.",
  },
  {
    icon: Target,
    title: "Change of Direction",
    text: "Posterior chain strength (hamstrings, glutes) directly improves deceleration and cut power in the 5-10-5 and L-Drill.",
  },
  {
    icon: Flame,
    title: "Metabolic Conditioning",
    text: "HIIT protocols build the aerobic base needed to sustain peak agility performance through full practice sessions.",
  },
];

export default function StrengthConditioning() {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);

  return (
    <div className="min-h-screen bg-[#0A0F0A] text-white">
      {/* Top nav bar */}
      <div className="sticky top-0 z-50 border-b border-[#AAFF00]/20 bg-[#0A0F0A]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <button className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm">
                <ArrowLeft className="w-4 h-4" />
                Back to Simulator
              </button>
            </Link>
            <span className="text-white/20">|</span>
            <div className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-[#AAFF00]" />
              <span className="text-sm font-bold tracking-wider text-white">
                STRENGTH & CONDITIONING
              </span>
            </div>
          </div>
          <a
            href="https://musclebuster.manus.space/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              size="sm"
              className="bg-[#AAFF00] text-black hover:bg-[#88CC00] font-bold text-xs gap-1"
            >
              <ExternalLink className="w-3 h-3" />
              OPEN MUSCLE BUSTER
            </Button>
          </a>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden border-b border-[#AAFF00]/10">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(#AAFF00 1px, transparent 1px), linear-gradient(90deg, #AAFF00 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0F0A]/60 to-[#0A0F0A]" />

        <div className="relative max-w-7xl mx-auto px-4 py-16 lg:py-24">
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8">
            <div className="flex-1">
              {/* Partner badge */}
              <div className="flex items-center gap-2 mb-4">
                <Badge className="bg-[#AAFF00]/20 text-[#AAFF00] border border-[#AAFF00]/40 text-xs font-bold tracking-widest px-3 py-1">
                  PARTNER PLATFORM
                </Badge>
                <Badge className="bg-white/10 text-white/60 border border-white/20 text-xs font-bold tracking-widest px-3 py-1">
                  CYBER-IRON ATHLETICS
                </Badge>
              </div>

              <h1 className="text-4xl lg:text-6xl font-black tracking-tight mb-4">
                <span className="text-white">STRENGTH &</span>
                <br />
                <span className="text-[#AAFF00]">CONDITIONING</span>
                <br />
                <span className="text-white/40 text-2xl lg:text-3xl font-bold">
                  POWERED BY MUSCLE BUSTER
                </span>
              </h1>

              <p className="text-white/60 text-lg max-w-xl leading-relaxed mb-6">
                The complete athlete trains both agility and strength. Integrate
                the Dorian Yates Heavy-Duty protocol with your cone drill
                training for explosive power, injury prevention, and elite
                conditioning.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="https://musclebuster.manus.space/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="bg-[#AAFF00] text-black hover:bg-[#88CC00] font-black text-sm gap-2 px-6 py-3">
                    <Dumbbell className="w-4 h-4" />
                    LAUNCH MUSCLE BUSTER
                    <ExternalLink className="w-3 h-3" />
                  </Button>
                </a>
                <a href="#embed-section">
                  <Button
                    variant="outline"
                    className="border-[#AAFF00]/40 text-[#AAFF00] hover:bg-[#AAFF00]/10 font-bold text-sm gap-2"
                  >
                    VIEW EMBEDDED
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </a>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3 lg:w-72">
              {[
                { label: "Training Days", value: "4", unit: "/ week" },
                { label: "Rest Days", value: "3", unit: "/ week" },
                { label: "Exercises", value: "2100+", unit: "in library" },
                { label: "Protocols", value: "7", unit: "day split" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/5 border border-[#AAFF00]/20 rounded-lg p-4 text-center"
                >
                  <div className="text-2xl font-black text-[#AAFF00]">
                    {stat.value}
                  </div>
                  <div className="text-xs text-white/40 font-bold tracking-wider mt-1">
                    {stat.unit}
                  </div>
                  <div className="text-xs text-white/60 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Why Strength Training for Athletes */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black tracking-wider text-white mb-2">
            WHY STRENGTH TRAINING{" "}
            <span className="text-[#AAFF00]">AMPLIFIES</span> AGILITY
          </h2>
          <p className="text-white/40 text-sm max-w-xl mx-auto">
            Cone drill performance is built in the weight room. Here's how
            Muscle Buster's protocol directly translates to field speed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {ATHLETE_BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-[#AAFF00]/30 transition-colors"
            >
              <benefit.icon className="w-8 h-8 text-[#AAFF00] mb-3" />
              <h3 className="font-black text-white text-sm tracking-wider mb-2">
                {benefit.title}
              </h3>
              <p className="text-white/50 text-xs leading-relaxed">
                {benefit.text}
              </p>
            </div>
          ))}
        </div>

        {/* Feature cards */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black tracking-wider text-white mb-2">
            MUSCLE BUSTER <span className="text-[#AAFF00]">FEATURES</span>
          </h2>
          <p className="text-white/40 text-sm">
            Everything you need for a complete strength & conditioning program.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group bg-white/5 border border-white/10 rounded-xl p-6 hover:border-white/20 transition-all hover:bg-white/[0.07]"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${feature.accent}20` }}
                >
                  <feature.icon
                    className="w-5 h-5"
                    style={{ color: feature.accent }}
                  />
                </div>
                <Badge
                  className="text-[10px] font-black tracking-widest border"
                  style={{
                    backgroundColor: `${feature.accent}15`,
                    color: feature.accent,
                    borderColor: `${feature.accent}40`,
                  }}
                >
                  {feature.tag}
                </Badge>
              </div>
              <h3 className="font-black text-white text-sm tracking-wider mb-2">
                {feature.title}
              </h3>
              <p className="text-white/50 text-xs leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Embedded Muscle Buster */}
      <div
        id="embed-section"
        className="border-t border-[#AAFF00]/20 bg-[#050A05]"
      >
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black tracking-wider text-white">
                MUSCLE BUSTER{" "}
                <span className="text-[#AAFF00]">LIVE PLATFORM</span>
              </h2>
              <p className="text-white/40 text-sm mt-1">
                Full access to the Cyber-Iron Athletics training system —
                embedded directly in your dashboard.
              </p>
            </div>
            <a
              href="https://musclebuster.manus.space/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                size="sm"
                className="border-[#AAFF00]/40 text-[#AAFF00] hover:bg-[#AAFF00]/10 font-bold gap-2"
              >
                <Maximize2 className="w-4 h-4" />
                FULL SCREEN
              </Button>
            </a>
          </div>

          {/* iframe container */}
          <div className="relative rounded-xl overflow-hidden border border-[#AAFF00]/20 bg-[#0A0F0A]">
            {/* Loading state */}
            {!iframeLoaded && !iframeError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A0F0A] z-10 min-h-[600px]">
                <div className="w-12 h-12 border-2 border-[#AAFF00]/30 border-t-[#AAFF00] rounded-full animate-spin mb-4" />
                <div className="text-[#AAFF00] font-black tracking-widest text-sm">
                  LOADING MUSCLE BUSTER...
                </div>
                <div className="text-white/30 text-xs mt-2">
                  Connecting to Cyber-Iron Athletics
                </div>
              </div>
            )}

            {/* Error fallback */}
            {iframeError && (
              <div className="flex flex-col items-center justify-center bg-[#0A0F0A] min-h-[600px] p-8 text-center">
                <Dumbbell className="w-16 h-16 text-[#AAFF00]/40 mb-4" />
                <h3 className="text-white font-black text-lg mb-2">
                  OPEN IN NEW TAB
                </h3>
                <p className="text-white/40 text-sm mb-6 max-w-md">
                  Some browsers restrict embedded content for security reasons.
                  Click below to open Muscle Buster in a new tab for the full
                  experience.
                </p>
                <a
                  href="https://musclebuster.manus.space/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="bg-[#AAFF00] text-black hover:bg-[#88CC00] font-black gap-2">
                    <ExternalLink className="w-4 h-4" />
                    LAUNCH MUSCLE BUSTER
                  </Button>
                </a>
              </div>
            )}

            {/* The actual iframe */}
            {!iframeError && (
              <iframe
                src="https://musclebuster.manus.space/"
                title="Muscle Buster — Cyber-Iron Athletics"
                className="w-full border-0"
                style={{
                  height: "900px",
                  display: iframeLoaded ? "block" : "block",
                  opacity: iframeLoaded ? 1 : 0,
                  transition: "opacity 0.4s ease",
                }}
                onLoad={() => setIframeLoaded(true)}
                onError={() => setIframeError(true)}
                allow="fullscreen"
                loading="lazy"
              />
            )}
          </div>

          {/* Attribution footer */}
          <div className="mt-4 flex items-center justify-between text-xs text-white/30">
            <span>
              Embedded from{" "}
              <a
                href="https://musclebuster.manus.space/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#AAFF00]/60 hover:text-[#AAFF00] transition-colors"
              >
                musclebuster.manus.space
              </a>{" "}
              — Cyber-Iron Athletics
            </span>
            <span>Powered by Manus Agentic Intensity</span>
          </div>
        </div>
      </div>

      {/* ── S&C Platform Navigation ── */}
      <div className="border-t border-white/10 bg-[#050A05]">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <Badge className="bg-[#AAFF00]/20 text-[#AAFF00] border border-[#AAFF00]/40 text-xs font-black tracking-widest px-3 py-1 mb-4">
              BUILT-IN PLATFORM
            </Badge>
            <h2 className="text-2xl font-black tracking-wider text-white mb-2">
              S&C <span className="text-[#AAFF00]">CONTENT PLATFORM</span>
            </h2>
            <p className="text-white/40 text-sm max-w-xl mx-auto">
              Post exercises, build workouts, and design multi-week programs — all classified using the ExRx.net movement system.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link href="/strength-conditioning/exercises">
              <div className="group bg-white/5 border border-white/10 rounded-xl p-6 hover:border-[#AAFF00]/40 hover:bg-[#AAFF00]/5 transition-all cursor-pointer">
                <Dumbbell className="w-8 h-8 text-[#AAFF00] mb-3" />
                <h3 className="font-black text-white text-sm tracking-wider mb-2 group-hover:text-[#AAFF00] transition-colors">EXERCISE LIBRARY</h3>
                <p className="text-white/50 text-xs leading-relaxed">Browse and post exercises with full ExRx classification — utility, mechanics, force, lateral pattern, muscle roles, and joint articulations.</p>
                <div className="mt-4 flex items-center gap-1 text-[#AAFF00] text-xs font-bold">
                  Browse Exercises <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
            <Link href="/strength-conditioning/workouts">
              <div className="group bg-white/5 border border-white/10 rounded-xl p-6 hover:border-[#AAFF00]/40 hover:bg-[#AAFF00]/5 transition-all cursor-pointer">
                <Activity className="w-8 h-8 text-[#AAFF00] mb-3" />
                <h3 className="font-black text-white text-sm tracking-wider mb-2 group-hover:text-[#AAFF00] transition-colors">WORKOUT BUILDER</h3>
                <p className="text-white/50 text-xs leading-relaxed">Assemble exercises into named workouts with sets, reps, rest periods, and coaching notes. Share with the community or keep private.</p>
                <div className="mt-4 flex items-center gap-1 text-[#AAFF00] text-xs font-bold">
                  Build Workouts <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
            <Link href="/strength-conditioning/programs">
              <div className="group bg-white/5 border border-white/10 rounded-xl p-6 hover:border-[#AAFF00]/40 hover:bg-[#AAFF00]/5 transition-all cursor-pointer">
                <TrendingUp className="w-8 h-8 text-[#AAFF00] mb-3" />
                <h3 className="font-black text-white text-sm tracking-wider mb-2 group-hover:text-[#AAFF00] transition-colors">PROGRAM BUILDER</h3>
                <p className="text-white/50 text-xs leading-relaxed">Design multi-week training programs with day-by-day workout assignments, rest days, and progression blocks up to 16 weeks.</p>
                <div className="mt-4 flex items-center gap-1 text-[#AAFF00] text-xs font-bold">
                  Design Programs <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Cross-platform CTA */}
      <div className="border-t border-[#AAFF00]/10 bg-gradient-to-b from-[#050A05] to-[#0A0F0A]">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <Badge className="bg-[#AAFF00]/20 text-[#AAFF00] border border-[#AAFF00]/40 text-xs font-black tracking-widest px-4 py-1 mb-6">
            COMPLETE ATHLETE PROGRAM
          </Badge>
          <h2 className="text-3xl lg:text-5xl font-black tracking-tight text-white mb-4">
            CONE DRILLS +{" "}
            <span className="text-[#AAFF00]">STRENGTH TRAINING</span>
            <br />
            <span className="text-white/40 text-xl lg:text-2xl font-bold">
              THE FORMULA FOR ELITE PERFORMANCE
            </span>
          </h2>
          <p className="text-white/50 text-base max-w-2xl mx-auto mb-8 leading-relaxed">
            Use Cone Drill Builder for agility, change-of-direction, and
            sport-specific movement patterns. Use Muscle Buster for raw
            strength, power development, and metabolic conditioning. Together,
            they build the complete athletic profile.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button className="bg-[#AAFF00] text-black hover:bg-[#88CC00] font-black text-sm gap-2 px-8 py-3">
                <Target className="w-4 h-4" />
                CONE DRILL SIMULATOR
              </Button>
            </Link>
            <a
              href="https://musclebuster.manus.space/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                className="border-[#AAFF00]/40 text-[#AAFF00] hover:bg-[#AAFF00]/10 font-black text-sm gap-2 px-8 py-3"
              >
                <Dumbbell className="w-4 h-4" />
                MUSCLE BUSTER
                <ExternalLink className="w-3 h-3" />
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
