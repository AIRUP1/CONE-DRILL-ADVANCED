import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Info, Scale } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SideMetric {
  bodyPart: string;
  value: number;
  unit: string;
  status: "dominant" | "normal" | "weak";
}

interface Imbalance {
  bodyPart: string;
  leftValue: number;
  rightValue: number;
  unit: string;
  difference: number;
  severity: "critical" | "moderate" | "minor";
  recommendation: string;
}

export interface SymmetryData {
  symmetryScore: number;
  symmetryGrade: "Excellent" | "Good" | "Fair" | "Poor";
  summary: string;
  leftSide: SideMetric[];
  rightSide: SideMetric[];
  imbalances: Imbalance[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function symmetryScoreColor(score: number) {
  if (score >= 90) return "oklch(0.72 0.22 150)"; // green
  if (score >= 75) return "oklch(0.72 0.22 35)";  // orange
  if (score >= 60) return "oklch(0.80 0.18 80)";  // yellow
  return "oklch(0.65 0.22 25)";                    // red
}

function symmetryGradeColor(grade: string) {
  if (grade === "Excellent") return "text-emerald-400";
  if (grade === "Good") return "text-[oklch(0.72_0.22_35)]";
  if (grade === "Fair") return "text-yellow-400";
  return "text-red-400";
}

function statusColor(status: string) {
  if (status === "dominant") return "text-[oklch(0.72_0.22_35)] bg-[oklch(0.72_0.22_35/0.1)] border-[oklch(0.72_0.22_35/0.3)]";
  if (status === "normal") return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
  return "text-blue-400 bg-blue-500/10 border-blue-500/30";
}

function severityColor(severity: string) {
  if (severity === "critical") return { bar: "bg-red-500", badge: "text-red-400 bg-red-500/10 border-red-500/30", icon: "text-red-400" };
  if (severity === "moderate") return { bar: "bg-yellow-500", badge: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", icon: "text-yellow-400" };
  return { bar: "bg-blue-400", badge: "text-blue-400 bg-blue-500/10 border-blue-500/30", icon: "text-blue-400" };
}

// ─── Symmetry Score Ring ──────────────────────────────────────────────────────

function SymmetryRing({ score, grade }: { score: number; grade: string }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = symmetryScoreColor(score);

  return (
    <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
      <svg className="absolute inset-0 -rotate-90" width="112" height="112">
        <circle cx="56" cy="56" r={r} fill="none" stroke="oklch(0.18 0.02 260)" strokeWidth="8" />
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="text-center z-10">
        <div className="font-display text-2xl leading-none" style={{ color }}>
          {score}
        </div>
        <div className={cn("text-xs font-bold mt-0.5", symmetryGradeColor(grade))}>
          {grade}
        </div>
      </div>
    </div>
  );
}

// ─── Bilateral Comparison Bar ─────────────────────────────────────────────────

function ComparisonBar({
  leftMetric,
  rightMetric,
}: {
  leftMetric: SideMetric;
  rightMetric: SideMetric;
}) {
  // Normalize bar widths relative to the larger value
  const maxVal = Math.max(leftMetric.value, rightMetric.value, 1);
  const leftPct = (leftMetric.value / maxVal) * 100;
  const rightPct = (rightMetric.value / maxVal) * 100;

  // Asymmetry delta
  const diff = Math.abs(leftMetric.value - rightMetric.value);
  const diffPct = maxVal > 0 ? Math.round((diff / maxVal) * 100) : 0;

  return (
    <div className="py-3 border-b border-white/5 last:border-0">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-foreground">{leftMetric.bodyPart}</span>
        {diffPct > 0 && (
          <span className={cn("text-xs px-1.5 py-0.5 rounded border", diffPct > 15 ? "text-red-400 bg-red-500/10 border-red-500/30" : diffPct > 8 ? "text-yellow-400 bg-yellow-500/10 border-yellow-500/30" : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30")}>
            {diffPct > 0 ? `${diffPct}% diff` : "Balanced"}
          </span>
        )}
      </div>

      {/* Left side bar */}
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-xs text-[oklch(0.60_0.22_250)] w-6 text-right font-mono font-bold flex-shrink-0">L</span>
        <div className="flex-1 h-2 bg-surface-3 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${leftPct}%`,
              background: leftMetric.status === "dominant"
                ? "oklch(0.72 0.22 35)"
                : leftMetric.status === "normal"
                ? "oklch(0.60 0.22 250)"
                : "oklch(0.55 0.15 260)",
              boxShadow: leftMetric.status === "dominant"
                ? "0 0 8px oklch(0.72 0.22 35 / 0.5)"
                : "none",
            }}
          />
        </div>
        <span className="text-xs font-mono text-foreground w-14 text-right flex-shrink-0">
          {leftMetric.value}{leftMetric.unit}
        </span>
        <span className={cn("text-xs px-1.5 py-0.5 rounded border capitalize w-16 text-center flex-shrink-0", statusColor(leftMetric.status))}>
          {leftMetric.status}
        </span>
      </div>

      {/* Right side bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-[oklch(0.72_0.22_35)] w-6 text-right font-mono font-bold flex-shrink-0">R</span>
        <div className="flex-1 h-2 bg-surface-3 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 delay-150"
            style={{
              width: `${rightPct}%`,
              background: rightMetric.status === "dominant"
                ? "oklch(0.72 0.22 35)"
                : rightMetric.status === "normal"
                ? "oklch(0.60 0.22 250)"
                : "oklch(0.55 0.15 260)",
              boxShadow: rightMetric.status === "dominant"
                ? "0 0 8px oklch(0.72 0.22 35 / 0.5)"
                : "none",
            }}
          />
        </div>
        <span className="text-xs font-mono text-foreground w-14 text-right flex-shrink-0">
          {rightMetric.value}{rightMetric.unit}
        </span>
        <span className={cn("text-xs px-1.5 py-0.5 rounded border capitalize w-16 text-center flex-shrink-0", statusColor(rightMetric.status))}>
          {rightMetric.status}
        </span>
      </div>
    </div>
  );
}

// ─── Imbalance Alert Card ─────────────────────────────────────────────────────

function ImbalanceCard({ imbalance }: { imbalance: Imbalance }) {
  const colors = severityColor(imbalance.severity);
  const leftDominant = imbalance.leftValue > imbalance.rightValue;

  return (
    <div className={cn("rounded-xl p-4 border", imbalance.severity === "critical" ? "border-red-500/30 bg-red-500/5" : imbalance.severity === "moderate" ? "border-yellow-500/30 bg-yellow-500/5" : "border-blue-500/30 bg-blue-500/5")}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex-shrink-0">
          {imbalance.severity === "critical" ? (
            <AlertTriangle className={cn("w-4 h-4", colors.icon)} />
          ) : imbalance.severity === "moderate" ? (
            <Info className={cn("w-4 h-4", colors.icon)} />
          ) : (
            <CheckCircle2 className={cn("w-4 h-4", colors.icon)} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-semibold text-foreground text-sm">{imbalance.bodyPart}</span>
            <span className={cn("text-xs px-2 py-0.5 rounded border capitalize", colors.badge)}>
              {imbalance.severity}
            </span>
            <span className="text-xs text-muted-foreground">
              {imbalance.difference.toFixed(1)}{imbalance.unit} asymmetry
            </span>
          </div>

          {/* Left vs Right values */}
          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[oklch(0.60_0.22_250)]">LEFT</span>
              <span className={cn("font-mono font-bold text-sm", leftDominant ? "text-[oklch(0.72_0.22_35)]" : "text-foreground/70")}>
                {imbalance.leftValue}{imbalance.unit}
              </span>
              {leftDominant && <span className="text-xs text-[oklch(0.72_0.22_35)]">▲</span>}
            </div>
            <span className="text-muted-foreground text-xs">vs</span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[oklch(0.72_0.22_35)]">RIGHT</span>
              <span className={cn("font-mono font-bold text-sm", !leftDominant ? "text-[oklch(0.72_0.22_35)]" : "text-foreground/70")}>
                {imbalance.rightValue}{imbalance.unit}
              </span>
              {!leftDominant && <span className="text-xs text-[oklch(0.72_0.22_35)]">▲</span>}
            </div>
          </div>

          {/* Visual asymmetry bar */}
          <div className="flex items-center gap-1 mb-3 h-3">
            <div className="flex-1 flex justify-end">
              <div
                className={cn("h-2 rounded-l-full", colors.bar, "opacity-70")}
                style={{ width: `${Math.min((imbalance.leftValue / Math.max(imbalance.leftValue, imbalance.rightValue)) * 100, 100)}%` }}
              />
            </div>
            <div className="w-px h-3 bg-white/20 flex-shrink-0" />
            <div className="flex-1">
              <div
                className={cn("h-2 rounded-r-full", colors.bar, "opacity-70")}
                style={{ width: `${Math.min((imbalance.rightValue / Math.max(imbalance.leftValue, imbalance.rightValue)) * 100, 100)}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            <span className="text-[oklch(0.72_0.22_35)] font-medium">Fix: </span>
            {imbalance.recommendation}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function SymmetryAnalysis({ data }: { data: SymmetryData }) {
  const pairedMetrics = data.leftSide.map((left, i) => ({
    left,
    right: data.rightSide[i] ?? { ...left, status: "normal" as const },
  }));

  return (
    <div className="surface-card rounded-2xl p-8 border-[oklch(0.60_0.22_250/0.2)] animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-[oklch(0.60_0.22_250/0.15)] border border-[oklch(0.60_0.22_250/0.3)] flex items-center justify-center flex-shrink-0">
          <Scale className="w-4 h-4 text-[oklch(0.60_0.22_250)]" />
        </div>
        <div>
          <h2 className="font-display text-2xl text-foreground">SYMMETRY ANALYSIS</h2>
          <p className="text-xs text-muted-foreground">Left vs. Right bilateral comparison</p>
        </div>
      </div>

      {/* Score + Summary */}
      <div className="flex flex-col sm:flex-row items-start gap-6 mb-8 p-5 bg-surface-2 rounded-xl border border-white/5">
        <SymmetryRing score={data.symmetryScore} grade={data.symmetryGrade} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-display text-lg text-foreground">BILATERAL SYMMETRY SCORE</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{data.summary}</p>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 rounded-full bg-[oklch(0.60_0.22_250)] inline-block" />
              <span className="text-muted-foreground">Left (L)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 rounded-full bg-[oklch(0.72_0.22_35)] inline-block" />
              <span className="text-muted-foreground">Right (R)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[oklch(0.72_0.22_35)] inline-block" />
              <span className="text-muted-foreground">Dominant</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span className="text-muted-foreground">Normal</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
              <span className="text-muted-foreground">Weak</span>
            </div>
          </div>
        </div>
      </div>

      {/* Left vs Right Comparison Bars */}
      {pairedMetrics.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Bilateral Metrics Comparison
          </h3>
          <div className="bg-surface-2 rounded-xl p-4 border border-white/5">
            {pairedMetrics.map(({ left, right }) => (
              <ComparisonBar key={left.bodyPart} leftMetric={left} rightMetric={right} />
            ))}
          </div>
        </div>
      )}

      {/* Imbalance Alerts */}
      {data.imbalances.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
            Detected Imbalances ({data.imbalances.length})
          </h3>
          <div className="space-y-3">
            {data.imbalances.map((imbalance, i) => (
              <ImbalanceCard key={i} imbalance={imbalance} />
            ))}
          </div>
        </div>
      )}

      {data.imbalances.length === 0 && (
        <div className="text-center py-6 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <p className="text-sm text-emerald-400 font-medium">No significant imbalances detected</p>
          <p className="text-xs text-muted-foreground mt-1">Excellent bilateral symmetry across all measured metrics</p>
        </div>
      )}
    </div>
  );
}
