import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  ChevronRight,
  Dumbbell,
  Play,
  Shield,
  Target,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Video Upload",
    description: "Drag-and-drop MP4, MOV, and AVI files. Instant upload with real-time progress tracking.",
    color: "orange",
  },
  {
    icon: Brain,
    title: "AI Biomechanical Analysis",
    description: "Advanced AI models analyze joint angles, muscle activation, and movement phases in seconds.",
    color: "blue",
  },
  {
    icon: Target,
    title: "Cone Drill Tracking",
    description: "5-10-5, T-Drill, L-Drill and more — log times, split data, and agility scores.",
    color: "cyan",
  },
  {
    icon: BarChart3,
    title: "Form Score Dashboard",
    description: "Overall form score, phase breakdowns, and key biomechanical metrics in one view.",
    color: "orange",
  },
  {
    icon: Shield,
    title: "Coaching Tips",
    description: "AI-generated corrections targeting your specific errors with actionable fix recommendations.",
    color: "blue",
  },
  {
    icon: TrendingUp,
    title: "Progress History",
    description: "Track every analysis over time. See your improvement arc with timestamped records.",
    color: "cyan",
  },
];

const sports = [
  { label: "Running", icon: "🏃", description: "Stride mechanics, cadence, posture" },
  { label: "Catching", icon: "🏈", description: "Hand positioning, body alignment" },
  { label: "Cone Drills", icon: "🔶", description: "Agility, change of direction, speed" },
];

