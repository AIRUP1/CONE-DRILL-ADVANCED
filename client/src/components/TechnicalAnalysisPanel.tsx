import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Eye,
  FlaskConical,
  Gauge,
  ShieldAlert,
  Target,
  Wrench,
} from "lucide-react";

export interface TechnicalAnalysis {
  exerciseIdentification: {
    name: string;
    aliases: string[];
    classification: string;
    mechanics: string;
    forceType: string;
    planesOfMotion: string;
    kineticChain: string;
    movementPattern: string;
    setup: string;
    evidence: string;
  };
  measurementLimits: {
    cameraAngle: string;
    occlusion: string;
    frameRate: string;
    calibration: string;
    confidence: string;
    summary: string;
  };
  phaseKinematics: Array<{
    phase: string;
    timestamp: string;
    duration: string;
    tempo: string;
    jointKinematics: string;
    rangeOfMotion: string;
    comPath: string;
    evidence: string;
  }>;
  kinetics: {
    torque: string;
    impulse: string;
    workPower: string;
    forceVelocity: string;
    elasticContribution: string;
    evidence: string;
  };
  codAnalysis: {
    applicable: boolean;
    approachVelocity: string;
    penultimateContact: string;
    finalPlant: string;
    brakingImpulse: string;
    reaccelerationImpulse: string;
    codDeficit: string;
    movementEconomy: string;
    evidence: string;
  };
  muscleRoles: Array<{
    muscle: string;
    role: string;
    phaseActive: string;
    contraction: string;
    relativeDemand: string;
    lengthTension: string;
    evidence: string;
  }>;
  faultAnalysis: Array<{
    priority: string;
    fault: string;
    timestamp: string;
    jointOrRegion: string;
    mechanicalConsequence: string;
    probableCause: string;
    tissueLoadExposure: string;
    evidence: string;
  }>;
  prescription: {
    immediateCues: string[];
    setupCorrections: string[];
    correctiveExercises: Array<{
      exercise: string;
      setsRepsTempo: string;
      rationale: string;
      exrxUrl: string;
    }>;
    progression: string[];
    retestProtocol: string;
    projectedImprovement: {
      model: string;
      calculation: string;
      assumptions: string;
      expectedOutcome: string;
      confidence: string;
    };
    safetyNote: string;
  };
}

