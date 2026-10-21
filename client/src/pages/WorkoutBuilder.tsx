// ============================================================
// Workout Builder — Create and manage workouts
// Features:
//   • Exercise picker from library with search
//   • Sets / reps / rest editor per exercise
//   • Drag-to-reorder exercises
//   • Public / private toggle
//   • Like system for community workouts
// ============================================================

import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Plus, Trash2, Edit2, ArrowLeft, Search, Heart, Clock,
  Dumbbell, ChevronUp, ChevronDown, Save, Eye, EyeOff,
  GripVertical, X, Users
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

// ─── Types ────────────────────────────────────────────────────────────────────

interface WorkoutExercise {
  exerciseId: number;
  exerciseName: string;
  sets: number;
  reps: string;
  restSeconds: number;
  notes?: string;
}

const DIFFICULTY_OPTIONS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "elite", label: "Elite" },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: "bg-green-500/20 text-green-400",
  intermediate: "bg-yellow-500/20 text-yellow-400",
  advanced: "bg-orange-500/20 text-orange-400",
  elite: "bg-red-500/20 text-red-400",
};

// ─── Exercise Picker ──────────────────────────────────────────────────────────

function ExercisePicker({ onSelect, onClose }: { onSelect: (ex: any) => void; onClose: () => void }) {
  const [search, setSearch] = useState("");
  const queryInput = useMemo(() => ({ page: 1, limit: 30, search: search || undefined }), [search]);
  const { data } = trpc.strength.listExercises.useQuery(queryInput);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search exercises..."
          className="pl-9 bg-white/5 border-white/10 text-white"
          autoFocus
        />
      </div>
      <div className="max-h-80 overflow-y-auto space-y-1">
        {data?.exercises.map((ex: any) => (
          <button
            key={ex.id}
            onClick={() => { onSelect(ex); onClose(); }}
            className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white group-hover:text-[#AAFF00] transition-colors">{ex.name}</p>
                <p className="text-xs text-gray-500 capitalize">{ex.apparatus?.replace(/_/g, " ")} · {ex.targetMuscles?.split(",")[0]?.trim()}</p>
              </div>
              <Plus className="w-4 h-4 text-gray-500 group-hover:text-[#AAFF00]" />
            </div>
          </button>
        ))}
        {data?.exercises.length === 0 && (
          <p className="text-center text-gray-500 py-6 text-sm">No exercises found</p>
        )}
      </div>
    </div>
  );
}

// ─── Workout Exercise Row ─────────────────────────────────────────────────────

