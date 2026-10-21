export const ASSESSMENT_METRICS = [
  {
    id: "forty_yard_dash",
    label: "40-Yard Dash",
    shortLabel: "40yd",
    unit: "sec",
    lowerIsBetter: true,
    dimension: "Acceleration",
  },
  {
    id: "shuttle_5_10_5",
    label: "5-10-5 Shuttle",
    shortLabel: "5-10-5",
    unit: "sec",
    lowerIsBetter: true,
    dimension: "Change of direction",
  },
  {
    id: "short_shuttle",
    label: "L-Drill (3-Cone)",
    shortLabel: "L-Drill",
    unit: "sec",
    lowerIsBetter: true,
    dimension: "Movement efficiency",
  },
  {
    id: "vertical_jump",
    label: "Vertical Jump",
    shortLabel: "Vertical",
    unit: "in",
    lowerIsBetter: false,
    dimension: "Explosive power",
  },
  {
    id: "broad_jump",
    label: "Broad Jump",
    shortLabel: "Broad",
    unit: "in",
    lowerIsBetter: false,
    dimension: "Horizontal power",
  },
] as const;

export type AssessmentMetricId = (typeof ASSESSMENT_METRICS)[number]["id"];
export type AssessmentSport =
  | "Football"
  | "Basketball"
  | "Soccer"
  | "Baseball"
  | "Hockey"
  | "Lacrosse"
  | "Track & Field"
  | "Tennis"
  | "Rugby";
export type AssessmentStage = "foundation" | "build" | "compete" | "perform";
export type BenchmarkAgeBand = "10-12" | "13-14" | "15-17" | "18-22" | "23-plus";
export type BenchmarkGender = "female" | "male" | "open";

export type AssessmentBenchmarkProfile = {
  ageBand: BenchmarkAgeBand;
  gender: BenchmarkGender;
};

export const AGE_BENCHMARKS: Record<BenchmarkAgeBand, { label: string; timeMultiplier: number; powerMultiplier: number }> = {
  "10-12": { label: "Ages 10–12", timeMultiplier: 1.2, powerMultiplier: 0.65 },
  "13-14": { label: "Ages 13–14", timeMultiplier: 1.13, powerMultiplier: 0.75 },
  "15-17": { label: "Ages 15–17", timeMultiplier: 1.06, powerMultiplier: 0.88 },
  "18-22": { label: "Ages 18–22", timeMultiplier: 1, powerMultiplier: 1 },
  "23-plus": { label: "Ages 23+", timeMultiplier: 1.03, powerMultiplier: 0.95 },
};

export const GENDER_BENCHMARKS: Record<BenchmarkGender, { label: string; timeMultiplier: number; powerMultiplier: number }> = {
  female: { label: "Female benchmark", timeMultiplier: 1.1, powerMultiplier: 0.82 },
  male: { label: "Male benchmark", timeMultiplier: 1, powerMultiplier: 1 },
  open: { label: "Open / self-selected benchmark", timeMultiplier: 1.05, powerMultiplier: 0.91 },
};

export const DEFAULT_BENCHMARK_PROFILE: AssessmentBenchmarkProfile = {
  ageBand: "18-22",
  gender: "male",
};

export const ASSESSMENT_REMINDER_INTERVALS = [4, 6] as const;
export type AssessmentReminderInterval = (typeof ASSESSMENT_REMINDER_INTERVALS)[number];

/** Computes the next retest date without relying on browser-local time. */
export function getNextAssessmentReminder(
  from: Date,
  intervalWeeks: AssessmentReminderInterval,
): Date {
  const next = new Date(from);
  next.setUTCDate(next.getUTCDate() + intervalWeeks * 7);
  return next;
}

export type MetricTarget = {
  average: number;
  strong: number;
  elite: number;
};

export type SportAssessmentProfile = {
  id: AssessmentSport;
  icon: string;
  color: string;
  positions: readonly string[];
  emphasis: string;
  assessmentNote: string;
  drillIds: readonly string[];
  targets: Record<AssessmentMetricId, MetricTarget>;
};

