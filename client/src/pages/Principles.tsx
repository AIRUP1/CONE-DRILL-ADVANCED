import { useState } from "react";
import { COMBINE_DRILLS, SPRINT_MOVEMENTS } from "@shared/referenceLibrary";
import { SOURCE_NOTES, type MovementKey } from "@shared/principlesLibrary";
import PrinciplesPanel from "@/components/PrinciplesPanel";
import { Button } from "@/components/ui/button";

const OPTIONS: { key: MovementKey; label: string }[] = [
  ...COMBINE_DRILLS.map((d) => ({ key: d.id as MovementKey, label: d.label })),
  { key: "sprint_start", label: SPRINT_MOVEMENTS[1] },
  { key: "sprint_accel", label: SPRINT_MOVEMENTS[3] },
  { key: "sprint_max_velocity", label: SPRINT_MOVEMENTS[0] },
  { key: "sprint_race", label: SPRINT_MOVEMENTS[2] },
  { key: "catching", label: "Catching" },
];

export default function Principles() {
  const [key, setKey] = useState<MovementKey>("forty");
  return (
    <div className="min-h-screen pt-24 pb-16 bg-animated-mesh">
      <div className="container max-w-5xl space-y-6">
        <div>
          <h1 className="font-display text-4xl md:text-5xl text-foreground">
            MOVEMENT <span className="gradient-text-orange">PRINCIPLES</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm max-w-2xl">
            Pick a movement to see which training principles explain it, what to look for on film, and how to apply
            them. The same matched principles are given to the AI analysis for that movement.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {OPTIONS.map((o) => (
            <Button key={o.key} size="sm" variant={o.key === key ? "default" : "outline"} onClick={() => setKey(o.key)}>
              {o.label}
            </Button>
          ))}
        </div>
        <PrinciplesPanel movementKey={key} title="MATCHED PRINCIPLES" />
        <div className="text-[11px] text-muted-foreground space-y-1">
          <p><b>NSCA:</b> {SOURCE_NOTES.NSCA}</p>
          <p><b>NSCA 3rd ed. slides:</b> {SOURCE_NOTES.NSCA3}</p>
          <p><b>ExRx.net:</b> {SOURCE_NOTES.EXRX}</p>
          <p><b>Research papers:</b> {SOURCE_NOTES.RESEARCH}</p>
          <p><b>Elite coaches:</b> {SOURCE_NOTES.COACH}</p>
          <p><b>Workout Beast Guide:</b> {SOURCE_NOTES.BMG}</p>
        </div>
      </div>
    </div>
  );
}
