import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Gauge,
  Loader2,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Target,
  TrendingUp,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ASSESSMENT_STAGES, SPORT_ASSESSMENT_PROFILES, type AssessmentSport } from "@shared/sportAssessment";

function scoreTone(score: number) {
  if (score >= 85) return "#AAFF00";
  if (score >= 70) return "#A855F7";
  if (score >= 55) return "#F59E0B";
  return "#38BDF8";
}

export default function TeamPerformance() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamSport, setNewTeamSport] = useState<AssessmentSport>("Football");
  const [newTeamDescription, setNewTeamDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data: teams, isLoading: teamsLoading } = trpc.assessmentTeam.listMyTeams.useQuery(undefined, { enabled: !!user });
  const selectedTeam = useMemo(
    () => teams?.find((team) => team.id === selectedTeamId) ?? null,
    [selectedTeamId, teams],
  );
  const isOwner = Boolean(selectedTeam?.isOwner);
  const { data: dashboard, isLoading: dashboardLoading } = trpc.assessmentTeam.getDashboard.useQuery(
    { teamId: selectedTeamId ?? 1 },
    { enabled: !!user && !!selectedTeamId && isOwner },
  );

  useEffect(() => {
    if (!teams || teams.length === 0 || selectedTeamId !== null) return;
    const owned = teams.find((team) => team.isOwner);
    setSelectedTeamId((owned ?? teams[0]).id);
  }, [selectedTeamId, teams]);

  const createTeam = trpc.assessmentTeam.createTeam.useMutation({
    onSuccess: async ({ id, inviteCode: code }) => {
      await utils.assessmentTeam.listMyTeams.invalidate();
      setSelectedTeamId(id);
      setNewTeamName("");
      setNewTeamDescription("");
      toast.success(`Team workspace created. Invite code: ${code}`);
    },
    onError: () => toast.error("Team workspace could not be created."),
  });
  const joinTeam = trpc.assessmentTeam.joinWithCode.useMutation({
    onSuccess: async (team) => {
      await utils.assessmentTeam.listMyTeams.invalidate();
      setSelectedTeamId(team.id);
      setInviteCode("");
      toast.success(team.alreadyJoined ? `You are already on ${team.name}.` : `Joined ${team.name}. Update sharing preferences in Assessment when ready.`);
    },
    onError: () => toast.error("Team code not found. Ask your coach to verify the invitation code."),
  });

  const copyInviteCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1500);
      toast.success("Invite code copied.");
    } catch {
      toast.message(`Invite code: ${code}`);
    }
  };

  if (!user && !loading) {
    return <div className="min-h-screen bg-[#070b12] p-4 text-white"><div className="mx-auto flex min-h-[80vh] max-w-md flex-col items-center justify-center text-center"><div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/30 bg-violet-300/10 text-violet-200"><UsersRound size={30} /></div><h1 className="mt-5 text-3xl font-black">Team Performance Hub</h1><p className="mt-3 text-sm leading-6 text-white/50">Log in to create a private coach workspace, join your team with an invite code, and manage assessment sharing.</p><button onClick={() => { window.location.href = getLoginUrl("/team-performance"); }} className="mt-6 min-h-11 rounded-xl bg-[#AAFF00] px-5 text-sm font-black text-black active:scale-[0.97]"><LockKeyhole size={15} className="mr-2 inline" /> Log in to continue</button></div></div>;
  }

  return (
    <div className="min-h-screen bg-[#070b12] text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0b111b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3"><button onClick={() => navigate("/assessment")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/60 hover:text-white"><ArrowLeft size={17} /></button><div className="flex items-center gap-2.5"><div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/30 bg-violet-300/10 text-violet-200"><UsersRound size={20} /></div><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet-300">Coach command</p><h1 className="text-base font-black">Team Performance</h1></div></div></div>
          <button onClick={() => navigate("/assessment")} className="hidden min-h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-bold text-white/70 hover:bg-white/[0.08] sm:flex"><Gauge size={14} className="text-[#AAFF00]" /> Athlete assessment</button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-violet-300/20 bg-[radial-gradient(circle_at_90%_10%,rgba(167,139,250,0.18),transparent_35%),linear-gradient(125deg,#11152a_0%,#0a1019_62%,#101526_100%)] p-5 sm:p-8">
          <div className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ backgroundImage: "linear-gradient(rgba(167,139,250,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.22) 1px, transparent 1px)", backgroundSize: "34px 34px" }} />
          <div className="relative max-w-3xl"><p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-violet-300"><ShieldCheck size={15} /> Consent-first comparison workspace</p><h2 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-5xl">See the squad trend. <span className="text-violet-300">Respect every athlete’s control.</span></h2><p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">Create a private team, share a short invite code, and compare only athletes who separately opt in. Coaches see summary scores, stages, deltas, and next focus areas—not raw private history.</p></div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-4"><div className="flex items-center justify-between"><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">Your teams</p><span className="text-xs text-white/35">{teams?.length ?? 0}</span></div><div className="mt-3 space-y-2">{teamsLoading ? <div className="flex items-center gap-2 py-3 text-xs text-white/45"><Loader2 size={14} className="animate-spin" /> Loading workspaces...</div> : teams?.length ? teams.map((team) => { const active = team.id === selectedTeamId; const p = SPORT_ASSESSMENT_PROFILES[team.sport as AssessmentSport]; return <button key={team.id} onClick={() => setSelectedTeamId(team.id)} className="w-full rounded-xl border p-3 text-left transition-all" style={{ borderColor: active ? `${p.color}70` : "rgba(255,255,255,0.08)", background: active ? `${p.color}12` : "rgba(255,255,255,0.02)" }}><div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-black" style={{ color: active ? p.color : "rgba(255,255,255,0.78)" }}>{team.name}</span>{team.isOwner ? <Crown size={14} className="text-amber-300" /> : <UserPlus size={14} className="text-white/35" />}</div><p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/38">{team.sport} · {team.isOwner ? "Owner coach" : "Athlete"}</p></button>; }) : <p className="py-2 text-sm leading-5 text-white/42">Create a team or join an existing one with a coach-issued code.</p>}</div></div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-4"><div className="flex items-center gap-2"><Plus size={15} className="text-[#AAFF00]" /><h3 className="text-sm font-black">Create coach workspace</h3></div><input value={newTeamName} onChange={(event) => setNewTeamName(event.target.value)} placeholder="e.g. Wildcats DB Room" className="mt-3 min-h-10 w-full rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none placeholder:text-white/28 focus:border-[#AAFF00]/55" /><select value={newTeamSport} onChange={(event) => setNewTeamSport(event.target.value as AssessmentSport)} className="mt-2 min-h-10 w-full rounded-lg border border-white/10 bg-black/20 px-3 text-sm font-bold text-white outline-none focus:border-[#AAFF00]/55">{(Object.keys(SPORT_ASSESSMENT_PROFILES) as AssessmentSport[]).map((sport) => <option key={sport} value={sport}>{sport}</option>)}</select><input value={newTeamDescription} onChange={(event) => setNewTeamDescription(event.target.value)} placeholder="Optional team note" className="mt-2 min-h-10 w-full rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none placeholder:text-white/28 focus:border-[#AAFF00]/55" /><button onClick={() => { if (!newTeamName.trim()) return toast.error("Enter a team name first."); createTeam.mutate({ name: newTeamName, sport: newTeamSport, description: newTeamDescription || undefined }); }} disabled={createTeam.isPending} className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#AAFF00] text-xs font-black text-black disabled:opacity-50 active:scale-[0.97]">{createTeam.isPending ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} Create team</button></div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-4"><div className="flex items-center gap-2"><UserPlus size={15} className="text-violet-300" /><h3 className="text-sm font-black">Join as athlete</h3></div><p className="mt-1 text-[11px] leading-4 text-white/42">Joining does not share results. Opt in from your Assessment profile if you choose.</p><div className="mt-3 flex gap-2"><input value={inviteCode} onChange={(event) => setInviteCode(event.target.value.toUpperCase())} placeholder="INVITE CODE" className="min-h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-black/20 px-3 text-xs font-black tracking-[0.12em] text-white outline-none placeholder:text-white/28 focus:border-violet-300/55" /><button onClick={() => { if (!inviteCode.trim()) return toast.error("Enter a team invite code."); joinTeam.mutate({ inviteCode }); }} disabled={joinTeam.isPending} className="min-h-10 rounded-lg border border-violet-300/35 bg-violet-300/10 px-3 text-xs font-black text-violet-200 disabled:opacity-50">{joinTeam.isPending ? <Loader2 size={14} className="animate-spin" /> : "Join"}</button></div></div>
          </aside>

          <section className="min-w-0">
            {!selectedTeam ? <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center"><UsersRound size={30} className="mx-auto text-white/25" /><h2 className="mt-3 text-xl font-black">Start with a private team workspace</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/45">Create a coach workspace on the left, then share the generated invite code with athletes. They independently choose whether their assessment summary appears here.</p></div> : !isOwner ? <div className="rounded-2xl border border-white/10 bg-[#0d1420] p-6"><div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-300/10 text-violet-200"><ShieldCheck size={22} /></div><h2 className="mt-4 text-xl font-black">You joined {selectedTeam.name}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/50">This is a coach-owned workspace. Your private data is not shared automatically. Visit your <button onClick={() => navigate("/assessment")} className="font-bold text-[#AAFF00] underline underline-offset-4">Assessment profile</button> to decide whether you want your latest summary included in comparisons.</p></div> : <>
              <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0d1420] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div><div className="flex items-center gap-2"><span className="text-2xl">{SPORT_ASSESSMENT_PROFILES[selectedTeam.sport as AssessmentSport].icon}</span><h2 className="text-2xl font-black">{selectedTeam.name}</h2></div><p className="mt-1 text-sm text-white/45">{selectedTeam.description || `${selectedTeam.sport} assessment workspace`}</p></div><button onClick={() => copyInviteCode(selectedTeam.inviteCode)} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-violet-300/30 bg-violet-300/10 px-4 text-sm font-black text-violet-100 transition-colors hover:bg-violet-300/[0.16]">{copiedCode === selectedTeam.inviteCode ? <Check size={16} /> : <Copy size={16} />} Invite: {selectedTeam.inviteCode}</button></div>
              {dashboardLoading ? <div className="mt-5 flex min-h-72 items-center justify-center rounded-2xl border border-white/10 bg-[#0d1420] text-sm text-white/45"><Loader2 size={17} className="mr-2 animate-spin" /> Loading comparison data...</div> : dashboard ? <div className="mt-5 space-y-5"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[{ label: "Rostered athletes", value: dashboard.rosterCount, icon: <UsersRound size={17} />, color: "#A78BFA" }, { label: "Sharing summaries", value: dashboard.sharedCount, icon: <ShieldCheck size={17} />, color: "#38BDF8" }, { label: "Squad average", value: dashboard.averages ? `${dashboard.averages.score}/100` : "—", icon: <Gauge size={17} />, color: "#AAFF00" }, { label: "Trending up", value: dashboard.averages?.improving ?? 0, icon: <TrendingUp size={17} />, color: "#FBBF24" }].map((stat) => <div key={stat.label} className="rounded-2xl border border-white/10 bg-[#0d1420] p-4"><div className="flex items-center gap-2" style={{ color: stat.color }}>{stat.icon}<span className="text-[10px] font-black uppercase tracking-[0.1em] text-white/40">{stat.label}</span></div><p className="mt-3 text-3xl font-black text-white">{stat.value}</p></div>)}</div>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1420]"><div className="flex flex-col gap-2 border-b border-white/8 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">Opted-in athlete comparison</p><h3 className="mt-1 text-lg font-black">Latest assessment summaries</h3></div>{dashboard.averages?.retestNeeded ? <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[11px] font-bold text-amber-200">{dashboard.averages.retestNeeded} due to retest</span> : null}</div>{dashboard.athletes.length ? <div className="divide-y divide-white/7">{dashboard.athletes.map((athlete, index) => { const stage = ASSESSMENT_STAGES[athlete.stage]; return <motion.div key={athlete.userOpenId} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.035 }} className="grid gap-3 px-4 py-3.5 sm:grid-cols-[44px_minmax(0,1fr)_90px_100px] sm:items-center"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-xs font-black text-white/55">{String(index + 1).padStart(2, "0")}</div><div className="min-w-0"><p className="truncate text-sm font-black text-white">{athlete.name}</p><p className="mt-0.5 truncate text-[11px] text-white/42">{athlete.position} · {athlete.focusAreas.join(" · ") || "Focus areas pending"}</p></div><div className="flex items-center gap-2 sm:justify-end"><span className="text-lg font-black" style={{ color: scoreTone(athlete.score) }}>{athlete.score}</span>{athlete.scoreDelta !== null && <span className="text-[11px] font-bold" style={{ color: athlete.scoreDelta >= 0 ? "#AAFF00" : "#FB7185" }}>{athlete.scoreDelta >= 0 ? "+" : ""}{athlete.scoreDelta}</span>}</div><div className="flex items-center gap-2"><span className="rounded-full px-2 py-1 text-[10px] font-black" style={{ color: stage.color, background: `${stage.color}16` }}>{stage.label}</span><Activity size={14} className="text-white/28" /></div></motion.div>; })}</div> : <div className="p-8 text-center"><Target size={28} className="mx-auto text-white/20" /><h4 className="mt-3 font-black">No opted-in assessment summaries yet</h4><p className="mx-auto mt-2 max-w-md text-sm leading-5 text-white/44">Invite athletes, then ask each athlete to enable team summary sharing from their Assessment profile. Their results remain private until they opt in.</p></div>}</div></div> : null}</>}
          </section>
        </section>
      </main>
    </div>
  );
}
