import { BookOpen, Eye, Dumbbell, ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getPrinciplesFor, getPrinciplesByMovementKey, SOURCE_NOTES, type MovementKey, type Principle } from "@shared/principlesLibrary";

function PrincipleCard({ p }: { p: Principle }) {
  return (
    <div className="surface-card rounded-xl border border-white/10 p-4 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold text-foreground text-sm">{p.title}</h3>
        <Badge variant="outline" className="text-[10px]">
          {p.source.doc === "NSCA" ? "NSCA 4th ed." : p.source.doc === "EXRX" ? "ExRx.net" : p.source.doc === "NSCA3" ? "NSCA 3rd ed. slides" : p.source.doc === "COACH" ? "Elite coach (secondary)" : p.source.doc === "RESEARCH" ? "Research paper" : "Workout Beast Guide"}
        </Badge>
        {p.basis === "application" && (
          <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-400">applied mapping</Badge>
        )}
      </div>
      <p className="text-sm text-muted-foreground">{p.idea}</p>
      <div className="grid gap-2 text-xs">
        <p className="flex gap-2"><Eye className="w-3.5 h-3.5 mt-0.5 shrink-0 text-sky-400" /><span><b>Look for:</b> {p.lookFor}</span></p>
        <p className="flex gap-2"><Dumbbell className="w-3.5 h-3.5 mt-0.5 shrink-0 text-orange-400" /><span><b>Apply:</b> {p.apply}</span></p>
        {p.prescription && (
          <p className="flex gap-2"><ClipboardList className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-400" /><span><b>Template:</b> {p.prescription}</span></p>
        )}
      </div>
      <p className="text-[10px] text-muted-foreground/70">Source: {p.source.ref}</p>
    </div>
  );
}

/** Principles matched to a movement. Pass either (sport, movementType) or a movement key. */
export default function PrinciplesPanel(props: { sport?: string; movementType?: string; movementKey?: MovementKey; title?: string }) {
  const list = props.movementKey
    ? getPrinciplesByMovementKey(props.movementKey)
    : getPrinciplesFor(props.sport ?? "", props.movementType ?? "");
  if (!list.length) return null;
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <BookOpen className="w-4 h-4 text-orange-400" />
        <h2 className="font-display text-xl text-foreground">{props.title ?? "PRINCIPLES THAT MATCH THIS MOVEMENT"}</h2>
        <span className="text-xs text-muted-foreground">{list.length}</span>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {list.map((p) => <PrincipleCard key={p.id} p={p} />)}
      </div>
      <p className="text-[11px] text-muted-foreground">
        These are general training principles, not measurements of this athlete. {SOURCE_NOTES.BMG}
      </p>
    </section>
  );
}
