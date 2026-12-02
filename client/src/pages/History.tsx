import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Filter,
  Loader2,
  Upload,
  XCircle,
  Zap,
} from "lucide-react";
import { useState } from "react";

function SportBadge({ sport }: { sport: string }) {
  const map: Record<string, { label: string; color: string }> = {
    running: { label: "Running", color: "bg-[oklch(0.72_0.22_35/0.15)] text-[oklch(0.72_0.22_35)] border-[oklch(0.72_0.22_35/0.3)]" },
    catching: { label: "Catching", color: "bg-[oklch(0.60_0.22_250/0.15)] text-[oklch(0.60_0.22_250)] border-[oklch(0.60_0.22_250/0.3)]" },
    cone_drills: { label: "Cone Drills", color: "bg-[oklch(0.80_0.18_200/0.15)] text-[oklch(0.80_0.18_200)] border-[oklch(0.80_0.18_200/0.3)]" },
    sprint: { label: "Sprint", color: "bg-[oklch(0.78_0.17_145/0.15)] text-[oklch(0.78_0.17_145)] border-[oklch(0.78_0.17_145/0.3)]" },
    combine: { label: "NFL Combine", color: "bg-[oklch(0.80_0.16_85/0.15)] text-[oklch(0.80_0.16_85)] border-[oklch(0.80_0.16_85/0.3)]" },
  };
  const { label, color } = map[sport] ?? map.running;
  return (
    <span className={cn("text-xs px-2 py-0.5 rounded border font-medium", color)}>{label}</span>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "completed") return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
  if (status === "failed") return <XCircle className="w-4 h-4 text-red-400" />;
  return <Loader2 className="w-4 h-4 text-[oklch(0.60_0.22_250)] animate-spin" />;
}

function GradeDisplay({ grade, score }: { grade?: string | null; score?: number | null }) {
  if (!grade || score == null) return <span className="text-muted-foreground text-sm">—</span>;
  const color =
    grade.startsWith("A") ? "text-emerald-400" :
    grade.startsWith("B") ? "text-[oklch(0.72_0.22_35)]" :
    grade.startsWith("C") ? "text-yellow-400" : "text-red-400";
  return (
    <div className="text-right">
      <div className={cn("font-display text-2xl", color)}>{grade}</div>
      <div className="text-xs text-muted-foreground">{Math.round(score)}/100</div>
    </div>
  );
}

const SPORT_FILTERS = [
  { id: "all", label: "All Sports" },
  { id: "running", label: "Running" },
  { id: "catching", label: "Catching" },
  { id: "cone_drills", label: "Cone Drills" },
  { id: "sprint", label: "Sprint" },
  { id: "combine", label: "NFL Combine" },
];

export default function History() {
  const { isAuthenticated, loading } = useAuth();
  const [sportFilter, setSportFilter] = useState("all");
  const { data, isLoading } = trpc.analysis.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const filteredData = data?.filter((d) =>
    sportFilter === "all" ? true : d.sport === sportFilter
  );

  if (loading || isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-16 bg-animated-mesh">
        <div className="container max-w-4xl">
          <div className="mb-10">
            <div className="h-4 w-32 bg-surface-2 rounded animate-pulse mb-3" />
            <div className="h-12 w-80 bg-surface-2 rounded animate-pulse mb-2" />
          </div>
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[1,2,3].map(i => <div key={i} className="surface-card rounded-xl p-4 h-20 animate-pulse" />)}
          </div>
          <div className="space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="surface-card rounded-xl p-5 h-16 animate-pulse" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center max-w-md">
          <Activity className="w-12 h-12 text-[oklch(0.72_0.22_35)] mx-auto mb-4" />
          <h2 className="font-display text-4xl text-foreground mb-3">SIGN IN TO VIEW HISTORY</h2>
          <p className="text-muted-foreground mb-6">
            Your analysis history is saved to your account. Sign in to track your progress over time.
          </p>
          <Button
            className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold glow-orange"
            onClick={() => (window.location.href = getLoginUrl())}
          >
            <Zap className="w-4 h-4 mr-2" />
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 bg-animated-mesh">
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <Activity className="w-3.5 h-3.5 text-[oklch(0.72_0.22_35)]" />
            <span className="tracking-widest uppercase">Athlete Progress</span>
          </div>
          <div className="flex items-end justify-between">
            <h1 className="font-display text-5xl md:text-6xl text-foreground">
              ANALYSIS <span className="gradient-text-orange">HISTORY</span>
            </h1>
            <Link href="/analyze">
              <Button
                size="sm"
                className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold"
              >
                <Upload className="w-4 h-4 mr-2" />
                New Analysis
              </Button>
            </Link>
          </div>
        </div>

        {/* Sport Filter */}
        {data && data.length > 0 && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            {SPORT_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setSportFilter(f.id)}
                className={cn(
                  "text-xs px-3 py-1.5 rounded-full border transition-all duration-200",
                  sportFilter === f.id
                    ? "bg-[oklch(0.72_0.22_35)] text-black border-[oklch(0.72_0.22_35)] font-bold"
                    : "border-white/15 text-muted-foreground hover:border-white/30 hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {/* Stats Summary */}
        {data && data.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: "Total Analyses", value: data.length },
              {
                label: "Completed",
                value: data.filter((d) => d.status === "completed").length,
              },
              {
                label: "Avg Score",
                value:
                  Math.round(
                    data
                      .filter((d) => d.formScore != null)
                      .reduce((acc, d) => acc + (d.formScore ?? 0), 0) /
                      Math.max(1, data.filter((d) => d.formScore != null).length)
                  ) || "—",
              },
            ].map((s) => (
              <div key={s.label} className="surface-card rounded-xl p-4 text-center">
                <div className="font-display text-3xl gradient-text-orange mb-1">{s.value}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-widest">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* List */}
        {!filteredData || filteredData.length === 0 ? (
          <div className="surface-card rounded-2xl p-16 text-center">
            <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
            <h3 className="font-display text-3xl text-foreground mb-3">NO ANALYSES YET</h3>
            <p className="text-muted-foreground mb-6">
              Upload your first movement video to get started with AI-powered biomechanical analysis.
            </p>
            <Link href="/analyze">
              <Button className="bg-[oklch(0.72_0.22_35)] hover:bg-[oklch(0.65_0.22_35)] text-black font-bold glow-orange">
                <Zap className="w-4 h-4 mr-2" />
                Start Analyzing
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredData!.map((item) => (
              <Link key={item.id} href={`/results/${item.id}`}>
                <div className="surface-card rounded-xl p-5 hover:border-[oklch(0.72_0.22_35/0.3)] transition-all duration-200 hover:bg-[oklch(0.12_0.018_260)] cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      <StatusIcon status={item.status} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <SportBadge sport={item.sport} />
                        <span className="text-sm font-medium text-foreground truncate">
                          {item.movementType}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                    <GradeDisplay grade={item.overallGrade} score={item.formScore} />
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-[oklch(0.72_0.22_35)] transition-colors flex-shrink-0" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
