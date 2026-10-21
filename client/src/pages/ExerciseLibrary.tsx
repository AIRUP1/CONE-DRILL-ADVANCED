// ============================================================
// Exercise Library — ExRx.net-style classification system
// Features:
//   • Full ExRx classification: Utility, Mechanics, Force, Lateral Pattern
//   • Muscle role display: Target, Synergists, Dynamic Stabilizers, Stabilizers, Antagonist Stabilizers
//   • Joint articulations panel
//   • Sport & cone drill linkages
//   • Create / Edit exercise form
// ============================================================

import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Search, Plus, Dumbbell, Zap, Activity, ChevronRight, ChevronDown,
  Target, Users, Shield, X, Edit2, Trash2, ExternalLink, ArrowLeft,
  Filter, RotateCcw
} from "lucide-react";
import { Link } from "wouter";

// ─── Constants ────────────────────────────────────────────────────────────────

const UTILITY_OPTIONS = [
  { value: "basic", label: "Basic", desc: "Principal compound movement" },
  { value: "auxiliary", label: "Auxiliary", desc: "Supplemental / isolation" },
  { value: "basic_or_auxiliary", label: "Basic or Auxiliary", desc: "Depends on context" },
  { value: "power", label: "Power", desc: "Explosive / Olympic" },
  { value: "cardio", label: "Cardio", desc: "Cardiovascular conditioning" },
  { value: "stretch", label: "Stretch", desc: "Static flexibility" },
  { value: "dynamic_stretch", label: "Dynamic Stretch", desc: "Active mobility" },
];

const MECHANICS_OPTIONS = [
  { value: "compound", label: "Compound", desc: "2+ joint movements" },
  { value: "isolated", label: "Isolated", desc: "Single joint movement" },
];

const FORCE_OPTIONS = [
  { value: "push", label: "Push", desc: "Movement away from center" },
  { value: "pull", label: "Pull", desc: "Movement toward center" },
  { value: "static", label: "Static", desc: "Isometric / no movement" },
];

const LATERAL_OPTIONS = [
  { value: "bilateral", label: "Bilateral", desc: "Both sides simultaneously" },
  { value: "unilateral", label: "Unilateral", desc: "One side at a time" },
  { value: "isolateral", label: "Isolateral", desc: "Both sides independently" },
  { value: "contralateral", label: "Contralateral", desc: "Opposite sides" },
  { value: "asymmetrical", label: "Asymmetrical", desc: "Different loads each side" },
  { value: "reciprocal", label: "Reciprocal", desc: "Alternating sides" },
];

const OVERALL_CATEGORY_OPTIONS = [
  { value: "weight_training", label: "Weight Training" },
  { value: "plyometrics", label: "Plyometrics" },
  { value: "cardio", label: "Cardio" },
  { value: "stretch", label: "Stretch" },
  { value: "kettlebell", label: "Kettlebell" },
];

const CATEGORY_OPTIONS = [
  { value: "strength", label: "Strength" },
  { value: "power", label: "Power" },
  { value: "speed", label: "Speed" },
  { value: "agility", label: "Agility" },
  { value: "mobility", label: "Mobility" },
  { value: "conditioning", label: "Conditioning" },
  { value: "hypertrophy", label: "Hypertrophy" },
];

const APPARATUS_OPTIONS = [
  { value: "barbell", label: "Barbell" },
  { value: "dumbbell", label: "Dumbbell" },
  { value: "cable", label: "Cable" },
  { value: "machine", label: "Machine" },
  { value: "bodyweight", label: "Bodyweight" },
  { value: "kettlebell", label: "Kettlebell" },
  { value: "band", label: "Band" },
  { value: "sled", label: "Sled" },
  { value: "trap_bar", label: "Trap Bar" },
  { value: "ez_bar", label: "EZ Bar" },
  { value: "smith_machine", label: "Smith Machine" },
  { value: "suspension", label: "Suspension" },
  { value: "medicine_ball", label: "Medicine Ball" },
  { value: "other", label: "Other" },
];

