/**
 * AdminPanel.tsx
 * Admin-only dashboard for managing promo codes, bypass codes, and subscription metrics.
 * Route: /admin
 * Requires: role === "admin"
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Shield,
  Key,
  Plus,
  Trash2,
  Ban,
  Copy,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Lock,
  LogIn,
  AlertTriangle,
  CheckCircle,
  XCircle,
  BarChart2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type PlanFilter = "all" | "active" | "expired" | "exhausted" | "bypass";

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminPanel() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  // Create code form state
  const [newCode, setNewCode] = useState("");
  const [newPlan, setNewPlan] = useState<"free" | "pro" | "elite">("pro");
  const [maxUses, setMaxUses] = useState("");
  const [expiresInDays, setExpiresInDays] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [isAdminBypass, setIsAdminBypass] = useState(false);
  const [description, setDescription] = useState("");
  const [codeFilter, setCodeFilter] = useState<PlanFilter>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // tRPC hooks
  const statsQuery = trpc.promoCode.getStats.useQuery(undefined, { enabled: user?.role === "admin" });
  const codesQuery = trpc.promoCode.listCodes.useQuery(
    { filter: codeFilter, limit: 100 },
    { enabled: user?.role === "admin" }
  );
  const createMutation = trpc.promoCode.createCode.useMutation({
    onSuccess: (data) => {
      toast.success(`Code Created: ${data.code}`);
      codesQuery.refetch();
      statsQuery.refetch();
      setNewCode("");
      setDescription("");
      setMaxUses("");
      setExpiresInDays("");
      setDurationDays("");
      setShowCreateForm(false);
    },
    onError: (err) => toast.error(err.message),
  });
  const revokeMutation = trpc.promoCode.revokeCode.useMutation({
    onSuccess: () => { codesQuery.refetch(); toast.success("Code Revoked"); },
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = trpc.promoCode.deleteCode.useMutation({
    onSuccess: () => { codesQuery.refetch(); statsQuery.refetch(); toast.success("Code Deleted"); },
    onError: (err) => toast.error(err.message),
  });

  // Auth guard
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-lime-400 animate-spin" />
      </div>
    );
  }
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex flex-col items-center justify-center gap-4">
        <Lock className="w-16 h-16 text-red-400" />
        <h1 className="text-2xl font-bold text-white">Admin Access Required</h1>
        <p className="text-gray-400">You don't have permission to view this page.</p>
        <Button onClick={() => navigate("/")} variant="outline" className="border-lime-400 text-lime-400">
          Go Home
        </Button>
      </div>
    );
  }

  const stats = statsQuery.data;
  const codes = codesQuery.data ?? [];

  // Auth log state
  const [authLogPage, setAuthLogPage] = useState(1);
  const [authEventFilter, setAuthEventFilter] = useState("");
  const [authProviderFilter, setAuthProviderFilter] = useState("");
  const [authSuccessFilter, setAuthSuccessFilter] = useState("");
  const [authEmailSearch, setAuthEmailSearch] = useState("");
  const AUTH_LOG_LIMIT = 25;

  // Activity log state
  const [activityPage, setActivityPage] = useState(1);
  const [activityCategory, setActivityCategory] = useState("");
  const [activityUserSearch, setActivityUserSearch] = useState("");
  const ACTIVITY_LIMIT = 25;

  const authLogsQuery = trpc.activityLog.getAuthLogs.useQuery({
    page: authLogPage,
    limit: AUTH_LOG_LIMIT,
    event: (authEventFilter || undefined) as any,
    provider: (authProviderFilter || undefined) as any,
    success: (authSuccessFilter || undefined) as any,
    userEmail: authEmailSearch || undefined,
  }, { enabled: user?.role === "admin" });

  const authStatsQuery = trpc.activityLog.getAuthStats.useQuery(undefined, { enabled: user?.role === "admin" });

  const allActivityQuery = trpc.activityLog.listAllActivity.useQuery({
    page: activityPage,
    limit: ACTIVITY_LIMIT,
    category: (activityCategory || undefined) as any,
    userOpenId: activityUserSearch || undefined,
  }, { enabled: user?.role === "admin" });

  const globalStatsQuery = trpc.activityLog.getGlobalStats.useQuery(undefined, { enabled: user?.role === "admin" });

  const clearOldLogsMutation = trpc.activityLog.clearOldLogs.useMutation({
    onSuccess: (data) => {
      toast.success(`Cleared logs older than ${data.cutoffDate.slice(0, 10)}`);
      authLogsQuery.refetch();
      allActivityQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  function handleCreate() {
    createMutation.mutate({
      code: newCode.trim() || undefined,
      plan: newPlan,
      maxUses: maxUses ? parseInt(maxUses) : undefined,
      expiresInDays: expiresInDays ? parseInt(expiresInDays) : undefined,
      durationDays: durationDays ? parseInt(durationDays) : undefined,
      isAdminBypass,
      description: description || undefined,
    });
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
      toast.success(`"${code}" copied to clipboard`);
  }

  const planBadgeColor: Record<string, string> = {
    free: "bg-gray-700 text-gray-300",
    pro: "bg-blue-900 text-blue-300",
    elite: "bg-purple-900 text-purple-300",
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0d1220] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-7 h-7 text-lime-400" />
            <div>
              <h1 className="text-xl font-bold text-white">Admin Panel</h1>
              <p className="text-xs text-gray-400">Promo Codes & Subscription Management</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="border-white/20 text-gray-300 hover:text-white"
            onClick={() => navigate("/")}
          >
            ← Back to App
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <Users className="w-8 h-8 text-blue-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
                    <p className="text-xs text-gray-400">Total Users</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-8 h-8 text-lime-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.mrrFormatted}</p>
                    <p className="text-xs text-gray-400">Est. MRR</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <Activity className="w-8 h-8 text-orange-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.trialCount}</p>
                    <p className="text-xs text-gray-400">On Trial</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-green-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.activePayingCount}</p>
                    <p className="text-xs text-gray-400">Active Paying</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Plan Distribution */}
        {stats && (
          <Card className="bg-[#0d1220] border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-white text-base">Plan Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {(["free", "pro", "elite"] as const).map((plan) => (
                  <div key={plan} className="text-center p-3 rounded-lg bg-white/5">
                    <p className="text-2xl font-bold text-white">{stats.planCounts[plan] ?? 0}</p>
                    <p className="text-xs text-gray-400 capitalize mt-1">{plan === "pro" ? "Coach Pro" : plan}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Active Codes</span>
                  <span className="text-white font-medium">{stats.activeCodes}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Total Redemptions</span>
                  <span className="text-white font-medium">{stats.totalRedemptions}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Bypass Redemptions</span>
                  <span className="text-white font-medium">{stats.bypassRedemptions}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Trialing Users</span>
                  <span className="text-white font-medium">{stats.trialCount}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Promo Code Manager */}
        <Card className="bg-[#0d1220] border-white/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <Key className="w-5 h-5 text-lime-400" />
                  Promo & Bypass Codes
                </CardTitle>
                <CardDescription className="text-gray-400 mt-1">
                  Create codes to grant plan access without Stripe payment
                </CardDescription>
              </div>
              <Button
                size="sm"
                className="bg-lime-500 hover:bg-lime-400 text-black font-semibold"
                onClick={() => setShowCreateForm(!showCreateForm)}
              >
                <Plus className="w-4 h-4 mr-1" />
                {showCreateForm ? "Cancel" : "New Code"}
                {showCreateForm ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
              </Button>
            </div>
          </CardHeader>

          {/* Create Form */}
          {showCreateForm && (
            <CardContent className="border-t border-white/10 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Code (leave blank to auto-generate)</label>
                  <Input
                    placeholder="e.g. COACH2026 or ADMIN-BYPASS"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Plan Granted</label>
                  <Select value={newPlan} onValueChange={(v) => setNewPlan(v as typeof newPlan)}>
                    <SelectTrigger className="bg-white/5 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2035] border-white/20">
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="pro">Coach Pro ($29/mo)</SelectItem>
                      <SelectItem value="elite">Elite ($79/mo)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Max Uses (blank = unlimited)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 100"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Expires In (days, blank = never)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 30"
                    value={expiresInDays}
                    onChange={(e) => setExpiresInDays(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Access Duration (days, blank = permanent)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 365"
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Description (internal note)</label>
                  <Input
                    placeholder="e.g. For NFL combine coaches"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAdminBypass}
                    onChange={(e) => setIsAdminBypass(e.target.checked)}
                    className="w-4 h-4 accent-lime-400"
                  />
                  <span className="text-sm text-gray-300">
                    Admin Bypass Code{" "}
                    <span className="text-xs text-gray-500">(skips Stripe, grants direct access)</span>
                  </span>
                </label>
                <Button
                  onClick={handleCreate}
                  disabled={createMutation.isPending}
                  className="ml-auto bg-lime-500 hover:bg-lime-400 text-black font-semibold"
                >
                  {createMutation.isPending ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-1" />
                  ) : (
                    <Plus className="w-4 h-4 mr-1" />
                  )}
                  Create Code
                </Button>
              </div>
            </CardContent>
          )}

          {/* Filter Tabs */}
          <CardContent className="border-t border-white/10 pt-4">
            <div className="flex gap-2 flex-wrap mb-4">
              {(["all", "active", "expired", "exhausted", "bypass"] as PlanFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setCodeFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${
                    codeFilter === f
                      ? "bg-lime-500 text-black"
                      : "bg-white/10 text-gray-400 hover:bg-white/20"
                  }`}
                >
                  {f}
                </button>
              ))}
              <button
                onClick={() => codesQuery.refetch()}
                className="ml-auto p-1.5 rounded-full bg-white/10 text-gray-400 hover:text-white hover:bg-white/20 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Code Table */}
            {codesQuery.isLoading ? (
              <div className="flex justify-center py-8">
                <RefreshCw className="w-6 h-6 text-lime-400 animate-spin" />
              </div>
            ) : codes.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Key className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No codes found. Create your first code above.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {codes.map((code) => (
                  <div
                    key={code.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                      code.isActive !== "yes" || code.isExpired || code.isExhausted
                        ? "bg-white/3 border-white/5 opacity-60"
                        : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    {/* Code + badges */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => copyCode(code.code)}
                          className="font-mono text-sm font-bold text-lime-300 hover:text-lime-200 flex items-center gap-1"
                          title="Click to copy"
                        >
                          {code.code}
                          <Copy className="w-3 h-3 opacity-50" />
                        </button>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${planBadgeColor[code.plan]}`}>
                          {code.plan === "pro" ? "Coach Pro" : code.plan.toUpperCase()}
                        </span>
                        {code.isAdminBypass === "yes" && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-900 text-red-300">
                            BYPASS
                          </span>
                        )}
                        {code.isActive !== "yes" && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-400">
                            REVOKED
                          </span>
                        )}
                        {code.isExpired && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-yellow-900 text-yellow-300">
                            EXPIRED
                          </span>
                        )}
                        {code.isExhausted && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-orange-900 text-orange-300">
                            EXHAUSTED
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>Used: {code.usedCount}{code.maxUses ? `/${code.maxUses}` : ""}</span>
                        {code.durationDays && <span>Duration: {code.durationDays}d</span>}
                        {code.expiresAt && (
                          <span>
                            Expires: {new Date(code.expiresAt).toLocaleDateString()}
                          </span>
                        )}
                        {code.description && <span className="truncate max-w-48">{code.description}</span>}
                      </div>
                    </div>

                    {/* Usage bar */}
                    {code.usagePercent !== null && (
                      <div className="hidden md:block w-24">
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-lime-500 rounded-full transition-all"
                            style={{ width: `${Math.min(code.usagePercent, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 text-right mt-0.5">{code.usagePercent}%</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {code.isActive === "yes" && !code.isExpired && !code.isExhausted && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10"
                          onClick={() => revokeMutation.mutate({ id: code.id })}
                          title="Revoke code"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        onClick={() => {
                          if (confirm(`Delete code "${code.code}" permanently?`)) {
                            deleteMutation.mutate({ id: code.id });
                          }
                        }}
                        title="Delete code"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Auth Logs ───────────────────────────────────────────────────── */}
        <Card className="bg-[#0d1220] border-white/10">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-base flex items-center gap-2">
                <LogIn className="w-4 h-4 text-blue-400" />
                Auth Logs
              </CardTitle>
              <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white"
                onClick={() => authLogsQuery.refetch()}>
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {authStatsQuery.data && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {authStatsQuery.data.eventCounts.map((ec: any) => (
                  <div key={ec.event} className="bg-white/5 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-white">{ec.count}</p>
                    <p className="text-xs text-gray-400 capitalize mt-0.5">{String(ec.event).replace(/_/g, " ")}</p>
                  </div>
                ))}
              </div>
            )}
            {authStatsQuery.data?.suspiciousIps && authStatsQuery.data.suspiciousIps.length > 0 && (
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-300">Suspicious Activity Detected</p>
                  <p className="text-xs text-red-400 mt-0.5">
                    {authStatsQuery.data.suspiciousIps.length} IP(s) with 5+ failed logins in the last 24 hours
                  </p>
                  {authStatsQuery.data.suspiciousIps.slice(0, 3).map((s: any, i: number) => (
                    <p key={i} className="text-xs text-red-300 font-mono mt-0.5">
                      {s.ipAddress || "unknown IP"} — {s.count} failures {s.userEmail ? `(${s.userEmail})` : ""}
                    </p>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <select value={authEventFilter} onChange={e => { setAuthEventFilter(e.target.value); setAuthLogPage(1); }}
                className="bg-white/10 border border-white/20 text-white text-xs rounded px-2 py-1.5">
                <option value="">All Events</option>
                <option value="login">Login</option>
                <option value="signup">Signup</option>
                <option value="logout">Logout</option>
                <option value="login_failed">Login Failed</option>
                <option value="token_refresh">Token Refresh</option>
                <option value="account_linked">Account Linked</option>
              </select>
              <select value={authProviderFilter} onChange={e => { setAuthProviderFilter(e.target.value); setAuthLogPage(1); }}
                className="bg-white/10 border border-white/20 text-white text-xs rounded px-2 py-1.5">
                <option value="">All Providers</option>
                <option value="google">Google</option>
                <option value="manus">Manus</option>
                <option value="email">Email</option>
              </select>
              <select value={authSuccessFilter} onChange={e => { setAuthSuccessFilter(e.target.value); setAuthLogPage(1); }}
                className="bg-white/10 border border-white/20 text-white text-xs rounded px-2 py-1.5">
                <option value="">All Results</option>
                <option value="yes">Success</option>
                <option value="no">Failed</option>
              </select>
              <input type="text" placeholder="Search by email..."
                value={authEmailSearch} onChange={e => { setAuthEmailSearch(e.target.value); setAuthLogPage(1); }}
                className="bg-white/10 border border-white/20 text-white text-xs rounded px-2 py-1.5 placeholder:text-gray-500 min-w-[160px]" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-400 border-b border-white/10">
                    <th className="text-left py-2 pr-3">Time</th>
                    <th className="text-left py-2 pr-3">Event</th>
                    <th className="text-left py-2 pr-3">Provider</th>
                    <th className="text-left py-2 pr-3">Email</th>
                    <th className="text-left py-2 pr-3">IP</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {authLogsQuery.isLoading ? (
                    <tr><td colSpan={6} className="py-4 text-center text-gray-500">Loading...</td></tr>
                  ) : authLogsQuery.data?.logs.length === 0 ? (
                    <tr><td colSpan={6} className="py-4 text-center text-gray-500">No auth logs found</td></tr>
                  ) : authLogsQuery.data?.logs.map((log: any) => (
                    <tr key={log.id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-2 pr-3 text-gray-400 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                      <td className="py-2 pr-3">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                          log.event === "login" ? "bg-blue-900/50 text-blue-300" :
                          log.event === "signup" ? "bg-green-900/50 text-green-300" :
                          log.event === "logout" ? "bg-gray-700 text-gray-300" :
                          log.event === "login_failed" ? "bg-red-900/50 text-red-300" :
                          "bg-gray-700 text-gray-300"
                        }`}>{String(log.event).replace(/_/g, " ")}</span>
                      </td>
                      <td className="py-2 pr-3 text-gray-300 capitalize">{log.provider}</td>
                      <td className="py-2 pr-3 text-gray-300 max-w-[180px] truncate">{log.userEmail || "—"}</td>
                      <td className="py-2 pr-3 text-gray-400 font-mono">{log.ipAddress || "—"}</td>
                      <td className="py-2">
                        {log.success === "yes" ? (
                          <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-400" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {authLogsQuery.data && authLogsQuery.data.total > AUTH_LOG_LIMIT && (
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-gray-500">{authLogsQuery.data.total} total entries</p>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-400"
                    onClick={() => setAuthLogPage(p => Math.max(1, p - 1))} disabled={authLogPage === 1}>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Button>
                  <span className="text-xs text-gray-400">Page {authLogPage}</span>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-400"
                    onClick={() => setAuthLogPage(p => p + 1)}
                    disabled={authLogPage * AUTH_LOG_LIMIT >= authLogsQuery.data.total}>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Platform Activity ────────────────────────────────────────────── */}
        <Card className="bg-[#0d1220] border-white/10">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-base flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-lime-400" />
                Platform Activity
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-300 text-xs"
                  onClick={() => { if (confirm("Clear logs older than 90 days?")) clearOldLogsMutation.mutate({ olderThanDays: 90 }); }}
                  disabled={clearOldLogsMutation.isPending}>
                  Clear Old Logs
                </Button>
                <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white"
                  onClick={() => allActivityQuery.refetch()}>
                  <RefreshCw className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {globalStatsQuery.data && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-white/5 rounded-lg p-3 text-center">
                  <p className="text-xl font-bold text-white">{globalStatsQuery.data.total.toLocaleString()}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Total Actions</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3 text-center">
                  <p className="text-xl font-bold text-lime-400">{globalStatsQuery.data.activeUsers}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Active Users (7d)</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3 text-center">
                  <p className="text-xl font-bold text-orange-400 text-sm">{globalStatsQuery.data.topActions[0]?.action.replace(/_/g, " ") || "—"}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Top Action</p>
                </div>
              </div>
            )}
            {globalStatsQuery.data?.categoryBreakdown && (
              <div className="flex flex-wrap gap-2">
                {[...globalStatsQuery.data.categoryBreakdown].sort((a: any, b: any) => b.count - a.count).map((cb: any) => (
                  <div key={cb.category} className="bg-white/5 rounded px-2.5 py-1.5 text-xs">
                    <span className="text-gray-300 capitalize">{cb.category}</span>
                    <span className="text-lime-400 font-bold ml-1.5">{cb.count}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <select value={activityCategory} onChange={e => { setActivityCategory(e.target.value); setActivityPage(1); }}
                className="bg-white/10 border border-white/20 text-white text-xs rounded px-2 py-1.5">
                <option value="">All Categories</option>
                {["auth","drills","workouts","programs","exercises","media","courses","store","video","other"].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input type="text" placeholder="Filter by user openId..."
                value={activityUserSearch} onChange={e => { setActivityUserSearch(e.target.value); setActivityPage(1); }}
                className="bg-white/10 border border-white/20 text-white text-xs rounded px-2 py-1.5 placeholder:text-gray-500 min-w-[200px]" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-400 border-b border-white/10">
                    <th className="text-left py-2 pr-3">Time</th>
                    <th className="text-left py-2 pr-3">User</th>
                    <th className="text-left py-2 pr-3">Category</th>
                    <th className="text-left py-2 pr-3">Action</th>
                    <th className="text-left py-2">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {allActivityQuery.isLoading ? (
                    <tr><td colSpan={5} className="py-4 text-center text-gray-500">Loading...</td></tr>
                  ) : allActivityQuery.data?.logs.length === 0 ? (
                    <tr><td colSpan={5} className="py-4 text-center text-gray-500">No activity found</td></tr>
                  ) : allActivityQuery.data?.logs.map((log: any) => (
                    <tr key={log.id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-2 pr-3 text-gray-400 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                      <td className="py-2 pr-3">
                        <div>
                          <p className="text-gray-200">{log.userName || "Unknown"}</p>
                          <p className="text-gray-500 font-mono text-[10px] truncate max-w-[100px]">{log.userOpenId}</p>
                        </div>
                      </td>
                      <td className="py-2 pr-3"><span className="px-1.5 py-0.5 rounded bg-white/10 text-gray-300 capitalize">{log.category}</span></td>
                      <td className="py-2 pr-3 text-white">{String(log.action).replace(/_/g, " ")}</td>
                      <td className="py-2 text-gray-500 max-w-[160px] truncate">
                        {log.metadata && Object.keys(log.metadata).length > 0
                          ? Object.entries(log.metadata).slice(0, 2).map(([k, v]) => `${k}:${String(v)}`).join(" ")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {allActivityQuery.data && allActivityQuery.data.total > ACTIVITY_LIMIT && (
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-gray-500">{allActivityQuery.data.total} total entries</p>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-400"
                    onClick={() => setActivityPage(p => Math.max(1, p - 1))} disabled={activityPage === 1}>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Button>
                  <span className="text-xs text-gray-400">Page {activityPage}</span>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-400"
                    onClick={() => setActivityPage(p => p + 1)}
                    disabled={activityPage * ACTIVITY_LIMIT >= allActivityQuery.data.total}>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