function EvidenceBadge({ evidence }: { evidence: string }) {
  const normalized = evidence.toLowerCase();
  const tone = normalized.includes("observed")
    ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
    : normalized.includes("derived")
      ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
      : "border-violet-400/30 bg-violet-400/10 text-violet-300";

  return <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${tone}`}>{evidence}</span>;
}

function Section({
  icon: Icon,
  title,
  defaultOpen = false,
  children,
}: {
  icon: typeof Activity;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.03]"
        aria-expanded={open}
      >
        <span className="flex items-center gap-3 font-display text-xl tracking-wide text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10">
            <Icon className="h-3.5 w-3.5 text-cyan-300" />
          </span>
          {title}
        </span>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>
      {open && <div className="border-t border-white/5 px-5 py-5">{children}</div>}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-black/10 p-3">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="text-xs leading-relaxed text-foreground/80">{value}</p>
    </div>
  );
}

function priorityTone(priority: string) {
  const normalized = priority.toLowerCase();
  if (normalized.includes("critical")) return "border-red-400/30 bg-red-400/10 text-red-300";
  if (normalized.includes("moderate")) return "border-amber-400/30 bg-amber-400/10 text-amber-300";
  return "border-sky-400/30 bg-sky-400/10 text-sky-300";
}

export default function TechnicalAnalysisPanel({ analysis }: { analysis: TechnicalAnalysis }) {
  const {
    exerciseIdentification: exercise,
    measurementLimits: limits,
    phaseKinematics,
    kinetics,
    codAnalysis,
    muscleRoles,
    faultAnalysis,
    prescription,
  } = analysis;

  const sortedFaults = [...faultAnalysis].sort((a, b) => {
    const rank = (value: string) => value.toLowerCase().includes("critical") ? 0 : value.toLowerCase().includes("moderate") ? 1 : 2;
    return rank(a.priority) - rank(b.priority);
  });

  return (
    <div className="surface-card rounded-2xl border border-cyan-400/15 p-6 md:p-8">
      <div className="mb-6 flex flex-col gap-4 border-b border-white/5 pb-6 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10">
            <FlaskConical className="h-4 w-4 text-cyan-300" />
          </div>
          <div>
            <h2 className="font-display text-2xl tracking-wide text-foreground">TECHNICAL BIOMECHANICS REPORT</h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              Seven-phase, evidence-labelled report. Direct pose measurements, derived estimates, and biomechanics inferences are intentionally distinguished.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          <EvidenceBadge evidence="Observed" />
          <EvidenceBadge evidence="Derived" />
          <EvidenceBadge evidence="Inferred" />
        </div>
      </div>

      <div className="mb-5 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
        <div className="flex gap-3">
          <Eye className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-200">Measurement limits & confidence</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/80">{limits.summary}</p>
            <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <Detail label="Camera" value={limits.cameraAngle} />
              <Detail label="Occlusion" value={limits.occlusion} />
              <Detail label="Frame rate" value={limits.frameRate} />
              <Detail label="Confidence" value={limits.confidence} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground"><span className="font-medium text-foreground/70">Calibration:</span> {limits.calibration}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Section icon={ClipboardCheck} title="1. Exercise identification" defaultOpen>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Exercise" value={exercise.name} />
            <Detail label="Classification" value={`${exercise.classification} · ${exercise.mechanics}`} />
            <Detail label="Force type" value={exercise.forceType} />
            <Detail label="Planes of motion" value={exercise.planesOfMotion} />
            <Detail label="Kinetic chain" value={exercise.kineticChain} />
            <Detail label="Movement pattern" value={exercise.movementPattern} />
            <div className="sm:col-span-2 lg:col-span-3"><Detail label="Setup / load" value={exercise.setup} /></div>
          </div>
          {exercise.aliases.length > 0 && <p className="mt-3 text-xs text-muted-foreground"><span className="font-medium text-foreground/70">Aliases:</span> {exercise.aliases.join(" · ")}</p>}
          <div className="mt-3"><EvidenceBadge evidence={exercise.evidence} /></div>
        </Section>

        <Section icon={Activity} title="2. Phase segmentation & kinematics" defaultOpen>
          <div className="space-y-3">
            {phaseKinematics.map((phase) => (
              <article key={`${phase.phase}-${phase.timestamp}`} className="rounded-xl border border-white/5 bg-black/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg tracking-wide text-foreground">{phase.phase}</h3>
                  <div className="flex items-center gap-2"><span className="font-mono text-xs text-cyan-300">{phase.timestamp}</span><EvidenceBadge evidence={phase.evidence} /></div>
                </div>
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  <Detail label="Duration / tempo" value={`${phase.duration} · ${phase.tempo}`} />
                  <Detail label="Range of motion" value={phase.rangeOfMotion} />
                  <Detail label="Joint kinematics" value={phase.jointKinematics} />
                  <Detail label="COM / path" value={phase.comPath} />
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section icon={Gauge} title="3. Kinetics, torque & force–velocity">
          <div className="grid gap-3 md:grid-cols-2">
            <Detail label="Torque · τ = F × r⊥" value={kinetics.torque} />
            <Detail label="Impulse · J = F × t = Δp" value={kinetics.impulse} />
            <Detail label="Work / power · W = F × d; P = W / t" value={kinetics.workPower} />
            <Detail label="Force–velocity" value={kinetics.forceVelocity} />
            <Detail label="Elastic contribution / SSC" value={kinetics.elasticContribution} />
            <Detail label="Evidence & assumptions" value={kinetics.evidence} />
          </div>
        </Section>

        <Section icon={Target} title="4. Change of direction & movement economy">
          {!codAnalysis.applicable ? (
            <p className="text-sm leading-relaxed text-muted-foreground">This trial does not contain a supported change-of-direction event. {codAnalysis.evidence}</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              <Detail label="Approach velocity" value={codAnalysis.approachVelocity} />
              <Detail label="Penultimate contact" value={codAnalysis.penultimateContact} />
              <Detail label="Final plant" value={codAnalysis.finalPlant} />
              <Detail label="Braking impulse" value={codAnalysis.brakingImpulse} />
              <Detail label="Re-acceleration impulse" value={codAnalysis.reaccelerationImpulse} />
              <Detail label="COD deficit" value={codAnalysis.codDeficit} />
              <div className="md:col-span-2"><Detail label="Movement economy" value={codAnalysis.movementEconomy} /></div>
              <div className="md:col-span-2"><EvidenceBadge evidence={codAnalysis.evidence} /></div>
            </div>
          )}
        </Section>

        <Section icon={Wrench} title="5. Muscle-role map">
          <p className="mb-3 text-xs text-muted-foreground">Relative demand is inferred from kinematics and exercise mechanics; it is not EMG measurement.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-white/10 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                <tr><th className="p-2">Muscle</th><th className="p-2">ExRx role</th><th className="p-2">Phase</th><th className="p-2">Contraction</th><th className="p-2">Demand</th><th className="p-2">Length–tension</th></tr>
              </thead>
              <tbody>
                {muscleRoles.map((muscle) => (
                  <tr key={`${muscle.muscle}-${muscle.role}`} className="border-b border-white/5 text-foreground/75 last:border-0">
                    <td className="p-2 font-medium text-foreground">{muscle.muscle}</td><td className="p-2">{muscle.role}</td><td className="p-2">{muscle.phaseActive}</td><td className="p-2">{muscle.contraction}</td><td className="p-2">{muscle.relativeDemand}</td><td className="p-2">{muscle.lengthTension}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section icon={AlertTriangle} title="6. Prioritized fault analysis">
          <div className="space-y-3">
            {sortedFaults.length === 0 ? <p className="text-sm text-muted-foreground">No fault can be supported from the available capture evidence.</p> : sortedFaults.map((fault) => (
              <article key={`${fault.priority}-${fault.fault}`} className="rounded-xl border border-white/5 bg-black/10 p-4">
                <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${priorityTone(fault.priority)}`}>{fault.priority}</span><h3 className="font-medium text-foreground">{fault.fault}</h3><span className="font-mono text-[10px] text-muted-foreground">{fault.timestamp}</span></div>
                <div className="mt-3 grid gap-2 md:grid-cols-2"><Detail label="Joint / region" value={fault.jointOrRegion} /><Detail label="Mechanical consequence" value={fault.mechanicalConsequence} /><Detail label="Probable contributor" value={fault.probableCause} /><Detail label="Tissue-load exposure (non-diagnostic)" value={fault.tissueLoadExposure} /></div>
                <div className="mt-3"><EvidenceBadge evidence={fault.evidence} /></div>
              </article>
            ))}
          </div>
        </Section>

        <Section icon={ShieldAlert} title="7. Prescription, progression & retest">
          <div className="grid gap-5 lg:grid-cols-2">
            <div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">Immediate external-focus cues</p><ul className="space-y-2 text-sm text-foreground/80">{prescription.immediateCues.map((cue) => <li key={cue} className="flex gap-2"><span className="text-cyan-300">→</span>{cue}</li>)}</ul></div>
            <div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">Setup / load corrections</p><ul className="space-y-2 text-sm text-foreground/80">{prescription.setupCorrections.map((cue) => <li key={cue} className="flex gap-2"><span className="text-cyan-300">→</span>{cue}</li>)}</ul></div>
          </div>
          <div className="mt-5"><p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">Corrective & accessory work</p><div className="space-y-2">{prescription.correctiveExercises.map((exercise) => <div key={exercise.exercise} className="rounded-lg border border-white/5 bg-black/10 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium text-foreground">{exercise.exercise}</p>{exercise.exrxUrl && <a href={exercise.exrxUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200"><BookOpen className="h-3 w-3" />ExRx reference</a>}</div><p className="mt-1 text-xs text-amber-200">{exercise.setsRepsTempo}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{exercise.rationale}</p></div>)}</div></div>
          <div className="mt-5 grid gap-3 md:grid-cols-2"><Detail label="Progression criteria" value={prescription.progression.join(" ")} /><Detail label="Retest protocol" value={prescription.retestProtocol} /></div>
          <div className="mt-5 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4"><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">Projected improvement model</p><div className="mt-3 grid gap-2 md:grid-cols-2"><Detail label="Model" value={prescription.projectedImprovement.model} /><Detail label="Calculation" value={prescription.projectedImprovement.calculation} /><Detail label="Assumptions" value={prescription.projectedImprovement.assumptions} /><Detail label="Expected outcome / confidence" value={`${prescription.projectedImprovement.expectedOutcome} · ${prescription.projectedImprovement.confidence}`} /></div></div>
          <p className="mt-4 flex gap-2 text-xs leading-relaxed text-amber-200/80"><ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />{prescription.safetyNote}</p>
        </Section>
      </div>
    </div>
  );
}