const DIFFICULTY_OPTIONS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "elite", label: "Elite" },
];

const SPORTS = ["Football", "Basketball", "Soccer", "Track", "Baseball", "Hockey", "Volleyball", "Tennis", "Swimming"];

// ─── Colour helpers ───────────────────────────────────────────────────────────

const UTILITY_COLORS: Record<string, string> = {
  basic: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  auxiliary: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  basic_or_auxiliary: "bg-teal-500/20 text-teal-400 border-teal-500/30",
  power: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  cardio: "bg-red-500/20 text-red-400 border-red-500/30",
  stretch: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  dynamic_stretch: "bg-violet-500/20 text-violet-400 border-violet-500/30",
};

const FORCE_COLORS: Record<string, string> = {
  push: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  pull: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  static: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: "bg-green-500/20 text-green-400",
  intermediate: "bg-yellow-500/20 text-yellow-400",
  advanced: "bg-orange-500/20 text-orange-400",
  elite: "bg-red-500/20 text-red-400",
};

// ─── ExRx Classification Badge ────────────────────────────────────────────────

function ClassBadge({ label, colorClass }: { label: string; colorClass: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colorClass}`}>
      {label}
    </span>
  );
}

// ─── Muscle Role Row ──────────────────────────────────────────────────────────

function MuscleRow({ label, muscles, color }: { label: string; muscles: string; color: string }) {
  if (!muscles) return null;
  const list = muscles.split(",").map(m => m.trim()).filter(Boolean);
  if (list.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 items-start">
      <span className={`text-xs font-semibold ${color} min-w-[120px] pt-0.5`}>{label}:</span>
      <div className="flex flex-wrap gap-1">
        {list.map((m, i) => (
          <span key={i} className="text-xs bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-gray-300">{m}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Exercise Detail Modal ────────────────────────────────────────────────────

function ExerciseDetailModal({ exercise, onClose }: { exercise: any; onClose: () => void }) {
  const articulations = exercise.jointArticulations
    ? exercise.jointArticulations.split(",").map((a: string) => a.trim()).filter(Boolean)
    : [];

  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      {/* Classification Row */}
      <div className="flex flex-wrap gap-2">
        <ClassBadge label={exercise.overallCategory?.replace("_", " ").toUpperCase()} colorClass="bg-white/10 text-white border-white/20" />
        <ClassBadge label={exercise.utility?.replace(/_/g, " ").toUpperCase()} colorClass={UTILITY_COLORS[exercise.utility] || "bg-white/10 text-white border-white/20"} />
        <ClassBadge label={exercise.mechanics?.toUpperCase()} colorClass="bg-indigo-500/20 text-indigo-400 border-indigo-500/30" />
        <ClassBadge label={exercise.force?.toUpperCase()} colorClass={FORCE_COLORS[exercise.force] || "bg-white/10 text-white border-white/20"} />
        <ClassBadge label={exercise.lateralPattern?.replace(/_/g, " ").toUpperCase()} colorClass="bg-pink-500/20 text-pink-400 border-pink-500/30" />
        <ClassBadge label={exercise.difficulty?.toUpperCase()} colorClass={DIFFICULTY_COLORS[exercise.difficulty] || "bg-white/10 text-white border-white/20"} />
      </div>

      {/* Apparatus & Equipment */}
      <div className="flex gap-4 text-sm">
        <div><span className="text-gray-400">Apparatus:</span> <span className="text-white capitalize">{exercise.apparatus?.replace(/_/g, " ")}</span></div>
        {exercise.equipment && <div><span className="text-gray-400">Equipment:</span> <span className="text-white">{exercise.equipment}</span></div>}
      </div>

      {/* Muscle Roles */}
      <div className="bg-white/5 rounded-lg p-3 space-y-2">
        <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">Muscle Classification</h4>
        <MuscleRow label="Target" muscles={exercise.targetMuscles || ""} color="text-emerald-400" />
        <MuscleRow label="Synergists" muscles={exercise.synergists || ""} color="text-blue-400" />
        <MuscleRow label="Dyn. Stabilizers" muscles={exercise.dynamicStabilizers || ""} color="text-yellow-400" />
        <MuscleRow label="Stabilizers" muscles={exercise.stabilizers || ""} color="text-orange-400" />
        <MuscleRow label="Antagonist Stab." muscles={exercise.antagonistStabilizers || ""} color="text-red-400" />
      </div>

      {/* Joint Articulations */}
      {articulations.length > 0 && (
        <div className="bg-white/5 rounded-lg p-3">
          <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">Joint Articulations</h4>
          <div className="flex flex-wrap gap-2">
            {articulations.map((a: string, i: number) => {
              const [joint, action] = a.split(":");
              return (
                <div key={i} className="flex items-center gap-1 bg-white/5 rounded px-2 py-1 text-xs">
                  <span className="text-cyan-400 font-medium capitalize">{joint?.replace(/_/g, " ")}</span>
                  <ChevronRight className="w-3 h-3 text-gray-500" />
                  <span className="text-gray-300 capitalize">{action?.replace(/_/g, " ")}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Instructions */}
      {exercise.preparationInstructions && (
        <div>
          <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-1">Preparation</h4>
          <p className="text-sm text-gray-300 leading-relaxed">{exercise.preparationInstructions}</p>
        </div>
      )}
      {exercise.executionInstructions && (
        <div>
          <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-1">Execution</h4>
          <p className="text-sm text-gray-300 leading-relaxed">{exercise.executionInstructions}</p>
        </div>
      )}
      {exercise.comments && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
          <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-wider mb-1">Coaching Notes</h4>
          <p className="text-sm text-yellow-200/80 leading-relaxed">{exercise.comments}</p>
        </div>
      )}

      {/* Sport & Cone Drill Links */}
      {exercise.sports && (
        <div>
          <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-1">Sport Specificity</h4>
          <div className="flex flex-wrap gap-1">
            {exercise.sports.split(",").map((s: string, i: number) => (
              <Badge key={i} variant="outline" className="text-xs">{s.trim()}</Badge>
            ))}
          </div>
        </div>
      )}
      {exercise.coneDrillLinks && (
        <div>
          <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-1">Cone Drill Linkages</h4>
          <div className="flex flex-wrap gap-1">
            {exercise.coneDrillLinks.split(",").map((d: string, i: number) => (
              <Badge key={i} className="text-xs bg-[#AAFF00]/20 text-[#AAFF00] border-[#AAFF00]/30">{d.trim()}</Badge>
            ))}
          </div>
        </div>
      )}

      {exercise.videoUrl && (
        <a href={exercise.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300">
          <ExternalLink className="w-4 h-4" /> Watch Demo Video
        </a>
      )}
    </div>
  );
}

// ─── Exercise Form ────────────────────────────────────────────────────────────

const BLANK_FORM = {
  name: "", overallCategory: "weight_training" as const, utility: "auxiliary" as const,
  mechanics: "compound" as const, force: "push" as const, lateralPattern: "bilateral" as const,
  targetMuscles: "", synergists: "", dynamicStabilizers: "", stabilizers: "", antagonistStabilizers: "",
  jointArticulations: "", category: "strength" as const, apparatus: "bodyweight" as const,
  equipment: "", preparationInstructions: "", executionInstructions: "", comments: "",
  videoUrl: "", difficulty: "intermediate" as const, coneDrillLinks: "", sports: "", isPublic: "yes" as const,
};

function ExerciseForm({ initial, onSave, onCancel }: { initial?: any; onSave: (data: any) => void; onCancel: () => void }) {
  const [form, setForm] = useState(initial ? { ...BLANK_FORM, ...initial } : BLANK_FORM);
  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      {/* Name */}
      <div>
        <Label className="text-gray-300">Exercise Name *</Label>
        <Input value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Barbell Back Squat" className="mt-1 bg-white/5 border-white/10 text-white" />
      </div>

      {/* ExRx Classification */}
      <div className="bg-white/5 rounded-lg p-3 space-y-3">
        <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider">ExRx Classification</h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-gray-400 text-xs">Overall Category</Label>
            <Select value={form.overallCategory} onValueChange={v => set("overallCategory", v)}>
              <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {OVERALL_CATEGORY_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-400 text-xs">Utility</Label>
            <Select value={form.utility} onValueChange={v => set("utility", v)}>
              <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {UTILITY_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-400 text-xs">Mechanics</Label>
            <Select value={form.mechanics} onValueChange={v => set("mechanics", v)}>
              <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MECHANICS_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-400 text-xs">Force</Label>
            <Select value={form.force} onValueChange={v => set("force", v)}>
              <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FORCE_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-400 text-xs">Lateral Pattern</Label>
            <Select value={form.lateralPattern} onValueChange={v => set("lateralPattern", v)}>
              <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LATERAL_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-400 text-xs">Functional Category</Label>
            <Select value={form.category} onValueChange={v => set("category", v)}>
              <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Muscle Roles */}
      <div className="bg-white/5 rounded-lg p-3 space-y-3">
        <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider">Muscle Roles (comma-separated)</h4>
        {[
          { key: "targetMuscles", label: "Target Muscles", color: "text-emerald-400" },
          { key: "synergists", label: "Synergists", color: "text-blue-400" },
          { key: "dynamicStabilizers", label: "Dynamic Stabilizers", color: "text-yellow-400" },
          { key: "stabilizers", label: "Stabilizers", color: "text-orange-400" },
          { key: "antagonistStabilizers", label: "Antagonist Stabilizers", color: "text-red-400" },
        ].map(({ key, label, color }) => (
          <div key={key}>
            <Label className={`text-xs ${color}`}>{label}</Label>
            <Input value={(form as any)[key]} onChange={e => set(key, e.target.value)} placeholder="e.g. Quadriceps, Gluteus Maximus" className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
          </div>
        ))}
      </div>

      {/* Joint Articulations */}
      <div>
        <Label className="text-gray-300">Joint Articulations</Label>
        <Input value={form.jointArticulations} onChange={e => set("jointArticulations", e.target.value)} placeholder="e.g. hip:extension,knee:extension,ankle:plantarflexion" className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
        <p className="text-xs text-gray-500 mt-1">Format: joint:action pairs, comma-separated</p>
      </div>

      {/* Apparatus & Equipment */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-gray-300">Apparatus</Label>
          <Select value={form.apparatus} onValueChange={v => set("apparatus", v)}>
            <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {APPARATUS_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-gray-300">Difficulty</Label>
          <Select value={form.difficulty} onValueChange={v => set("difficulty", v)}>
            <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIFFICULTY_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label className="text-gray-300">Equipment Needed</Label>
        <Input value={form.equipment} onChange={e => set("equipment", e.target.value)} placeholder="e.g. Barbell, Squat Rack" className="mt-1 bg-white/5 border-white/10 text-white" />
      </div>

      {/* Instructions */}
      <div>
        <Label className="text-gray-300">Preparation Instructions</Label>
        <Textarea value={form.preparationInstructions} onChange={e => set("preparationInstructions", e.target.value)} rows={2} className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
      </div>
      <div>
        <Label className="text-gray-300">Execution Instructions</Label>
        <Textarea value={form.executionInstructions} onChange={e => set("executionInstructions", e.target.value)} rows={3} className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
      </div>
      <div>
        <Label className="text-gray-300">Coaching Comments</Label>
        <Textarea value={form.comments} onChange={e => set("comments", e.target.value)} rows={2} className="mt-1 bg-white/5 border-white/10 text-white text-sm" />
      </div>

      {/* Video & Links */}
      <div>
        <Label className="text-gray-300">Demo Video URL</Label>
        <Input value={form.videoUrl} onChange={e => set("videoUrl", e.target.value)} placeholder="https://youtube.com/..." className="mt-1 bg-white/5 border-white/10 text-white" />
      </div>
      <div>
        <Label className="text-gray-300">Sports (comma-separated)</Label>
        <Input value={form.sports} onChange={e => set("sports", e.target.value)} placeholder="Football, Basketball, Soccer" className="mt-1 bg-white/5 border-white/10 text-white" />
      </div>
      <div>
        <Label className="text-gray-300">Cone Drill Linkages (comma-separated)</Label>
        <Input value={form.coneDrillLinks} onChange={e => set("coneDrillLinks", e.target.value)} placeholder="5-10-5 Shuttle, L-Drill" className="mt-1 bg-white/5 border-white/10 text-white" />
      </div>

      <div className="flex gap-2 pt-2">
        <Button onClick={() => onSave(form)} className="flex-1 bg-[#AAFF00] text-black hover:bg-[#88CC00]">Save Exercise</Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
      </div>
    </div>
  );
}

// ─── Exercise Card ────────────────────────────────────────────────────────────

function ExerciseCard({ exercise, onView, onEdit, onDelete, canEdit }: {
  exercise: any; onView: () => void; onEdit: () => void; onDelete: () => void; canEdit: boolean;
}) {
  const targetList = exercise.targetMuscles ? exercise.targetMuscles.split(",").map((m: string) => m.trim()).filter(Boolean) : [];
  const synList = exercise.synergists ? exercise.synergists.split(",").map((m: string) => m.trim()).filter(Boolean) : [];

  return (
    <Card className="bg-[#0a0a0a] border-white/10 hover:border-[#AAFF00]/30 transition-all cursor-pointer group" onClick={onView}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-bold text-white text-sm leading-tight group-hover:text-[#AAFF00] transition-colors">{exercise.name}</h3>
          {canEdit && (
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
              <button onClick={onEdit} className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={onDelete} className="p-1 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Classification badges */}
        <div className="flex flex-wrap gap-1 mb-3">
          <ClassBadge label={exercise.utility?.replace(/_/g, " ")} colorClass={UTILITY_COLORS[exercise.utility] || "bg-white/10 text-white border-white/20"} />
          <ClassBadge label={exercise.mechanics} colorClass="bg-indigo-500/20 text-indigo-400 border-indigo-500/30" />
          <ClassBadge label={exercise.force} colorClass={FORCE_COLORS[exercise.force] || "bg-white/10 text-white border-white/20"} />
          <ClassBadge label={exercise.lateralPattern?.replace(/_/g, " ")} colorClass="bg-pink-500/20 text-pink-400 border-pink-500/30" />
        </div>

        {/* Target muscles */}
        {targetList.length > 0 && (
          <div className="mb-2">
            <div className="flex items-center gap-1 mb-1">
              <Target className="w-3 h-3 text-emerald-400" />
              <span className="text-xs text-emerald-400 font-medium">Target</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {targetList.slice(0, 3).map((m: string, i: number) => (
                <span key={i} className="text-xs bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5 text-emerald-300">{m}</span>
              ))}
              {targetList.length > 3 && <span className="text-xs text-gray-500">+{targetList.length - 3}</span>}
            </div>
          </div>
        )}

        {/* Synergists preview */}
        {synList.length > 0 && (
          <div className="mb-2">
            <div className="flex items-center gap-1 mb-1">
              <Users className="w-3 h-3 text-blue-400" />
              <span className="text-xs text-blue-400 font-medium">Synergists</span>
            </div>
            <p className="text-xs text-gray-400 truncate">{synList.slice(0, 3).join(", ")}{synList.length > 3 ? ` +${synList.length - 3}` : ""}</p>
          </div>
        )}

        {/* Bottom row */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 capitalize">{exercise.apparatus?.replace(/_/g, " ")}</span>
            {exercise.coneDrillLinks && (
              <span className="text-xs text-[#AAFF00]/60">⚡ Drill linked</span>
            )}
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[exercise.difficulty] || ""}`}>
            {exercise.difficulty}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExerciseLibrary() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  // Filters
  const [search, setSearch] = useState("");
  const [filterUtility, setFilterUtility] = useState("all");
  const [filterMechanics, setFilterMechanics] = useState("all");
  const [filterForce, setFilterForce] = useState("all");
  const [filterLateral, setFilterLateral] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterApparatus, setFilterApparatus] = useState("all");
  const [filterDifficulty, setFilterDifficulty] = useState("all");
  const [filterSport, setFilterSport] = useState("all");
  const [myOnly, setMyOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Modal state
  const [selectedExercise, setSelectedExercise] = useState<any>(null);
  const [editingExercise, setEditingExercise] = useState<any>(null);
  const [showCreate, setShowCreate] = useState(false);

  const queryInput = useMemo(() => ({
    page,
    limit: 24,
    search: search || undefined,
    utility: filterUtility !== "all" ? filterUtility : undefined,
    mechanics: filterMechanics !== "all" ? filterMechanics : undefined,
    force: filterForce !== "all" ? filterForce : undefined,
    lateralPattern: filterLateral !== "all" ? filterLateral : undefined,
    category: filterCategory !== "all" ? filterCategory : undefined,
    apparatus: filterApparatus !== "all" ? filterApparatus : undefined,
    difficulty: filterDifficulty !== "all" ? filterDifficulty : undefined,
    sport: filterSport !== "all" ? filterSport : undefined,
    myOnly,
  }), [page, search, filterUtility, filterMechanics, filterForce, filterLateral, filterCategory, filterApparatus, filterDifficulty, filterSport, myOnly]);

  const { data, isLoading } = trpc.strength.listExercises.useQuery(queryInput);

  const createMutation = trpc.strength.createExercise.useMutation({
    onSuccess: () => { toast.success("Exercise created!"); setShowCreate(false); utils.strength.listExercises.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.strength.updateExercise.useMutation({
    onSuccess: () => { toast.success("Exercise updated!"); setEditingExercise(null); utils.strength.listExercises.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.strength.deleteExercise.useMutation({
    onSuccess: () => { toast.success("Exercise deleted"); utils.strength.listExercises.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const resetFilters = () => {
    setSearch(""); setFilterUtility("all"); setFilterMechanics("all"); setFilterForce("all");
    setFilterLateral("all"); setFilterCategory("all"); setFilterApparatus("all");
    setFilterDifficulty("all"); setFilterSport("all"); setMyOnly(false); setPage(1);
  };

  const totalPages = data ? Math.ceil(data.total / 24) : 1;
  const hasActiveFilters = [filterUtility, filterMechanics, filterForce, filterLateral, filterCategory, filterApparatus, filterDifficulty, filterSport].some(f => f !== "all") || myOnly || search;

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
              <h1 className="font-bold text-white">Exercise Library</h1>
              <span className="text-xs text-gray-500">ExRx Classification System</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <Button size="sm" onClick={() => setShowCreate(true)} className="bg-[#AAFF00] text-black hover:bg-[#88CC00] text-xs">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Exercise
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search & Filter Bar */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search exercises, muscles..."
              className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={`border-white/10 gap-1.5 ${showFilters ? "bg-[#AAFF00]/10 border-[#AAFF00]/30 text-[#AAFF00]" : "text-gray-300"}`}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters
            {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-[#AAFF00]" />}
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="text-gray-400 hover:text-white gap-1">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </Button>
          )}
          {isAuthenticated && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setMyOnly(!myOnly); setPage(1); }}
              className={`border-white/10 text-xs ${myOnly ? "bg-blue-500/10 border-blue-500/30 text-blue-400" : "text-gray-400"}`}
            >
              My Exercises
            </Button>
          )}
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-white/5 border border-white/10 rounded-lg p-4 mb-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Utility", value: filterUtility, onChange: (v: string) => { setFilterUtility(v); setPage(1); }, options: UTILITY_OPTIONS },
              { label: "Mechanics", value: filterMechanics, onChange: (v: string) => { setFilterMechanics(v); setPage(1); }, options: MECHANICS_OPTIONS },
              { label: "Force", value: filterForce, onChange: (v: string) => { setFilterForce(v); setPage(1); }, options: FORCE_OPTIONS },
              { label: "Lateral Pattern", value: filterLateral, onChange: (v: string) => { setFilterLateral(v); setPage(1); }, options: LATERAL_OPTIONS },
              { label: "Category", value: filterCategory, onChange: (v: string) => { setFilterCategory(v); setPage(1); }, options: CATEGORY_OPTIONS },
              { label: "Apparatus", value: filterApparatus, onChange: (v: string) => { setFilterApparatus(v); setPage(1); }, options: APPARATUS_OPTIONS },
              { label: "Difficulty", value: filterDifficulty, onChange: (v: string) => { setFilterDifficulty(v); setPage(1); }, options: DIFFICULTY_OPTIONS },
              { label: "Sport", value: filterSport, onChange: (v: string) => { setFilterSport(v); setPage(1); }, options: SPORTS.map(s => ({ value: s, label: s })) },
            ].map(({ label, value, onChange, options }) => (
              <div key={label}>
                <Label className="text-xs text-gray-400 mb-1">{label}</Label>
                <Select value={value} onValueChange={onChange}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white text-xs h-8">
                    <SelectValue placeholder={`All ${label}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All {label}</SelectItem>
                    {options.map((o: any) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        )}

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-400">
            {isLoading ? "Loading..." : `${data?.total ?? 0} exercises`}
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-2 text-sm">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-2 py-1 rounded border border-white/10 disabled:opacity-30 hover:bg-white/5">←</button>
              <span className="text-gray-400">{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-2 py-1 rounded border border-white/10 disabled:opacity-30 hover:bg-white/5">→</button>
            </div>
          )}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-48 rounded-lg bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : data?.exercises.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Dumbbell className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No exercises found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data?.exercises.map((ex: any) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                onView={() => setSelectedExercise(ex)}
                onEdit={() => setEditingExercise(ex)}
                onDelete={() => {
                  if (confirm(`Delete "${ex.name}"?`)) deleteMutation.mutate({ id: ex.id });
                }}
                canEdit={isAuthenticated && (ex.userOpenId === user?.openId || user?.role === "admin") && ex.isSeeded !== "yes"}
              />
            ))}
          </div>
        )}
      </div>

      {/* View Modal */}
      <Dialog open={!!selectedExercise} onOpenChange={() => setSelectedExercise(null)}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl text-white">{selectedExercise?.name}</DialogTitle>
          </DialogHeader>
          {selectedExercise && <ExerciseDetailModal exercise={selectedExercise} onClose={() => setSelectedExercise(null)} />}
        </DialogContent>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Add New Exercise</DialogTitle>
          </DialogHeader>
          <ExerciseForm
            onSave={(data) => createMutation.mutate(data)}
            onCancel={() => setShowCreate(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editingExercise} onOpenChange={() => setEditingExercise(null)}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Exercise</DialogTitle>
          </DialogHeader>
          {editingExercise && (
            <ExerciseForm
              initial={editingExercise}
              onSave={(data) => updateMutation.mutate({ ...data, id: editingExercise.id })}
              onCancel={() => setEditingExercise(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
