import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Loader2,
  Plus,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ─── Drill Library ────────────────────────────────────────────────────────────

type DrillSport = "General" | "Football" | "Basketball";

interface DrillDefinition {
  id: string;
  label: string;
  aka: string;
  icon: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  focus: string;
  description: string;
  eliteBenchmark: string;
  averageBenchmark: string;
  cones: number;
  distance: string;
  color: "orange" | "blue" | "cyan";
  sport?: DrillSport;
  setup?: string;
  movementSequence?: string;
  coachingCues?: string[];
  mechanicsFocus?: string;
}

const DRILL_LIBRARY: DrillDefinition[] = [
  {
    id: "5-10-5 Shuttle",
    label: "5-10-5 Shuttle",
    aka: "Pro Agility",
    icon: "↔",
    difficulty: "Intermediate",
    focus: "Lateral Speed · Change of Direction",
    description:
      "Start at the middle cone. Sprint 5 yards right, touch the cone. Sprint 10 yards left, touch the cone. Sprint 5 yards back to the middle. Tests lateral quickness and change-of-direction ability.",
    eliteBenchmark: "< 4.0s",
    averageBenchmark: "4.4–4.8s",
    cones: 3,
    distance: "20 yards",
    color: "orange",
  },
  {
    id: "T-Drill",
    label: "T-Drill",
    aka: "T-Test",
    icon: "T",
    difficulty: "Intermediate",
    focus: "Multi-directional · Agility",
    description:
      "Sprint 10 yards to center cone. Shuffle 5 yards left. Shuffle 10 yards right. Shuffle 5 yards back to center. Backpedal to start. Tests multi-directional agility and footwork.",
    eliteBenchmark: "< 8.5s",
    averageBenchmark: "9.5–11.0s",
    cones: 4,
    distance: "30 yards",
    color: "blue",
  },
  {
    id: "L-Drill",
    label: "L-Drill",
    aka: "3-Cone Drill",
    icon: "L",
    difficulty: "Advanced",
    focus: "Bend Running · Acceleration",
    description:
      "Sprint 5 yards, touch cone. Sprint back to start. Sprint 5 yards, turn right, sprint 5 yards, circle the far cone, sprint back. Tests bend running and acceleration out of cuts.",
    eliteBenchmark: "< 6.9s",
    averageBenchmark: "7.5–8.5s",
    cones: 3,
    distance: "15 yards",
    color: "cyan",
  },
  {
    id: "Box Drill",
    label: "Box Drill",
    aka: "4-Corner Drill",
    icon: "□",
    difficulty: "Beginner",
    focus: "Footwork · Coordination",
    description:
      "Set 4 cones in a 5-yard square. Sprint forward, shuffle right, backpedal, shuffle left back to start. Tests all four movement directions and footwork coordination.",
    eliteBenchmark: "< 4.5s",
    averageBenchmark: "5.0–6.0s",
    cones: 4,
    distance: "20 yards",
    color: "orange",
  },
  {
    id: "Illinois Agility",
    label: "Illinois Agility",
    aka: "Illinois Test",
    icon: "S",
    difficulty: "Advanced",
    focus: "Speed · Agility · Endurance",
    description:
      "Lie face down at start. On signal, sprint forward, weave through 4 middle cones, sprint back. One of the most comprehensive agility tests measuring speed, agility, and coordination.",
    eliteBenchmark: "< 15.2s",
    averageBenchmark: "16.5–18.0s",
    cones: 8,
    distance: "60 yards",
    color: "blue",
  },
  {
    id: "Pro Agility",
    label: "Pro Agility",
    aka: "Short Shuttle",
    icon: "⟺",
    difficulty: "Beginner",
    focus: "Burst Speed · Quick Cuts",
    description:
      "Same as 5-10-5. A staple of the NFL Combine. Start in a 3-point stance. Tests first-step quickness and lateral burst speed over a short distance.",
    eliteBenchmark: "< 4.0s",
    averageBenchmark: "4.3–4.7s",
    cones: 3,
    distance: "20 yards",
    color: "cyan",
  },
  {
    id: "3 Cone Drill",
    label: "3 Cone Drill",
    aka: "L-Drill Variant",
    icon: "△",
    difficulty: "Intermediate",
    focus: "Hip Flexibility · Bend Speed",
    description:
      "Three cones in an L-shape. Sprint 5 yards, back 5 yards, sprint 5 yards, circle the cone, sprint 5 yards, circle the far cone, return. Tests hip flexibility and bend-running speed.",
    eliteBenchmark: "< 6.9s",
    averageBenchmark: "7.2–8.0s",
    cones: 3,
    distance: "15 yards",
    color: "orange",
  },
  // ── Football: multi-directional change of direction ──────────────────────
  {
    id: "Football W-Drill",
    label: "Football W-Drill",
    aka: "Defensive Back W-Drill",
    icon: "W",
    difficulty: "Advanced",
    focus: "Backpedal · 45° Break · Hip Turn",
    description: "A five-cone pattern built for defensive backs and receivers. Backpedal from the start, plant and drive on alternating 45° angles, then finish with a vertical burst. Emphasizes efficient hip transitions and acceleration out of each break.",
    eliteBenchmark: "< 7.0s",
    averageBenchmark: "7.8–9.0s",
    cones: 5,
    distance: "30 yards",
    color: "cyan",
    sport: "Football",
    setup: "Place five cones in a W, with 5-yard diagonals. Begin at the bottom-left cone in an athletic backpedal stance.",
    movementSequence: "Backpedal → 45° plant and drive → hip flip → 45° break → vertical finish",
    coachingCues: ["Sink hips before each break", "Plant outside the frame of the body", "Turn the hips, then accelerate", "Keep eyes level through the transition"],
    mechanicsFocus: "Penultimate braking, hip internal/external rotation, and first-three-step re-acceleration.",
  },
  {
    id: "Football Mirror Shuffle Break",
    label: "Mirror Shuffle & Break",
    aka: "DB Mirror Drill",
    icon: "↹",
    difficulty: "Intermediate",
    focus: "Lateral Shuffle · Crossover · Break",
    description: "Move laterally between three cones, switching from a square shuffle to a crossover run on the coach’s directional cue. Finish with a downhill burst through the final cone to train reactive coverage footwork.",
    eliteBenchmark: "< 6.2s",
    averageBenchmark: "6.8–8.0s",
    cones: 3,
    distance: "18 yards",
    color: "orange",
    sport: "Football",
    setup: "Place three cones 3 yards apart in a line; add a finish cone 9 yards forward from the middle cone.",
    movementSequence: "Shuffle → crossover → decelerate → direction change → burst",
    coachingCues: ["Do not click the heels during the shuffle", "Use crossover only to gain ground", "Brake with short steps before the cut", "Drive the first two steps forward"],
    mechanicsFocus: "Lateral base-of-support control, deceleration, and transition from lateral to linear speed.",
  },
  {
    id: "Football Route Break Circuit",
    label: "Route Break Circuit",
    aka: "Receiver / DB Break Drill",
    icon: "⌁",
    difficulty: "Advanced",
    focus: "Stem Speed · Break Angle · Comeback",
    description: "Sprint through a route stem, execute a 45° speed cut, re-accelerate, then plant for a comeback break. This multi-directional circuit trains route-running separation and defensive recovery mechanics.",
    eliteBenchmark: "< 6.5s",
    averageBenchmark: "7.2–8.5s",
    cones: 4,
    distance: "28 yards",
    color: "blue",
    sport: "Football",
    setup: "Set a start cone, a 10-yard stem cone, a 5-yard 45° break cone, and a 5-yard comeback cone.",
    movementSequence: "Sprint stem → 45° speed cut → re-accelerate → hard plant → comeback break",
    coachingCues: ["Lower the hips one step before the cut", "Attack the cone before changing angle", "Snap the head and shoulders through the break", "Exit with decisive first steps"],
    mechanicsFocus: "Cutting angle versus entry speed, braking impulse, and force transfer through the hip.",
  },
  {
    id: "Football Pursuit Figure Eight",
    label: "Pursuit Figure Eight",
    aka: "Open-Field Pursuit",
    icon: "∞",
    difficulty: "Intermediate",
    focus: "Arc Running · Redirect · Pursuit Angle",
    description: "Sprint around two cones in a figure-eight, maintaining a low lean through each arc before redirecting to a finish cone. Builds open-field pursuit angles, change-of-direction control, and acceleration off curved paths.",
    eliteBenchmark: "< 8.0s",
    averageBenchmark: "8.8–10.2s",
    cones: 3,
    distance: "32 yards",
    color: "cyan",
    sport: "Football",
    setup: "Place two cones 5 yards apart with a finish cone 10 yards beyond the midpoint.",
    movementSequence: "Sprint → curved arc → redirect → curved arc → forward finish",
    coachingCues: ["Lean from the ankles through the arc", "Keep stride rhythm through the curve", "Plant beneath the hips to redirect", "Accelerate out of the final turn"],
    mechanicsFocus: "Curvilinear sprint mechanics, lateral ground-force application, and exit acceleration.",
  },
  {
    id: "Football Goal Line Four Corner",
    label: "Goal Line 4-Corner",
    aka: "Linebacker Flow Drill",
    icon: "◆",
    difficulty: "Intermediate",
    focus: "Shuffle · Drop Step · Forward Trigger",
    description: "Navigate a compact four-corner box with shuffle, drop-step, backpedal, and downhill trigger actions. A space-efficient drill for linebackers and hybrid defenders who must transition between run fits and pass drops.",
    eliteBenchmark: "< 5.4s",
    averageBenchmark: "6.0–7.0s",
    cones: 4,
    distance: "20 yards",
    color: "orange",
    sport: "Football",
    setup: "Set four cones in a 5-yard square. Start in a linebacker-ready stance at the near-left cone.",
    movementSequence: "Shuffle → drop step → backpedal → plant → downhill sprint",
    coachingCues: ["Keep the chest over the knees", "Open the hip instead of crossing too early", "Stay quiet through the deceleration", "Trigger forward off the outside foot"],
    mechanicsFocus: "Frontal-plane hip stability, drop-step mechanics, and short-area forward impulse.",
  },
  // ── Basketball: multi-directional court movement ──────────────────────────
  {
    id: "Basketball Lane Slide Closeout",
    label: "Lane Slide & Closeout",
    aka: "Defensive Slide Closeout",
    icon: "▱",
    difficulty: "Intermediate",
    focus: "Defensive Slide · Closeout · Backpedal",
    description: "Slide across the lane, close out to the wing cone under control, retreat with a backpedal, and finish with a lateral recovery. Trains court-specific defensive movement without crossing the feet during the slide.",
    eliteBenchmark: "< 7.5s",
    averageBenchmark: "8.5–10.0s",
    cones: 4,
    distance: "24 yards",
    color: "blue",
    sport: "Basketball",
    setup: "Set two cones lane-width apart, a wing cone 6 yards forward, and a recovery cone 6 yards back from the wing.",
    movementSequence: "Defensive slide → diagonal closeout → backpedal → lateral recovery",
    coachingCues: ["Push, do not hop, through the slide", "Arrive high hands / low hips on the closeout", "Chop steps into the closeout", "Recover with the hips square"],
    mechanicsFocus: "Lateral force production, closeout braking, and controlled deceleration in a low stance.",
  },
  {
    id: "Basketball Star Reaction",
    label: "Basketball Star Reaction",
    aka: "Five-Point Star Drill",
    icon: "★",
    difficulty: "Advanced",
    focus: "Multi-Angle Cuts · Reaction · Burst",
    description: "Attack a five-cone star pattern from the center, returning to the middle after each point. The athlete uses different locomotion patterns—sprint, shuffle, crossover, and backpedal—to mimic reactive game movement.",
    eliteBenchmark: "< 11.0s",
    averageBenchmark: "12.5–15.0s",
    cones: 5,
    distance: "35 yards",
    color: "cyan",
    sport: "Basketball",
    setup: "Place one center cone and four outside cones 4–5 yards away in diagonal and lateral directions.",
    movementSequence: "Burst → plant → return → shuffle → crossover → backpedal",
    coachingCues: ["Stay low through the center cone", "Make every return step decisive", "Plant the whole foot under the body", "Use crossover only when covering distance"],
    mechanicsFocus: "Reactive multi-planar movement, COM control, and short ground-contact transitions.",
  },
  {
    id: "Basketball Baseline Elbow L-Drill",
    label: "Baseline-to-Elbow L-Drill",
    aka: "Basketball L-Cut",
    icon: "L",
    difficulty: "Intermediate",
    focus: "Sprint · Slide · Curl · Re-Accelerate",
    description: "Sprint from the baseline cone to the elbow, slide laterally to the wing, curl around the far cone, then accelerate back toward the finish. Mirrors multi-directional movements used in cuts, closeouts, and help-side recovery.",
    eliteBenchmark: "< 8.5s",
    averageBenchmark: "9.5–11.5s",
    cones: 4,
    distance: "30 yards",
    color: "orange",
    sport: "Basketball",
    setup: "Create an L with a baseline, elbow, wing, and finish cone, each 5–7 yards apart.",
    movementSequence: "Sprint → defensive slide → curved curl → acceleration",
    coachingCues: ["Sprint through the elbow cone", "Do not rise during the slide", "Lean into the curl rather than braking upright", "Win the first two steps after the turn"],
    mechanicsFocus: "Transition from linear sprinting to lateral movement and curved re-acceleration.",
  },
  {
    id: "Basketball 4 Corner Recovery",
    label: "4-Corner Recovery",
    aka: "Paint Recovery Drill",
    icon: "□",
    difficulty: "Beginner",
    focus: "Shuffle · Sprint · Backpedal · Turn",
    description: "Use a court-sized square to blend defensive slide, sprint, backpedal, and turn-and-run actions. The drill reinforces keeping the hips down and recovering to balanced defensive posture after every direction change.",
    eliteBenchmark: "< 6.5s",
    averageBenchmark: "7.5–9.0s",
    cones: 4,
    distance: "24 yards",
    color: "blue",
    sport: "Basketball",
    setup: "Place four cones in a 6-yard square, using a lane or half-court reference when available.",
    movementSequence: "Slide → sprint → backpedal → turn and run → slide",
    coachingCues: ["Keep feet wider than hips", "Avoid heel clicks on the slide", "Open the hip before turning to sprint", "Re-establish stance before the next action"],
    mechanicsFocus: "Defensive stance endurance, hip mobility, and transition efficiency.",
  },
  {
    id: "Basketball X-Out Closeout",
    label: "X-Out Closeout",
    aka: "Shell Drill Footwork",
    icon: "✕",
    difficulty: "Advanced",
    focus: "Diagonal Sprint · Closeout · Recover",
    description: "Sprint on diagonal X patterns between four perimeter cones, decelerating into each closeout and recovering with a drop step. Builds repeated closeout mechanics and diagonal recovery speed for team-defense actions.",
    eliteBenchmark: "< 9.0s",
    averageBenchmark: "10.5–12.5s",
    cones: 4,
    distance: "36 yards",
    color: "cyan",
    sport: "Basketball",
    setup: "Place four cones in an 8-yard square. Run diagonally from corner to corner before recovering to the next point.",
    movementSequence: "Diagonal sprint → chop-step closeout → drop step → diagonal recovery",
    coachingCues: ["Brake with short, rapid steps", "Close out with high hands and balanced hips", "Use a drop step to reverse direction", "Stay ready to slide after each recovery"],
    mechanicsFocus: "Diagonal braking impulse, frontal-plane knee tracking, and repeated recovery mechanics.",
  },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Intermediate: "bg-[oklch(0.72_0.22_35/0.15)] text-[oklch(0.72_0.22_35)] border-[oklch(0.72_0.22_35/0.3)]",
  Advanced: "bg-red-500/15 text-red-400 border-red-500/30",
};