const stats = [
  { value: "94%", label: "Analysis Accuracy" },
  { value: "< 30s", label: "Processing Time" },
  { value: "12+", label: "Drill Types" },
  { value: "3", label: "Sport Disciplines" },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative overflow-hidden">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-16 bg-animated-mesh">
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.97 0.005 260) 1px, transparent 1px), linear-gradient(90deg, oklch(0.97 0.005 260) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Radial glow spots */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[oklch(0.72_0.22_35/0.06)] blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-[oklch(0.60_0.22_250/0.06)] blur-3xl pointer-events-none" />

        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="animate-fade-in inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[oklch(0.72_0.22_35/0.3)] bg-[oklch(0.72_0.22_35/0.08)] mb-8">
              <Zap className="w-3.5 h-3.5 text-[oklch(0.72_0.22_35)]" />
              <span className="text-xs font-semibold tracking-widest text-[oklch(0.72_0.22_35)] uppercase">
                AI-Powered Biomechanical Analysis
              </span>
            </div>

            {/* Headline */}
            <h1 className="animate-fade-in-up delay-100 font-display text-7xl md:text-9xl leading-none mb-6">
              <span className="block text-foreground">ELEVATE YOUR</span>
              <span className="block gradient-text-orange glow-text-orange">
                ATHLETIC FORM
              </span>
            </h1>

            <p className="animate-fade-in-up delay-200 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Upload your movement videos and receive instant AI-powered biomechanical analysis.
              Track running form, catching mechanics, and cone drill performance — all in one platform.
            </p>

            {/* CTAs */}
            <div className="animate-fade-in-up delay-300 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/analyze">
                <Button
                  size="lg"
                  className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold px-8 h-14 text-base glow-orange group"
                >
                  <Upload className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                  Start Analyzing
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/cone-drills">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-[oklch(0.60_0.22_250/0.4)] text-[oklch(0.80_0.18_200)] hover:bg-[oklch(0.60_0.22_250/0.1)] h-14 px-8 text-base"
                >
                  <Dumbbell className="w-5 h-5 mr-2" />
                  Cone Drill Library
                </Button>
              </Link>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 pt-12 border-t border-white/5">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="font-display text-4xl md:text-5xl gradient-text-orange mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground tracking-widest uppercase">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <div className="w-px h-12 bg-gradient-to-b from-transparent to-[oklch(0.72_0.22_35)]" />
          <div className="text-xs tracking-widest uppercase text-muted-foreground">Scroll</div>
        </div>
      </section>

      {/* ── Sports Section ────────────────────────────────────────────────── */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[oklch(0.60_0.22_250/0.03)] to-transparent" />
        <div className="container relative z-10">
          <div className="text-center mb-16">
            <p className="text-xs tracking-widest uppercase text-[oklch(0.60_0.22_250)] mb-3 font-semibold">
              Disciplines
            </p>
            <h2 className="font-display text-5xl md:text-6xl text-foreground">
              THREE SPORTS. ONE PLATFORM.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sports.map((sport) => (
              <Link key={sport.label} href="/analyze">
                <div className="group surface-card rounded-2xl p-8 cursor-pointer hover:border-[oklch(0.72_0.22_35/0.4)] transition-all duration-300 hover:bg-[oklch(0.13_0.018_260)]">
                  <div className="text-5xl mb-4">{sport.icon}</div>
                  <h3 className="font-display text-3xl text-foreground mb-2 group-hover:text-[oklch(0.72_0.22_35)] transition-colors">
                    {sport.label.toUpperCase()}
                  </h3>
                  <p className="text-muted-foreground text-sm">{sport.description}</p>
                  <div className="flex items-center gap-2 mt-4 text-[oklch(0.72_0.22_35)] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Analyze Now <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────────────── */}
      <section className="py-24 relative">
        <div className="container">
          <div className="text-center mb-16">
            <p className="text-xs tracking-widest uppercase text-[oklch(0.72_0.22_35)] mb-3 font-semibold">
              Platform Features
            </p>
            <h2 className="font-display text-5xl md:text-6xl text-foreground">
              BUILT FOR PERFORMANCE
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              const colorMap = {
                orange: {
                  bg: "bg-[oklch(0.72_0.22_35/0.1)]",
                  border: "border-[oklch(0.72_0.22_35/0.2)]",
                  icon: "text-[oklch(0.72_0.22_35)]",
                  hover: "hover:border-[oklch(0.72_0.22_35/0.5)]",
                },
                blue: {
                  bg: "bg-[oklch(0.60_0.22_250/0.1)]",
                  border: "border-[oklch(0.60_0.22_250/0.2)]",
                  icon: "text-[oklch(0.60_0.22_250)]",
                  hover: "hover:border-[oklch(0.60_0.22_250/0.5)]",
                },
                cyan: {
                  bg: "bg-[oklch(0.80_0.18_200/0.1)]",
                  border: "border-[oklch(0.80_0.18_200/0.2)]",
                  icon: "text-[oklch(0.80_0.18_200)]",
                  hover: "hover:border-[oklch(0.80_0.18_200/0.5)]",
                },
              }[feature.color] ?? {
                bg: "bg-[oklch(0.72_0.22_35/0.1)]",
                border: "border-[oklch(0.72_0.22_35/0.2)]",
                icon: "text-[oklch(0.72_0.22_35)]",
                hover: "hover:border-[oklch(0.72_0.22_35/0.5)]",
              };

              return (
                <div
                  key={feature.title}
                  className={`surface-card rounded-xl p-6 transition-all duration-300 ${colorMap.hover} group`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${colorMap.bg} border ${colorMap.border} flex items-center justify-center mb-4`}
                  >
                    <Icon className={`w-6 h-6 ${colorMap.icon}`} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 text-lg">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.72_0.22_35/0.08)] via-transparent to-[oklch(0.60_0.22_250/0.08)]" />
        <div className="absolute inset-0 border-y border-white/5" />
        <div className="container relative z-10 text-center">
          <Activity className="w-12 h-12 text-[oklch(0.72_0.22_35)] mx-auto mb-6 animate-glow-pulse" />
          <h2 className="font-display text-5xl md:text-7xl text-foreground mb-6">
            READY TO PERFORM?
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-10">
            Join athletes using AI-powered analysis to perfect their form, reduce injury risk, and unlock peak performance.
          </p>
          {isAuthenticated ? (
            <Link href="/analyze">
              <Button
                size="lg"
                className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold px-10 h-14 text-base glow-orange"
              >
                <Play className="w-5 h-5 mr-2" />
                Upload Your First Video
              </Button>
            </Link>
          ) : (
            <Button
              size="lg"
              className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold px-10 h-14 text-base glow-orange"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              <Zap className="w-5 h-5 mr-2" />
              Get Started Free
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[oklch(0.72_0.22_35)]" />
            <span className="font-display tracking-widest text-sm text-muted-foreground">
              APEX MOTION
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Biomechanical analysis powered by AI · Inspired by BASH Model (FAU mad-lab)
          </p>
        </div>
      </footer>
    </div>
  );
}
