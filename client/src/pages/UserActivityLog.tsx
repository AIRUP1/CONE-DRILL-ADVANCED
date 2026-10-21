/**
 * UserActivityLog — Personal activity timeline for authenticated users.
 *
 * Features:
 *   • Activity timeline with category icons and timestamps
 *   • Category filter tabs (all / auth / drills / workouts / programs / exercises / media / courses / store / video)
 *   • Stats summary (total actions, last 7 days, top category)
 *   • Daily activity sparkline (last 30 days)
 *   • Search by action keyword
 *   • CSV export of full history
 *   • Pagination
 */

import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LogIn, LogOut, Dumbbell, Zap, BookOpen, ShoppingBag,
  Video, Image, Activity, Search, Download, ChevronLeft,
  ChevronRight, BarChart2, Clock, TrendingUp, User, Loader2
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Category =
  | "all" | "auth" | "drills" | "workouts" | "programs"
  | "exercises" | "media" | "courses" | "store" | "video" | "other";

const CATEGORIES: { value: Category; label: string; icon: React.ReactNode; color: string }[] = [
  { value: "all",       label: "All",       icon: <Activity className="w-3.5 h-3.5" />,    color: "bg-slate-500" },
  { value: "auth",      label: "Auth",      icon: <LogIn className="w-3.5 h-3.5" />,       color: "bg-blue-500" },
  { value: "drills",    label: "Drills",    icon: <Zap className="w-3.5 h-3.5" />,         color: "bg-lime-500" },
  { value: "workouts",  label: "Workouts",  icon: <Dumbbell className="w-3.5 h-3.5" />,    color: "bg-orange-500" },
  { value: "programs",  label: "Programs",  icon: <TrendingUp className="w-3.5 h-3.5" />,  color: "bg-purple-500" },
  { value: "exercises", label: "Exercises", icon: <BarChart2 className="w-3.5 h-3.5" />,   color: "bg-red-500" },
  { value: "media",     label: "Media",     icon: <Image className="w-3.5 h-3.5" />,       color: "bg-pink-500" },
  { value: "courses",   label: "Courses",   icon: <BookOpen className="w-3.5 h-3.5" />,    color: "bg-yellow-500" },
  { value: "store",     label: "Store",     icon: <ShoppingBag className="w-3.5 h-3.5" />, color: "bg-emerald-500" },
  { value: "video",     label: "Video",     icon: <Video className="w-3.5 h-3.5" />,       color: "bg-cyan-500" },
  { value: "other",     label: "Other",     icon: <Activity className="w-3.5 h-3.5" />,    color: "bg-gray-500" },
];

function getCategoryMeta(cat: string) {
  return CATEGORIES.find(c => c.value === cat) ?? CATEGORIES[0];
}

function formatAction(action: string): string {
  return action.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function formatRelativeTime(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return d.toLocaleDateString();
}

// ─── Sparkline ────────────────────────────────────────────────────────────────

function Sparkline({ data }: { data: { date: string; count: number }[] }) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.count), 1);
  const width = 300;
  const height = 40;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (d.count / max) * height;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-10" preserveAspectRatio="none">
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        points={points}
        className="text-lime-400"
      />
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (d.count / max) * height;
        return (
          <circle key={i} cx={x} cy={y} r="2" className="fill-lime-400" />
        );
      })}
    </svg>
  );
}

// ─── CSV Export ───────────────────────────────────────────────────────────────

