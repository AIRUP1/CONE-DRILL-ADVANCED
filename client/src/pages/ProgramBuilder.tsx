// ============================================================
// Program Builder — Multi-week training program planner
// Features:
//   • Multi-week structure (1-16 weeks)
//   • Day-by-day workout assignment
//   • Rest day marking
//   • Workout picker from library
//   • Public / private toggle
// ============================================================

import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Plus, Trash2, Edit2, ArrowLeft, Search, Calendar,
  Dumbbell, Save, Eye, EyeOff, ChevronDown, ChevronUp,
  Moon, X, BookOpen
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProgramDay {
  day: number;
  label: string;
  workoutId?: number;
  workoutTitle?: string;
  notes?: string;
  isRestDay: boolean;
}

interface ProgramWeek {
  week: number;
  days: ProgramDay[];
}

const DAY_LABELS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const LEVEL_OPTIONS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "elite", label: "Elite" },
];

const LEVEL_COLORS: Record<string, string> = {
  beginner: "bg-green-500/20 text-green-400",
  intermediate: "bg-yellow-500/20 text-yellow-400",
  advanced: "bg-orange-500/20 text-orange-400",
  elite: "bg-red-500/20 text-red-400",
};

// ─── Workout Picker ───────────────────────────────────────────────────────────

function WorkoutPicker({ onSelect, onClose }: { onSelect: (w: any) => void; onClose: () => void }) {
  const [search, setSearch] = useState("");
  const queryInput = useMemo(() => ({ page: 1, limit: 20, search: search || undefined }), [search]);
  const { data } = trpc.strength.listWorkouts.useQuery(queryInput);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search workouts..."
          className="pl-9 bg-white/5 border-white/10 text-white"
          autoFocus
        />
      </div>
      <div className="max-h-72 overflow-y-auto space-y-1">
        {data?.workouts.map((w: any) => {
          const exercises = w.exercisesJson ? JSON.parse(w.exercisesJson) : [];
          return (
            <button
              key={w.id}
              onClick={() => { onSelect(w); onClose(); }}
              className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white group-hover:text-[#AAFF00] transition-colors">{w.title}</p>
                  <p className="text-xs text-gray-500">{exercises.length} exercises · {w.difficulty}</p>
                </div>
                <Plus className="w-4 h-4 text-gray-500 group-hover:text-[#AAFF00]" />
              </div>
            </button>
          );
        })}
        {data?.workouts.length === 0 && (
          <p className="text-center text-gray-500 py-6 text-sm">No workouts found</p>
        )}
      </div>
    </div>
  );
}

// ─── Week Planner ─────────────────────────────────────────────────────────────