function WorkoutExerciseRow({
  item, index, total, onChange, onRemove, onMoveUp, onMoveDown
}: {
  item: WorkoutExercise; index: number; total: number;
  onChange: (updated: WorkoutExercise) => void;
  onRemove: () => void; onMoveUp: () => void; onMoveDown: () => void;
}) {
  const set = (k: keyof WorkoutExercise, v: any) => onChange({ ...item, [k]: v });

  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-3 group">
      <div className="flex items-start gap-2">
        {/* Reorder */}
        <div className="flex flex-col gap-0.5 pt-1">
          <button onClick={onMoveUp} disabled={index === 0} className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 text-gray-500 hover:text-white">
            <ChevronUp className="w-3 h-3" />
          </button>
          <button onClick={onMoveDown} disabled={index === total - 1} className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 text-gray-500 hover:text-white">
            <ChevronDown className="w-3 h-3" />
          </button>
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white">{index + 1}. {item.exerciseName}</span>
            <button onClick={onRemove} className="p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-xs text-gray-400">Sets</Label>
              <Input
                type="number"
                min={1}
                value={item.sets}
                onChange={e => set("sets", parseInt(e.target.value) || 1)}
                className="mt-0.5 h-7 text-xs bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-400">Reps / Duration</Label>
              <Input
                value={item.reps}
                onChange={e => set("reps", e.target.value)}
                placeholder="e.g. 8-12 or 30s"
                className="mt-0.5 h-7 text-xs bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-400">Rest (sec)</Label>
              <Input
                type="number"
                min={0}
                value={item.restSeconds}
                onChange={e => set("restSeconds", parseInt(e.target.value) || 60)}
                className="mt-0.5 h-7 text-xs bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>

          <Input
            value={item.notes || ""}
            onChange={e => set("notes", e.target.value)}
            placeholder="Coaching note (optional)"
            className="h-7 text-xs bg-white/5 border-white/10 text-white placeholder:text-gray-600"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Workout Form ─────────────────────────────────────────────────────────────

function WorkoutForm({ initial, onSave, onCancel }: { initial?: any; onSave: (data: any) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [sport, setSport] = useState(initial?.sport || "");
  const [duration, setDuration] = useState(initial?.durationMinutes?.toString() || "");
  const [difficulty, setDifficulty] = useState(initial?.difficulty || "intermediate");
  const [isPublic, setIsPublic] = useState(initial?.isPublic !== "no");
  const [exercises, setExercises] = useState<WorkoutExercise[]>(
    initial?.exercisesJson ? JSON.parse(initial.exercisesJson) : (initial?.exercises ?? [])
  );
  const [showPicker, setShowPicker] = useState(false);

  const addExercise = (ex: any) => {
    setExercises(prev => [...prev, {
      exerciseId: ex.id,
      exerciseName: ex.name,
      sets: 3,
      reps: "8-12",
      restSeconds: 90,
    }]);
  };

  const updateExercise = (i: number, updated: WorkoutExercise) => {
    setExercises(prev => prev.map((e, idx) => idx === i ? updated : e));
  };

  const removeExercise = (i: number) => setExercises(prev => prev.filter((_, idx) => idx !== i));

  const moveUp = (i: number) => {
    if (i === 0) return;
    setExercises(prev => { const arr = [...prev]; [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; return arr; });
  };

  const moveDown = (i: number) => {
    setExercises(prev => {
      if (i >= prev.length - 1) return prev;
      const arr = [...prev]; [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; return arr;
    });
  };

  const handleSave = () => {
    if (!title.trim()) { toast.error("Workout title is required"); return; }
    if (exercises.length === 0) { toast.error("Add at least one exercise"); return; }
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      sport: sport.trim() || undefined,
      durationMinutes: duration ? parseInt(duration) : undefined,
      difficulty,
      exercises,
      isPublic: isPublic ? "yes" : "no",
    });
  };

  return (
    <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
      <div>
        <Label className="text-gray-300">Workout Title *</Label>
        <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Lower Body Power Day" className="mt-1 bg-white/5 border-white/10 text-white" />
      </div>
      <div>
        <Label className="text-gray-300">Description</Label>
        <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-gray-300">Sport</Label>
          <Input value={sport} onChange={e => setSport(e.target.value)} placeholder="Football" className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
        </div>
        <div>
          <Label className="text-gray-300">Duration (min)</Label>
          <Input type="number" value={duration} onChange={e => setDuration(e.target.value)} placeholder="60" className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
        </div>
        <div>
          <Label className="text-gray-300">Difficulty</Label>
          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIFFICULTY_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Exercises */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <Label className="text-gray-300">Exercises ({exercises.length})</Label>
          <Button size="sm" variant="outline" onClick={() => setShowPicker(true)} className="text-xs border-white/10 text-gray-300 hover:text-white gap-1">
            <Plus className="w-3 h-3" /> Add Exercise
          </Button>
        </div>
        <div className="space-y-2">
          {exercises.map((ex, i) => (
            <WorkoutExerciseRow
              key={i}
              item={ex}
              index={i}
              total={exercises.length}
              onChange={updated => updateExercise(i, updated)}
              onRemove={() => removeExercise(i)}
              onMoveUp={() => moveUp(i)}
              onMoveDown={() => moveDown(i)}
            />
          ))}
          {exercises.length === 0 && (
            <div className="text-center py-6 text-gray-500 text-sm border border-dashed border-white/10 rounded-lg">
              No exercises yet. Click "Add Exercise" to start building.
            </div>
          )}
        </div>
      </div>

      {/* Visibility */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsPublic(!isPublic)}
          className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border transition-colors ${isPublic ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-white/5 border-white/10 text-gray-400"}`}
        >
          {isPublic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {isPublic ? "Public" : "Private"}
        </button>
      </div>

      <div className="flex gap-2 pt-2">
        <Button onClick={handleSave} className="flex-1 bg-[#AAFF00] text-black hover:bg-[#88CC00]">
          <Save className="w-4 h-4 mr-1" /> Save Workout
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
      </div>

      {/* Exercise Picker Dialog */}
      <Dialog open={showPicker} onOpenChange={setShowPicker}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Pick an Exercise</DialogTitle>
          </DialogHeader>
          <ExercisePicker onSelect={addExercise} onClose={() => setShowPicker(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Workout Card ─────────────────────────────────────────────────────────────

function WorkoutCard({ workout, onEdit, onDelete, canEdit, onLike, liked }: {
  workout: any; onEdit: () => void; onDelete: () => void; canEdit: boolean; onLike: () => void; liked: boolean;
}) {
  const exercises: WorkoutExercise[] = workout.exercisesJson ? JSON.parse(workout.exercisesJson) : [];

  return (
    <Card className="bg-[#0a0a0a] border-white/10 hover:border-white/20 transition-all group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-white text-sm leading-tight">{workout.title}</h3>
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

        {workout.description && <p className="text-xs text-gray-400 mb-3 line-clamp-2">{workout.description}</p>}

        <div className="flex flex-wrap gap-1 mb-3">
          <span className={`text-xs px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[workout.difficulty] || ""}`}>{workout.difficulty}</span>
          {workout.sport && <Badge variant="outline" className="text-xs">{workout.sport}</Badge>}
          {workout.durationMinutes && (
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" /> {workout.durationMinutes}min
            </span>
          )}
        </div>

        {/* Exercise list preview */}
        <div className="space-y-1 mb-3">
          {exercises.slice(0, 4).map((ex, i) => (
            <div key={i} className="flex items-center justify-between text-xs">
              <span className="text-gray-300 truncate">{i + 1}. {ex.exerciseName}</span>
              <span className="text-gray-500 shrink-0 ml-2">{ex.sets}×{ex.reps}</span>
            </div>
          ))}
          {exercises.length > 4 && (
            <p className="text-xs text-gray-500">+{exercises.length - 4} more exercises</p>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <button
            onClick={onLike}
            className={`flex items-center gap-1 text-xs transition-colors ${liked ? "text-red-400" : "text-gray-500 hover:text-red-400"}`}
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
            {workout.likeCount || 0}
          </button>
          <span className="text-xs text-gray-600">
            {exercises.length} exercise{exercises.length !== 1 ? "s" : ""}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function WorkoutBuilder() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const [myOnly, setMyOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<any>(null);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());

  const queryInput = useMemo(() => ({ page, limit: 12, search: search || undefined, myOnly }), [page, search, myOnly]);
  const { data, isLoading } = trpc.strength.listWorkouts.useQuery(queryInput);

  const createMutation = trpc.strength.createWorkout.useMutation({
    onSuccess: () => { toast.success("Workout created!"); setShowCreate(false); utils.strength.listWorkouts.invalidate(); },
    onError: e => toast.error(e.message),
  });

  const updateMutation = trpc.strength.updateWorkout.useMutation({
    onSuccess: () => { toast.success("Workout updated!"); setEditingWorkout(null); utils.strength.listWorkouts.invalidate(); },
    onError: e => toast.error(e.message),
  });

  const deleteMutation = trpc.strength.deleteWorkout.useMutation({
    onSuccess: () => { toast.success("Workout deleted"); utils.strength.listWorkouts.invalidate(); },
    onError: e => toast.error(e.message),
  });

  const likeMutation = trpc.strength.likeWorkout.useMutation({
    onSuccess: (_, vars) => {
      setLikedIds(prev => { const s = new Set(prev); s.has(vars.id) ? s.delete(vars.id) : s.add(vars.id); return s; });
      utils.strength.listWorkouts.invalidate();
    },
  });

  const totalPages = data ? Math.ceil(data.total / 12) : 1;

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
              <Dumbbell className="w-5 h-5 text-[#AAFF00]" />
              <h1 className="font-bold text-white">Workout Builder</h1>
            </div>
          </div>
          {isAuthenticated ? (
            <Button size="sm" onClick={() => setShowCreate(true)} className="bg-[#AAFF00] text-black hover:bg-[#88CC00] text-xs">
              <Plus className="w-3.5 h-3.5 mr-1" /> New Workout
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
              placeholder="Search workouts..."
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
              My Workouts
            </Button>
          )}
        </div>

        {/* Results */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-400">{isLoading ? "Loading..." : `${data?.total ?? 0} workouts`}</p>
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
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-56 rounded-lg bg-white/5 animate-pulse" />)}
          </div>
        ) : data?.workouts.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Dumbbell className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No workouts yet. Be the first to create one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.workouts.map((w: any) => (
              <WorkoutCard
                key={w.id}
                workout={w}
                onEdit={() => setEditingWorkout(w)}
                onDelete={() => { if (confirm(`Delete "${w.title}"?`)) deleteMutation.mutate({ id: w.id }); }}
                canEdit={isAuthenticated && w.userOpenId === user?.openId}
                onLike={() => isAuthenticated ? likeMutation.mutate({ id: w.id }) : toast.info("Sign in to like workouts")}
                liked={likedIds.has(w.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Create New Workout</DialogTitle>
          </DialogHeader>
          <WorkoutForm onSave={data => createMutation.mutate(data)} onCancel={() => setShowCreate(false)} />
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editingWorkout} onOpenChange={() => setEditingWorkout(null)}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Workout</DialogTitle>
          </DialogHeader>
          {editingWorkout && (
            <WorkoutForm
              initial={editingWorkout}
              onSave={data => updateMutation.mutate({ ...data, id: editingWorkout.id })}
              onCancel={() => setEditingWorkout(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