const targetSet = (
  forty: MetricTarget,
  shuttle: MetricTarget,
  lDrill: MetricTarget,
  vertical: MetricTarget,
  broad: MetricTarget,
): Record<AssessmentMetricId, MetricTarget> => ({
  forty_yard_dash: forty,
  shuttle_5_10_5: shuttle,
  short_shuttle: lDrill,
  vertical_jump: vertical,
  broad_jump: broad,
});

/**
 * Platform training targets are directional coaching references, not official
 * scouting/combine standards. Athletes should use their league, age group, and
 * coach-specific protocols when an official comparison is required.
 */
export const SPORT_ASSESSMENT_PROFILES: Record<AssessmentSport, SportAssessmentProfile> = {
  Football: {
    id: "Football",
    icon: "🏈",
    color: "#AAFF00",
    positions: ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "DB", "K"],
    emphasis: "First-step acceleration, change of direction, and position-ready power.",
    assessmentNote: "Use the same surface, footwear, and start protocol at every retest.",
    drillIds: ["pro-agility-5-10-5", "l-drill-3-cone", "qb-pocket-escape", "db-w-drill"],
    targets: targetSet(
      { average: 4.90, strong: 4.65, elite: 4.45 },
      { average: 4.55, strong: 4.30, elite: 4.05 },
      { average: 7.35, strong: 7.00, elite: 6.65 },
      { average: 29, strong: 34, elite: 39 },
      { average: 106, strong: 116, elite: 126 },
    ),
  },
  Basketball: {
    id: "Basketball",
    icon: "🏀",
    color: "#F59E0B",
    positions: ["Guard", "Wing", "Forward", "Center"],
    emphasis: "Lateral braking, re-acceleration, and repeated explosive movement.",
    assessmentNote: "Pair each retest with the same warm-up and landing standard.",
    drillIds: ["basketball-defensive-slide", "t-drill", "pro-agility-5-10-5", "lateral-bound-stick"],
    targets: targetSet(
      { average: 5.00, strong: 4.75, elite: 4.55 },
      { average: 4.75, strong: 4.45, elite: 4.15 },
      { average: 7.55, strong: 7.15, elite: 6.75 },
      { average: 26, strong: 32, elite: 38 },
      { average: 100, strong: 112, elite: 124 },
    ),
  },
  Soccer: {
    id: "Soccer",
    icon: "⚽",
    color: "#22C55E",
    positions: ["Forward", "Midfielder", "Defender", "Goalkeeper"],
    emphasis: "Multi-directional speed, deceleration control, and elastic power.",
    assessmentNote: "Retest when recovered; fatigue can distort sprint and change-of-direction results.",
    drillIds: ["soccer-slalom", "illinois-agility", "pro-agility-5-10-5", "deceleration-reacceleration"],
    targets: targetSet(
      { average: 5.10, strong: 4.85, elite: 4.60 },
      { average: 4.80, strong: 4.50, elite: 4.20 },
      { average: 7.70, strong: 7.30, elite: 6.95 },
      { average: 23, strong: 29, elite: 35 },
      { average: 98, strong: 108, elite: 118 },
    ),
  },
  Baseball: {
    id: "Baseball",
    icon: "⚾",
    color: "#EF4444",
    positions: ["Outfielder", "Infielder", "Catcher", "Pitcher"],
    emphasis: "First-step quickness, lateral range, and repeatable takeoff power.",
    assessmentNote: "Use a consistent timing method and document surface conditions in your notes.",
    drillIds: ["pro-agility-5-10-5", "x-drill", "first-step-explosion", "four-corner"],
    targets: targetSet(
      { average: 5.15, strong: 4.90, elite: 4.65 },
      { average: 4.85, strong: 4.55, elite: 4.25 },
      { average: 7.75, strong: 7.35, elite: 7.00 },
      { average: 23, strong: 29, elite: 35 },
      { average: 96, strong: 108, elite: 120 },
    ),
  },
  Hockey: {
    id: "Hockey",
    icon: "🏒",
    color: "#38BDF8",
    positions: ["Forward", "Defense", "Goalie"],
    emphasis: "Lateral drive, change-of-direction efficiency, and lower-body power.",
    assessmentNote: "Treat field testing as off-ice athletic development, not a skating performance substitute.",
    drillIds: ["t-drill", "illinois-agility", "cloverleaf", "lateral-bound-stick"],
    targets: targetSet(
      { average: 5.05, strong: 4.80, elite: 4.55 },
      { average: 4.75, strong: 4.45, elite: 4.15 },
      { average: 7.65, strong: 7.25, elite: 6.85 },
      { average: 25, strong: 31, elite: 37 },
      { average: 100, strong: 112, elite: 124 },
    ),
  },
  Lacrosse: {
    id: "Lacrosse",
    icon: "🥍",
    color: "#A855F7",
    positions: ["Attack", "Midfield", "Defense", "Goalie"],
    emphasis: "Transition speed, open-field cuts, and reactive re-acceleration.",
    assessmentNote: "Use the same direction order for shuttle tests to maintain retest reliability.",
    drillIds: ["l-drill-3-cone", "pro-agility-5-10-5", "illinois-agility", "reactive-mirror-drill"],
    targets: targetSet(
      { average: 5.00, strong: 4.75, elite: 4.50 },
      { average: 4.70, strong: 4.40, elite: 4.10 },
      { average: 7.55, strong: 7.15, elite: 6.75 },
      { average: 25, strong: 31, elite: 37 },
      { average: 100, strong: 112, elite: 124 },
    ),
  },
  "Track & Field": {
    id: "Track & Field",
    icon: "🏃",
    color: "#F97316",
    positions: ["Sprinter", "Jumper", "Multi-event", "Field athlete"],
    emphasis: "Acceleration mechanics, horizontal force, and explosive power transfer.",
    assessmentNote: "Time short sprints with the same start protocol; manual timing can vary across testers.",
    drillIds: ["first-step-explosion", "deceleration-reacceleration", "lateral-cone-hops", "5-dot-agility"],
    targets: targetSet(
      { average: 4.85, strong: 4.60, elite: 4.35 },
      { average: 4.70, strong: 4.40, elite: 4.10 },
      { average: 7.50, strong: 7.10, elite: 6.70 },
      { average: 27, strong: 34, elite: 41 },
      { average: 104, strong: 116, elite: 128 },
    ),
  },
  Tennis: {
    id: "Tennis",
    icon: "🎾",
    color: "#14B8A6",
    positions: ["Singles", "Doubles", "All-court"],
    emphasis: "First-step reaction, lateral recovery, and repeated braking control.",
    assessmentNote: "Prioritize consistent movement quality over chasing a single test-day score.",
    drillIds: ["tennis-spider", "t-drill", "x-drill", "reactive-mirror-drill"],
    targets: targetSet(
      { average: 5.15, strong: 4.90, elite: 4.65 },
      { average: 4.80, strong: 4.50, elite: 4.20 },
      { average: 7.70, strong: 7.30, elite: 6.90 },
      { average: 23, strong: 29, elite: 35 },
      { average: 96, strong: 108, elite: 120 },
    ),
  },
  Rugby: {
    id: "Rugby",
    icon: "🏉",
    color: "#FB7185",
    positions: ["Back", "Forward", "Halfback", "Wing"],
    emphasis: "Collision-ready acceleration, multi-directional change of direction, and force production.",
    assessmentNote: "Use healthy, well-recovered test conditions before comparing assessment cycles.",
    drillIds: ["illinois-agility", "pro-agility-5-10-5", "cloverleaf", "deceleration-reacceleration"],
    targets: targetSet(
      { average: 5.05, strong: 4.75, elite: 4.45 },
      { average: 4.75, strong: 4.40, elite: 4.10 },
      { average: 7.65, strong: 7.20, elite: 6.75 },
      { average: 25, strong: 32, elite: 39 },
      { average: 102, strong: 114, elite: 126 },
    ),
  },
};