function WeekPlanner({ week, onChange }: { week: ProgramWeek; onChange: (updated: ProgramWeek) => void }) {
  const [pickerDay, setPickerDay] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(true);

  const updateDay = (dayIdx: number, updates: Partial<ProgramDay>) => {
    onChange({
      ...week,
      days: week.days.map((d, i) => i === dayIdx ? { ...d, ...updates } : d),
    });
  };

  const assignWorkout = (dayIdx: number, workout: any) => {
    updateDay(dayIdx, { workoutId: workout.id, workoutTitle: workout.title, isRestDay: false });
  };

  const clearDay = (dayIdx: number) => {
    updateDay(dayIdx, { workoutId: undefined, workoutTitle: undefined, isRestDay: false });
  };

  const toggleRest = (dayIdx: number) => {
    const day = week.days[dayIdx];
    updateDay(dayIdx, { isRestDay: !day.isRestDay, workoutId: undefined, workoutTitle: undefined });
  };

  return (
    <div className="border border-white/10 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white/5 hover:bg-white/8 transition-colors"
      >
        <span className="font-semibold text-white text-sm">Week {week.week}</span>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {expanded && (
        <div className="grid grid-cols-7 gap-px bg-white/5">
          {week.days.map((day, i) => (
            <div key={i} className={`bg-[#0a0a0a] p-2 min-h-[80px] flex flex-col gap-1 ${day.isRestDay ? "opacity-60" : ""}`}>
              <p className="text-xs font-medium text-gray-400 truncate">{DAY_LABELS[i]}</p>

              {day.isRestDay ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-1">
                  <Moon className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-blue-400">Rest</span>
                </div>
              ) : day.workoutTitle ? (
                <div className="flex-1 bg-[#AAFF00]/10 border border-[#AAFF00]/20 rounded p-1.5">
                  <p className="text-xs text-[#AAFF00] font-medium leading-tight line-clamp-2">{day.workoutTitle}</p>
                  <button onClick={() => clearDay(i)} className="mt-1 text-xs text-gray-500 hover:text-red-400 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setPickerDay(i)}
                  className="flex-1 border border-dashed border-white/10 rounded flex items-center justify-center hover:border-[#AAFF00]/30 hover:bg-[#AAFF00]/5 transition-colors"
                >
                  <Plus className="w-3 h-3 text-gray-600" />
                </button>
              )}

              <button
                onClick={() => toggleRest(i)}
                className={`text-xs px-1 py-0.5 rounded transition-colors ${day.isRestDay ? "text-blue-400 hover:text-gray-400" : "text-gray-600 hover:text-blue-400"}`}
              >
                {day.isRestDay ? "Undo" : "Rest"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Workout Picker Dialog */}
      <Dialog open={pickerDay !== null} onOpenChange={() => setPickerDay(null)}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">
              Assign Workout — {pickerDay !== null ? DAY_LABELS[pickerDay] : ""}
            </DialogTitle>
          </DialogHeader>
          {pickerDay !== null && (
            <WorkoutPicker
              onSelect={w => assignWorkout(pickerDay, w)}
              onClose={() => setPickerDay(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Program Form ─────────────────────────────────────────────────────────────

function buildEmptyWeeks(count: number): ProgramWeek[] {
  return Array.from({ length: count }, (_, wi) => ({
    week: wi + 1,
    days: Array.from({ length: 7 }, (_, di) => ({
      day: di + 1,
      label: DAY_LABELS[di],
      isRestDay: false,
    })),
  }));
}

function ProgramForm({ initial, onSave, onCancel }: { initial?: any; onSave: (data: any) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [sport, setSport] = useState(initial?.sport || "");
  const [level, setLevel] = useState(initial?.level || "intermediate");
  const [isPublic, setIsPublic] = useState(initial?.isPublic !== "no");
  const [durationWeeks, setDurationWeeks] = useState(initial?.durationWeeks || 4);
  const [weeks, setWeeks] = useState<ProgramWeek[]>(
    initial?.weeksJson ? JSON.parse(initial.weeksJson) : (initial?.weeks ?? buildEmptyWeeks(4))
  );

  const handleWeeksChange = (n: number) => {
    const clamped = Math.max(1, Math.min(16, n));
    setDurationWeeks(clamped);
    setWeeks(prev => {
      if (clamped > prev.length) {
        return [...prev, ...buildEmptyWeeks(clamped - prev.length).map((w, i) => ({ ...w, week: prev.length + i + 1 }))];
      }
      return prev.slice(0, clamped);
    });
  };

  const updateWeek = (i: number, updated: ProgramWeek) => {
    setWeeks(prev => prev.map((w, idx) => idx === i ? updated : w));
  };

  const handleSave = () => {
    if (!title.trim()) { toast.error("Program title is required"); return; }
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      sport: sport.trim() || undefined,
      level,
      durationWeeks,
      weeks,
      isPublic: isPublic ? "yes" : "no",
    });
  };

  return (
    <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Label className="text-gray-300">Program Title *</Label>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. 8-Week Speed & Power Block" className="mt-1 bg-white/5 border-white/10 text-white" />
        </div>
        <div>
          <Label className="text-gray-300">Sport</Label>
          <Input value={sport} onChange={e => setSport(e.target.value)} placeholder="Football" className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
        </div>
        <div>
          <Label className="text-gray-300">Level</Label>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEVEL_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-gray-300">Duration (weeks)</Label>
          <Input
            type="number"
            min={1}
            max={16}
            value={durationWeeks}
            onChange={e => handleWeeksChange(parseInt(e.target.value) || 1)}
            className="mt-1 bg-white/5 border-white/10 text-white text-sm"
          />
        </div>
        <div className="flex items-end">
          <button
            onClick={() => setIsPublic(!isPublic)}
            className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border transition-colors ${isPublic ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-white/5 border-white/10 text-gray-400"}`}
          >
            {isPublic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {isPublic ? "Public" : "Private"}
          </button>
        </div>
      </div>

      <div>
        <Label className="text-gray-300">Description</Label>
        <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
      </div>

      {/* Week Planners */}
      <div>
        <Label className="text-gray-300 mb-2 block">Weekly Schedule</Label>
        <div className="space-y-3">
          {weeks.map((week, i) => (
            <WeekPlanner key={i} week={week} onChange={updated => updateWeek(i, updated)} />
          ))}
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <Button onClick={handleSave} className="flex-1 bg-[#AAFF00] text-black hover:bg-[#88CC00]">
          <Save className="w-4 h-4 mr-1" /> Save Program
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
      </div>
    </div>
  );
}

// ─── Program Card ─────────────────────────────────────────────────────────────

function ProgramCard({ program, onEdit, onDelete, canEdit }: {
  program: any; onEdit: () => void; onDelete: () => void; canEdit: boolean;
}) {
  const weeks: ProgramWeek[] = program.weeksJson ? JSON.parse(program.weeksJson) : [];
  const totalWorkouts = weeks.reduce((acc, w) => acc + w.days.filter(d => d.workoutId && !d.isRestDay).length, 0);

  return (
    <Card className="bg-[#0a0a0a] border-white/10 hover:border-white/20 transition-all group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-white text-sm leading-tight">{program.title}</h3>
          {canEdit && (
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={onEdit} className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={onDelete} className="p-1 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {program.description && <p className="text-xs text-gray-400 mb-3 line-clamp-2">{program.description}</p>}

        <div className="flex flex-wrap gap-1 mb-3">
          <span className={`text-xs px-2 py-0.5 rounded-full ${LEVEL_COLORS[program.level] || ""}`}>{program.level}</span>
          {program.sport && <Badge variant="outline" className="text-xs">{program.sport}</Badge>}
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-white/5 rounded p-2 text-center">
            <p className="text-lg font-bold text-[#AAFF00]">{program.durationWeeks}</p>
            <p className="text-xs text-gray-400">Weeks</p>
          </div>
          <div className="bg-white/5 rounded p-2 text-center">
            <p className="text-lg font-bold text-white">{totalWorkouts}</p>
            <p className="text-xs text-gray-400">Sessions</p>
          </div>
        </div>

        {/* Week mini-grid preview */}
        {weeks.slice(0, 2).map((w, wi) => (
          <div key={wi} className="mb-1">
            <p className="text-xs text-gray-500 mb-0.5">Week {w.week}</p>
            <div className="flex gap-0.5">
              {w.days.map((d, di) => (
                <div
                  key={di}
                  title={d.isRestDay ? "Rest" : d.workoutTitle || "Empty"}
                  className={`h-4 flex-1 rounded-sm ${d.isRestDay ? "bg-blue-500/30" : d.workoutId ? "bg-[#AAFF00]/40" : "bg-white/5"}`}
                />
              ))}
            </div>
          </div>
        ))}
        {weeks.length > 2 && <p className="text-xs text-gray-500 mt-1">+{weeks.length - 2} more weeks</p>}
      </CardContent>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProgramBuilder() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const [myOnly, setMyOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editingProgram, setEditingProgram] = useState<any>(null);

  const queryInput = useMemo(() => ({ page, limit: 9, search: search || undefined, myOnly }), [page, search, myOnly]);
  const { data, isLoading } = trpc.strength.listPrograms.useQuery(queryInput);

  const createMutation = trpc.strength.createProgram.useMutation({
    onSuccess: () => { toast.success("Program created!"); setShowCreate(false); utils.strength.listPrograms.invalidate(); },
    onError: e => toast.error(e.message),
  });

  const updateMutation = trpc.strength.updateProgram.useMutation({
    onSuccess: () => { toast.success("Program updated!"); setEditingProgram(null); utils.strength.listPrograms.invalidate(); },
    onError: e => toast.error(e.message),
  });

  const deleteMutation = trpc.strength.deleteProgram.useMutation({
    onSuccess: () => { toast.success("Program deleted"); utils.strength.listPrograms.invalidate(); },
    onError: e => toast.error(e.message),
  });

  const totalPages = data ? Math.ceil(data.total / 9) : 1;

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/50 sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/strength-conditioning">
              <button className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </Link>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#AAFF00]" />
              <h1 className="font-bold text-white">Program Builder</h1>
            </div>
          </div>
          {isAuthenticated ? (
            <Button size="sm" onClick={() => setShowCreate(true)} className="bg-[#AAFF00] text-black hover:bg-[#88CC00] text-xs">
              <Plus className="w-3.5 h-3.5 mr-1" /> New Program
            </Button>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="sm" variant="outline" className="text-xs border-white/10">Sign In to Create</Button>
            </a>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search */}
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search programs..."
              className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
            />
          </div>
          {isAuthenticated && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setMyOnly(!myOnly); setPage(1); }}
              className={`border-white/10 text-xs ${myOnly ? "bg-blue-500/10 border-blue-500/30 text-blue-400" : "text-gray-400"}`}
            >
              My Programs
            </Button>
          )}
        </div>

        {/* Results */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-400">{isLoading ? "Loading..." : `${data?.total ?? 0} programs`}</p>
          {totalPages > 1 && (
            <div className="flex items-center gap-2 text-sm">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-2 py-1 rounded border border-white/10 disabled:opacity-30 hover:bg-white/5">←</button>
              <span className="text-gray-400">{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-2 py-1 rounded border border-white/10 disabled:opacity-30 hover:bg-white/5">→</button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 rounded-lg bg-white/5 animate-pulse" />)}
          </div>
        ) : data?.programs.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No programs yet. Build your first training program!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.programs.map((p: any) => (
              <ProgramCard
                key={p.id}
                program={p}
                onEdit={() => setEditingProgram(p)}
                onDelete={() => { if (confirm(`Delete "${p.title}"?`)) deleteMutation.mutate({ id: p.id }); }}
                canEdit={isAuthenticated && p.userOpenId === user?.openId}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-4xl">
          <DialogHeader>
            <DialogTitle className="text-white">Create New Program</DialogTitle>
          </DialogHeader>
          <ProgramForm onSave={data => createMutation.mutate(data)} onCancel={() => setShowCreate(false)} />
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editingProgram} onOpenChange={() => setEditingProgram(null)}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-4xl">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Program</DialogTitle>
          </DialogHeader>
          {editingProgram && (
            <ProgramForm
              initial={editingProgram}
              onSave={data => updateMutation.mutate({ ...data, id: editingProgram.id })}
              onCancel={() => setEditingProgram(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