const DRILL_COLORS: Record<string, { accent: string; bg: string; border: string }> = {
  orange: {
    accent: "text-[oklch(0.72_0.22_35)]",
    bg: "bg-[oklch(0.72_0.22_35/0.1)]",
    border: "border-[oklch(0.72_0.22_35/0.3)]",
  },
  blue: {
    accent: "text-[oklch(0.60_0.22_250)]",
    bg: "bg-[oklch(0.60_0.22_250/0.1)]",
    border: "border-[oklch(0.60_0.22_250/0.3)]",
  },
  cyan: {
    accent: "text-[oklch(0.80_0.18_200)]",
    bg: "bg-[oklch(0.80_0.18_200/0.1)]",
    border: "border-[oklch(0.80_0.18_200/0.3)]",
  },
};

function agilityScoreColor(score: number) {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-[oklch(0.72_0.22_35)]";
  if (score >= 40) return "text-yellow-400";
  return "text-red-400";
}

// ─── Session Logger Modal ─────────────────────────────────────────────────────

function SessionLogger({
  drill,
  onClose,
}: {
  drill: DrillDefinition;
  onClose: () => void;
}) {
  const { isAuthenticated } = useAuth();
  const [time, setTime] = useState("");
  const [split1, setSplit1] = useState("");
  const [split2, setSplit2] = useState("");
  const [notes, setNotes] = useState("");

  const utils = trpc.useUtils();
  const log = trpc.coneDrill.logSession.useMutation({
    onSuccess: (data) => {
      toast.success("Session logged!", {
        description: `Agility Score: ${data.agilityScore}/100`,
      });
      utils.coneDrill.list.invalidate();
      utils.coneDrill.getPersonalBests.invalidate();
      onClose();
    },
    onError: (err) => toast.error("Failed to log session", { description: err.message }),
  });

  const handleSubmit = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    const completionTime = parseFloat(time);
    if (isNaN(completionTime) || completionTime <= 0) {
      toast.error("Please enter a valid completion time.");
      return;
    }
    const splitTimes = [split1, split2]
      .map((s) => parseFloat(s))
      .filter((n) => !isNaN(n) && n > 0);

    log.mutate({
      drillType: drill.id,
      completionTime,
      splitTimes,
      notes: notes || undefined,
    });
  };

  const colors = DRILL_COLORS[drill.color] ?? DRILL_COLORS.orange;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="surface-card rounded-2xl p-8 w-full max-w-md border-[oklch(0.72_0.22_35/0.3)]">
        <div className="flex items-center gap-3 mb-6">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold", colors.bg, colors.border, "border")}>
            {drill.icon}
          </div>
          <div>
            <h3 className="font-display text-2xl text-foreground">{drill.label.toUpperCase()}</h3>
            <p className="text-xs text-muted-foreground">Log your session results</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">
              Completion Time (seconds) *
            </label>
            <Input
              type="number"
              step="0.01"
              placeholder={`e.g. ${drill.eliteBenchmark.replace("< ", "").replace("s", "")}`}
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-surface-2 border-white/10 focus:border-[oklch(0.72_0.22_35/0.5)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">
                Split 1 (s)
              </label>
              <Input
                type="number"
                step="0.01"
                placeholder="Optional"
                value={split1}
                onChange={(e) => setSplit1(e.target.value)}
                className="bg-surface-2 border-white/10 focus:border-[oklch(0.72_0.22_35/0.5)]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">
                Split 2 (s)
              </label>
              <Input
                type="number"
                step="0.01"
                placeholder="Optional"
                value={split2}
                onChange={(e) => setSplit2(e.target.value)}
                className="bg-surface-2 border-white/10 focus:border-[oklch(0.72_0.22_35/0.5)]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">
              Notes
            </label>
            <Input
              placeholder="Optional notes about this run..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-surface-2 border-white/10 focus:border-[oklch(0.72_0.22_35/0.5)]"
            />
          </div>

          <div className="bg-surface-2 rounded-xl p-3 border border-white/5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Elite Benchmark</span>
              <span className="text-emerald-400 font-mono font-bold">{drill.eliteBenchmark}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Average Range</span>
              <span className="text-yellow-400 font-mono">{drill.averageBenchmark}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button
            variant="outline"
            className="flex-1 border-white/15 hover:bg-white/5"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className="flex-1 bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold glow-orange"
            onClick={handleSubmit}
            disabled={log.isPending}
          >
            {log.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <CheckCircle2 className="w-4 h-4 mr-2" />
            )}
            Log Session
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ConeDrills() {
  const { isAuthenticated } = useAuth();
  const [expandedDrill, setExpandedDrill] = useState<string | null>(null);
  const [loggingDrill, setLoggingDrill] = useState<DrillDefinition | null>(null);
  const [sportFilter, setSportFilter] = useState<"All" | DrillSport>("All");

  const { data: sessions } = trpc.coneDrill.list.useQuery(undefined, { enabled: isAuthenticated });
  const { data: personalBests } = trpc.coneDrill.getPersonalBests.useQuery(undefined, { enabled: isAuthenticated });
  const filteredDrills = DRILL_LIBRARY.filter((drill) => sportFilter === "All" || (drill.sport ?? "General") === sportFilter);
  const sportFilters: Array<{ label: "All" | DrillSport; icon: string }> = [
    { label: "All", icon: "◈" },
    { label: "General", icon: "⚡" },
    { label: "Football", icon: "🏈" },
    { label: "Basketball", icon: "🏀" },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 bg-animated-mesh">
      <div className="container max-w-5xl">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <Dumbbell className="w-3.5 h-3.5 text-[oklch(0.72_0.22_35)]" />
            <span className="tracking-widest uppercase">Agility Training</span>
          </div>
          <h1 className="font-display text-5xl md:text-6xl text-foreground mb-3">
            CONE DRILL <span className="gradient-text-orange">LIBRARY</span>
          </h1>
          <p className="text-muted-foreground">
            Train general agility plus multi-directional football and basketball movement patterns. Log sessions and track your change-of-direction progress.
          </p>
        </div>

        {/* Sport filters */}
        <div className="mb-8 flex flex-wrap gap-2">
          {sportFilters.map((filter) => {
            const count = filter.label === "All" ? DRILL_LIBRARY.length : DRILL_LIBRARY.filter((drill) => (drill.sport ?? "General") === filter.label).length;
            const isActive = sportFilter === filter.label;
            return (
              <button
                key={filter.label}
                type="button"
                onClick={() => setSportFilter(filter.label)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-all",
                  isActive
                    ? "border-[oklch(0.72_0.22_35/0.45)] bg-[oklch(0.72_0.22_35/0.15)] text-[oklch(0.82_0.18_45)]"
                    : "border-white/10 bg-white/[0.03] text-muted-foreground hover:border-white/20 hover:text-foreground"
                )}
              >
                <span>{filter.icon}</span>
                {filter.label}
                <span className="rounded-md bg-black/20 px-1.5 py-0.5 text-[10px] text-current/70">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Personal Bests */}
        {isAuthenticated && personalBests && personalBests.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-[oklch(0.72_0.22_35)]" />
              <h2 className="font-display text-2xl text-foreground">PERSONAL BESTS</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {personalBests.map((pb) => (
                <div key={pb.id} className="surface-card rounded-xl p-4 border-[oklch(0.72_0.22_35/0.2)]">
                  <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1 truncate">
                    {pb.drillType}
                  </div>
                  <div className="font-display text-2xl text-[oklch(0.72_0.22_35)]">
                    {pb.completionTime.toFixed(2)}s
                  </div>
                  <div className={cn("text-sm font-bold", agilityScoreColor(pb.agilityScore ?? 0))}>
                    Score: {pb.agilityScore ?? 0}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Drill Library */}
        <div className="space-y-4">
          {filteredDrills.map((drill) => {
            const colors = DRILL_COLORS[drill.color] ?? DRILL_COLORS.orange;
            const isExpanded = expandedDrill === drill.id;
            const bestSession = personalBests?.find((pb) => pb.drillType === drill.id);

            return (
              <div
                key={drill.id}
                className={cn(
                  "surface-card rounded-2xl overflow-hidden transition-all duration-300",
                  isExpanded ? `border-[oklch(0.72_0.22_35/0.3)]` : "hover:border-white/20"
                )}
              >
                {/* Drill Header */}
                <button
                  className="w-full p-6 text-left"
                  onClick={() => setExpandedDrill(isExpanded ? null : drill.id)}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold flex-shrink-0",
                        colors.bg,
                        "border",
                        colors.border
                      )}
                    >
                      <span className={colors.accent}>{drill.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-display text-xl text-foreground">{drill.label.toUpperCase()}</h3>
                        <span className="text-xs text-muted-foreground">({drill.aka})</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn("text-xs px-2 py-0.5 rounded border", DIFFICULTY_COLORS[drill.difficulty])}>
                          {drill.difficulty}
                        </span>
                        <span className={cn("text-xs px-2 py-0.5 rounded border", drill.sport === "Football" ? "border-cyan-400/25 bg-cyan-400/10 text-cyan-300" : drill.sport === "Basketball" ? "border-violet-400/25 bg-violet-400/10 text-violet-300" : "border-white/10 bg-white/5 text-white/55")}>
                          {drill.sport ?? "General"}
                        </span>
                        <span className="text-xs text-muted-foreground">{drill.focus}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0">
                      {bestSession && (
                        <div className="text-right hidden md:block">
                          <div className="text-xs text-muted-foreground">Personal Best</div>
                          <div className="font-mono font-bold text-[oklch(0.72_0.22_35)]">
                            {bestSession.completionTime.toFixed(2)}s
                          </div>
                        </div>
                      )}
                      <div className="text-right hidden md:block">
                        <div className="text-xs text-muted-foreground">Elite</div>
                        <div className="font-mono text-emerald-400 font-bold">{drill.eliteBenchmark}</div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="px-6 pb-6 border-t border-white/5 pt-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                          How to Perform
                        </h4>
                        <p className="text-sm text-foreground/80 leading-relaxed mb-4">
                          {drill.description}
                        </p>
                        {(drill.setup || drill.movementSequence || drill.mechanicsFocus) && (
                          <div className="grid gap-3 mb-5">
                            {drill.setup && (
                              <div className="rounded-xl border border-white/5 bg-surface-2 p-3">
                                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Setup</p>
                                <p className="text-xs text-foreground/75 leading-relaxed">{drill.setup}</p>
                              </div>
                            )}
                            {drill.movementSequence && (
                              <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-3">
                                <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-300 mb-1">Movement Sequence</p>
                                <p className="text-xs text-foreground/80 leading-relaxed">{drill.movementSequence}</p>
                              </div>
                            )}
                            {drill.mechanicsFocus && (
                              <div className="rounded-xl border border-white/5 bg-surface-2 p-3">
                                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Biomechanics Focus</p>
                                <p className="text-xs text-foreground/75 leading-relaxed">{drill.mechanicsFocus}</p>
                              </div>
                            )}
                          </div>
                        )}
                        {drill.coachingCues && drill.coachingCues.length > 0 && (
                          <div className="mb-5">
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">Coaching Cues</p>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {drill.coachingCues.map((cue) => (
                                <div key={cue} className="flex gap-2 rounded-lg border border-white/5 bg-black/10 p-2.5 text-xs text-foreground/75">
                                  <span className="text-[oklch(0.72_0.22_35)]">→</span>
                                  {cue}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex gap-4">
                          <div className="text-center">
                            <div className={cn("font-display text-2xl", colors.accent)}>{drill.cones}</div>
                            <div className="text-xs text-muted-foreground">Cones</div>
                          </div>
                          <div className="text-center">
                            <div className={cn("font-display text-2xl", colors.accent)}>{drill.distance}</div>
                            <div className="text-xs text-muted-foreground">Distance</div>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="bg-surface-2 rounded-xl p-4 border border-white/5">
                          <div className="flex items-center gap-2 mb-2">
                            <Timer className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                              Benchmarks
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Elite</span>
                              <span className="font-mono font-bold text-emerald-400">{drill.eliteBenchmark}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Average</span>
                              <span className="font-mono text-yellow-400">{drill.averageBenchmark}</span>
                            </div>
                            {bestSession && (
                              <div className="flex justify-between text-sm border-t border-white/5 pt-2">
                                <span className="text-muted-foreground">Your Best</span>
                                <span className="font-mono font-bold text-[oklch(0.72_0.22_35)]">
                                  {bestSession.completionTime.toFixed(2)}s
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <Button
                          className="w-full bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold glow-orange"
                          onClick={() => setLoggingDrill(drill)}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Log Session
                        </Button>
                      </div>
                    </div>

                    {/* Recent sessions for this drill */}
                    {sessions && sessions.filter((s) => s.drillType === drill.id).length > 0 && (
                      <div className="mt-5 pt-5 border-t border-white/5">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                          Recent Sessions
                        </h4>
                        <div className="space-y-2">
                          {sessions
                            .filter((s) => s.drillType === drill.id)
                            .slice(0, 3)
                            .map((s) => (
                              <div
                                key={s.id}
                                className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
                              >
                                <div className="flex items-center gap-3">
                                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(s.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex items-center gap-4">
                                  <span className="font-mono font-bold text-foreground">
                                    {s.completionTime.toFixed(2)}s
                                  </span>
                                  <span className={cn("text-sm font-bold", agilityScoreColor(s.agilityScore ?? 0))}>
                                    {s.agilityScore ?? 0}pts
                                  </span>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sign-in prompt */}
        {!isAuthenticated && (
          <div className="mt-10 surface-card rounded-2xl p-8 text-center border-[oklch(0.72_0.22_35/0.2)]">
            <Activity className="w-10 h-10 text-[oklch(0.72_0.22_35)] mx-auto mb-3" />
            <h3 className="font-display text-2xl text-foreground mb-2">TRACK YOUR PROGRESS</h3>
            <p className="text-muted-foreground mb-4 text-sm">
              Sign in to log sessions, track personal bests, and monitor your agility improvement over time.
            </p>
            <Button
              className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold glow-orange"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              <Zap className="w-4 h-4 mr-2" />
              Sign In to Track
            </Button>
          </div>
        )}
      </div>

      {/* Session Logger Modal */}
      {loggingDrill && (
        <SessionLogger drill={loggingDrill} onClose={() => setLoggingDrill(null)} />
      )}
    </div>
  );
}