function exportToCSV(rows: any[]) {
  const headers = ["id", "category", "action", "metadata", "ipAddress", "createdAt"];
  const csv = [
    headers.join(","),
    ...rows.map(r =>
      headers.map(h => {
        const val = h === "metadata" ? JSON.stringify(r[h] ?? {}) : (r[h] ?? "");
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `activity-log-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function UserActivityLog() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const LIMIT = 20;

  const activityQuery = trpc.activityLog.listMyActivity.useQuery({
    page,
    limit: LIMIT,
    category: category === "all" ? undefined : category,
    search: search || undefined,
  }, { enabled: isAuthenticated });

  const statsQuery = trpc.activityLog.getMyStats.useQuery(undefined, { enabled: isAuthenticated });
  const exportQuery = trpc.activityLog.exportMyActivity.useQuery(undefined, { enabled: false });

  const totalPages = activityQuery.data ? Math.ceil(activityQuery.data.total / LIMIT) : 1;

  const topCategory = useMemo(() => {
    if (!statsQuery.data?.categoryBreakdown?.length) return null;
    return [...statsQuery.data.categoryBreakdown].sort((a, b) => b.count - a.count)[0];
  }, [statsQuery.data]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center gap-4 text-white">
        <User className="w-12 h-12 text-lime-400" />
        <h2 className="text-2xl font-bold">Sign in to view your activity</h2>
        <p className="text-gray-400">Your personal training log is waiting.</p>
        <a href={getLoginUrl()}>
          <Button className="bg-lime-500 hover:bg-lime-400 text-black font-bold">Sign In</Button>
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Activity className="w-6 h-6 text-lime-400" />
                Activity Log
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Your complete training and platform history
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-gray-700 text-gray-300 hover:text-white gap-2"
              onClick={async () => {
                const result = await exportQuery.refetch();
                if (result.data) exportToCSV(result.data);
              }}
              disabled={exportQuery.isFetching}
            >
              {exportQuery.isFetching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* Stats Row */}
        {statsQuery.data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-4">
                <p className="text-gray-400 text-xs uppercase tracking-wide">Total Actions</p>
                <p className="text-3xl font-bold text-white mt-1">{statsQuery.data.total.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-4">
                <p className="text-gray-400 text-xs uppercase tracking-wide">Last 7 Days</p>
                <p className="text-3xl font-bold text-lime-400 mt-1">{statsQuery.data.recentCount}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-4">
                <p className="text-gray-400 text-xs uppercase tracking-wide">Top Category</p>
                {topCategory ? (
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`w-2 h-2 rounded-full ${getCategoryMeta(topCategory.category).color}`} />
                    <p className="text-xl font-bold text-white capitalize">{topCategory.category}</p>
                    <p className="text-gray-400 text-sm">({topCategory.count})</p>
                  </div>
                ) : (
                  <p className="text-xl font-bold text-gray-500 mt-1">—</p>
                )}
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-4">
                <p className="text-gray-400 text-xs uppercase tracking-wide">Last Action</p>
                {statsQuery.data.latestAction ? (
                  <p className="text-sm font-medium text-white mt-1 truncate">
                    {formatAction(statsQuery.data.latestAction.action)}
                  </p>
                ) : (
                  <p className="text-sm text-gray-500 mt-1">No activity yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Sparkline */}
        {statsQuery.data?.dailyCounts && statsQuery.data.dailyCounts.length > 0 && (
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-400 font-normal flex items-center gap-2">
                <BarChart2 className="w-4 h-4" />
                Activity — Last 30 Days
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Sparkline data={statsQuery.data.dailyCounts.map(d => ({ date: d.date, count: Number(d.count) }))} />
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                onClick={() => { setCategory(cat.value); setPage(1); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  category === cat.value
                    ? "bg-lime-500 text-black"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
                }`}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </div>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search actions..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 bg-gray-900 border-gray-700 text-white placeholder:text-gray-500"
            />
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="space-y-1">
          {activityQuery.isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
            </div>
          ) : activityQuery.data?.logs.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg font-medium">No activity found</p>
              <p className="text-sm mt-1">Start training to see your activity here.</p>
            </div>
          ) : (
            activityQuery.data?.logs.map((log, idx) => {
              const meta = getCategoryMeta(log.category);
              const isLast = idx === (activityQuery.data?.logs.length ?? 0) - 1;
              return (
                <div key={log.id} className="flex gap-3 group">
                  {/* Timeline line */}
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${meta.color} bg-opacity-20 border border-opacity-30 ${meta.color.replace("bg-", "border-")}`}>
                      <span className={`${meta.color.replace("bg-", "text-")}`}>{meta.icon}</span>
                    </div>
                    {!isLast && <div className="w-px flex-1 bg-gray-800 mt-1 mb-1" />}
                  </div>
                  {/* Content */}
                  <div className={`flex-1 pb-3 ${!isLast ? "" : ""}`}>
                    <div className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 group-hover:border-gray-700 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white">{formatAction(log.action)}</p>
                          {log.metadata && Object.keys(log.metadata).length > 0 && (
                            <p className="text-xs text-gray-500 mt-0.5 truncate">
                              {Object.entries(log.metadata).slice(0, 3).map(([k, v]) =>
                                `${k}: ${String(v)}`
                              ).join(" · ")}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge variant="outline" className="text-xs border-gray-700 text-gray-400 capitalize">
                            {log.category}
                          </Badge>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatRelativeTime(log.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="border-gray-700 text-gray-300 hover:text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-gray-400">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="border-gray-700 text-gray-300 hover:text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