export const ASSESSMENT_STAGES: Record<AssessmentStage, { label: string; color: string; description: string }> = {
  foundation: {
    label: "Foundation",
    color: "#38BDF8",
    description: "Build movement quality, mechanics, and reliable testing habits before adding volume.",
  },
  build: {
    label: "Build",
    color: "#F59E0B",
    description: "Develop your two lowest qualities with controlled volume and deliberate recovery.",
  },
  compete: {
    label: "Compete",
    color: "#A855F7",
    description: "Convert strengths into sport-speed execution with reactive and position-specific work.",
  },
  perform: {
    label: "Perform",
    color: "#AAFF00",
    description: "Maintain strengths, retest periodically, and focus training on small marginal gains.",
  },
};

export function getAssessmentStage(score: number): AssessmentStage {
  if (score < 55) return "foundation";
  if (score < 70) return "build";
  if (score < 85) return "compete";
  return "perform";
}

export function scoreAssessmentMetric(
  metricId: AssessmentMetricId,
  value: number,
  target: MetricTarget,
): number {
  const metric = ASSESSMENT_METRICS.find((item) => item.id === metricId);
  if (!metric || value <= 0) return 0;

  if (metric.lowerIsBetter) {
    if (value <= target.elite) return 100;
    if (value <= target.strong) {
      return Math.round(82 + ((target.strong - value) / (target.strong - target.elite)) * 18);
    }
    if (value <= target.average) {
      return Math.round(60 + ((target.average - value) / (target.average - target.strong)) * 22);
    }
    return Math.max(20, Math.round(60 - ((value - target.average) / target.average) * 100));
  }

  if (value >= target.elite) return 100;
  if (value >= target.strong) {
    return Math.round(82 + ((value - target.strong) / (target.elite - target.strong)) * 18);
  }
  if (value >= target.average) {
    return Math.round(60 + ((value - target.average) / (target.strong - target.average)) * 22);
  }
  return Math.max(20, Math.round(60 - ((target.average - value) / target.average) * 100));
}

/**
 * Returns a sport target band calibrated to an athlete's chosen age and
 * benchmark group. These are coaching references, not medical or official
 * combine standards, and athletes can switch the profile at any time.
 */
export function getBenchmarkTargets(
  sport: AssessmentSport,
  benchmark: AssessmentBenchmarkProfile = DEFAULT_BENCHMARK_PROFILE,
): Record<AssessmentMetricId, MetricTarget> {
  const profile = SPORT_ASSESSMENT_PROFILES[sport];
  const age = AGE_BENCHMARKS[benchmark.ageBand];
  const gender = GENDER_BENCHMARKS[benchmark.gender];

  return Object.fromEntries(ASSESSMENT_METRICS.map((metric) => {
    const target = profile.targets[metric.id];
    const multiplier = metric.lowerIsBetter
      ? age.timeMultiplier * gender.timeMultiplier
      : age.powerMultiplier * gender.powerMultiplier;
    const normalize = (value: number) => metric.lowerIsBetter
      ? Number((value * multiplier).toFixed(2))
      : Math.round(value * multiplier);
    return [metric.id, {
      average: normalize(target.average),
      strong: normalize(target.strong),
      elite: normalize(target.elite),
    }];
  })) as Record<AssessmentMetricId, MetricTarget>;
}

export function createAssessmentSummary(
  sport: AssessmentSport,
  metricValues: Record<AssessmentMetricId, number>,
  benchmark: AssessmentBenchmarkProfile = DEFAULT_BENCHMARK_PROFILE,
) {
  const targets = getBenchmarkTargets(sport, benchmark);
  const metrics = ASSESSMENT_METRICS.map((metric) => ({
    ...metric,
    value: metricValues[metric.id],
    target: targets[metric.id],
    score: scoreAssessmentMetric(metric.id, metricValues[metric.id], targets[metric.id]),
  }));
  const score = Math.round(metrics.reduce((total, metric) => total + metric.score, 0) / metrics.length);
  const focusAreas = [...metrics].sort((a, b) => a.score - b.score).slice(0, 2).map((metric) => metric.dimension);

  return {
    score,
    stage: getAssessmentStage(score),
    focusAreas,
    metrics,
    benchmark,
  };
}

export function formatAssessmentValue(metricId: AssessmentMetricId, value: number): string {
  const metric = ASSESSMENT_METRICS.find((item) => item.id === metricId);
  if (!metric) return String(value);
  if (metric.unit === "sec") return `${value.toFixed(2)}s`;
  return `${Math.round(value)} in`;
}
