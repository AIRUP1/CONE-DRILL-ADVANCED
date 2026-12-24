/**
 * Principles library ("movement memory").
 *
 * Maps training-science principles to the specific movements the app analyses,
 * so a user can (a) understand WHY a movement works the way it does and
 * (b) apply the matching training principle / method to it.
 *
 * SOURCES (all text below is PARAPHRASED, not quoted):
 *   NSCA  = Essentials of Strength Training and Conditioning, 4th ed. The file the
 *           user supplied contains only the TOC and chapters 1-3 (biomechanics,
 *           muscle/neuromuscular anatomy, bioenergetics). The speed/agility/
 *           plyometric chapters (e.g. ch.17-19) were NOT in that file, so no
 *           principle here claims to come from them.
 *   NSCA3 = NSCA Essentials of S&C, 3rd ed. (2008) instructor slide deck the user supplied
 *           (ch.16 plyometrics, ch.17 speed/agility/speed-endurance, ch.19 periodization,
 *           plus ch.1-3, 14-22 present). Older edition than the PDF; slide text plus
 *           Table 17.1 (sprint errors) read from the slide image; other figures not read.
 *           Paraphrased.
 *   BMG   = "Workout Beast Guide" workbook supplied by the user (sheets:
 *           Goals & Phases, Speed, BMG S&C Phase system, Sample Resistance
 *           Program Sheet). It is a coach's template, not peer-reviewed.
 *
 *   EXRX  = ExRx.net pages read on 2026-12-06: /Sports/Sprint, /Sports/FitnessComponents,
 *           /Sports/HIIT, /Sports/Periodization, /ExInfo/TrainingPrinciples. ExRx is an
 *           educational site that cites secondary sources (Bompa, Craig, Merlau,
 *           Dintiman); `ref` gives the page URL. Paraphrased, never copied.
 *
 *   COACH = elite-coach material read 2026-12-24 (so far Charles Poliquin, 1961–2018).
 *           Always SECONDARY write-ups by people who studied or worked with him, not his
 *           own texts; `ref` names the author and URL. Opinion/anecdote from coaching
 *           practice, not peer-reviewed. Paraphrased. Poliquin was a strength coach, not
 *           a sprint coach, per one of the sources.
 *
 *   RESEARCH = peer-reviewed open-access sources read 2026-12-26: Haugen, Seiler, Sandbakk &
 *           Tønnessen 2019 review (Sports Med Open, PMC6872694; its text covers Italian
 *           coach Carlo Vittori and Charlie Francis), Nagahara et al. 2019 (Frontiers in
 *           Sports and Active Living, Japanese group; cites Ae 1992, Ito 2008), and the
 *           title of Weyand et al. 2000 (J Appl Physiol). Paraphrased. Russian/Soviet
 *           material here is thin: only the Verkhoshansky site and a SimpliFaster note.
 *
 * HONESTY RULES
 *  - `basis` says how strong the link is:
 *      "source"       the idea is stated in the supplied material
 *      "application"  our mapping of a sourced idea onto a specific movement
 *    A mapping is a coaching inference, never a measured result for the athlete.
 *  - Numbers in `prescription` come from the BMG tables and are templates, not
 *    individual programming. A qualified coach should adjust them.
 *  - Nothing here is diagnosis; injury-risk wording is "exposure".
 */
import { COMBINE_DRILLS } from "./referenceLibrary";

export type PrincipleSource = {
  doc: "NSCA" | "NSCA3" | "BMG" | "EXRX" | "COACH" | "RESEARCH";
  /** chapter / table / sheet reference (kept at section level; verify against your copy) */
  ref: string;
};

/** Movement keys: Combine drill ids + sprint movements + sport-level fallbacks. */
export type MovementKey =
  | "forty"
  | "shuttle"
  | "three_cone"
  | "vertical"
  | "broad"
  | "illinois"
  | "sprint_max_velocity"
  | "sprint_start"
  | "sprint_accel"
  | "sprint_race"
  | "catching"
  | "running";

export type Principle = {
  id: string;
  title: string;
  /** one-paragraph plain-language explanation (paraphrased) */
  idea: string;
  source: PrincipleSource;
  basis: "source" | "application";
  /** which movements this principle explains */
  movements: MovementKey[];
  /** what to LOOK FOR in the film to see the principle at work (or missing) */
  lookFor: string;
  /** how to APPLY it in training for these movements */
  apply: string;
  /** optional BMG-style template (sets/reps/%1RM); a template, not a prescription */
  prescription?: string;
};

export const PRINCIPLES: Principle[] = [
  // ── Mechanical / neuromuscular (NSCA ch.1-2) ───────────────────────────────
  {
    id: "movement-specificity",
    title: "Train the movement pattern, not just the muscle",
    idea:
      "Strength carries over best when the training exercise resembles the sport movement in joint action, plane of motion and direction of force. The NSCA links joint movements to exercises and then to the sport actions they support.",
    source: { doc: "NSCA", ref: "Ch.2 – exercise/joint-movement/sport mapping (Fig. 2.10) and Ch.1 – specificity" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "shuttle", "three_cone", "illinois", "vertical", "broad", "running"],
    lookFor:
      "Which joints do the work in this movement (hip/knee/ankle extension in sprint & jumps; frontal-plane hip control in cuts) and in which plane.",
    apply:
      "Pick lifts and drills that load the SAME joint actions and plane: hip-dominant extension for starts and broad jump, single-leg frontal-plane work for cutting, triple-extension jumps for vertical.",
  },
  {
    id: "force-velocity",
    title: "Force–velocity: you can't have max force at max speed",
    idea:
      "Muscle produces less force the faster it shortens. Heavy, slow work trains the high-force end; light, fast or ballistic work trains the high-velocity end. Sprint top speed and jumps sit nearer the velocity end; the first steps of a start sit nearer the force end.",
    source: { doc: "NSCA", ref: "Ch.1 – muscle force-velocity relationship" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "vertical", "broad"],
    lookFor:
      "Start/drive: long, powerful pushes behind the body (force end). Max velocity: very short contacts (velocity end). A drill that looks 'all force' or 'all speed' may be missing the other end.",
    apply:
      "Cover both ends: heavy compound lifts for force, plus fast/ballistic work (jumps, sprints, light high-velocity sets) for velocity.",
    prescription: "BMG max-strength 75–95 %1RM; BMG power block high-velocity sets (see 'power-strength-ratio').",
  },
  {
    id: "power-strength-ratio",
    title: "Power = force × velocity; strength is the base",
    idea:
      "Power is the product of force and velocity, so raising maximal strength raises the ceiling for power, and power is what separates the sprint, jump and cut drills. Strength relative to body mass matters because the athlete has to move their own body.",
    source: { doc: "NSCA", ref: "Ch.1 – strength, power, strength-to-mass ratio" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "vertical", "broad", "shuttle", "three_cone"],
    lookFor:
      "Output of the movement relative to body size: split times, jump height/distance. Poor output with good technique usually points to a force/power deficit rather than a technique fault.",
    apply:
      "Build max strength first (squat/hinge patterns), then convert it with power work. Track bodyweight alongside strength — gains that add mass without adding force can hurt jump and sprint results.",
    prescription: "BMG phase table: max strength 75–95 %1RM (e.g. 3×6); power block 3×4 at the table’s power intensity, fast intent.",
  },
  {
    id: "stretch-shortening",
    title: "Stretch–shortening cycle: use the elastic 'rebound'",
    idea:
      "A quick pre-stretch (countermovement or landing) stores elastic energy and triggers the muscle spindle stretch reflex, so the following concentric action is stronger than from a dead start. Delay between stretch and push-off wastes it.",
    source: { doc: "NSCA", ref: "Ch.2 – muscle spindle / stretch reflex; BMG – 'stretch reflex', 'rebound', 'plyometrics' phase items" },
    basis: "source",
    movements: ["vertical", "broad", "sprint_max_velocity", "shuttle", "three_cone", "illinois"],
    lookFor:
      "Vertical/broad: a smooth dip-and-go countermovement with no pause at the bottom. Max-velocity sprint & cuts: short, stiff ground contacts, with the plant leg absorbing and immediately re-driving.",
    apply:
      "Plyometric and rebound work (jumps, bounds, skater jumps with stick landings, hurdle jumps). Progress from landing control to repeated rebounds.",
    prescription: "BMG: plyometric/rebound as a phase-3 item; BMG Speed sheet 'Explosion' lists box/hurdle/broad/lateral jumps.",
  },
  {
    id: "eccentric-capacity",
    title: "Braking is eccentric: train deceleration, not just acceleration",
    idea:
      "Slowing the body is done by muscles lengthening under load. Athletes who can absorb force eccentrically can brake harder and later, and the same ability helps protect tissue during landing and cutting.",
    source: { doc: "NSCA", ref: "Ch.1 – eccentric/concentric muscle actions; BMG – 'negative eccentric', 'overspeed eccentric'" },
    basis: "source",
    movements: ["shuttle", "three_cone", "illinois", "vertical", "broad", "catching"],
    lookFor:
      "Plant: how fast speed falls over the last 2–3 steps, how low the hips sit, whether the knee tracks over the toes and the trunk stays controlled. Landing from a jump: soft, deep, stable.",
    apply:
      "Slow controlled negatives for strength; drop-and-catch (overspeed eccentric) for power; single-leg landings and deceleration drills before adding speed.",
    prescription: "BMG: negative eccentric = slow controlled eccentric contraction (strength); overspeed eccentric = drop-and-catch (power).",
  },
  {
    id: "lever-and-plane",
    title: "Joint levers and planes decide where force goes",
    idea:
      "Force direction relative to the joint, and the plane the athlete moves in, change which muscles work and how much. Cuts and shuffles are frontal-plane problems; straight sprinting and jumping are mostly sagittal.",
    source: { doc: "NSCA", ref: "Ch.1 – levers, planes of movement; BMG Goals & Phases – 'Direct forces' column (lever / all planes)" },
    basis: "source",
    movements: ["shuttle", "three_cone", "illinois", "forty", "sprint_max_velocity", "running"],
    lookFor:
      "Cuts: lateral lean, foot placement outside the centre of mass, hip/knee alignment in the frontal plane. Sprint: mostly sagittal — lateral arm cross-over or trunk sway is wasted motion.",
    apply:
      "Add frontal-plane and rotational work for cutting drills (lateral lunges, band walks, rotation throws); keep sprint work sagittal and tidy.",
  },
  {
    id: "fiber-type-profile",
    title: "Explosive events lean on fast-twitch qualities",
    idea:
      "Fast-twitch fibres produce more force and power but fatigue sooner; events needing short maximal bursts depend on them. Training intent (fast, maximal) is what recruits and develops them, not light slow reps.",
    source: { doc: "NSCA", ref: "Ch.2 – muscle fibre types and event/sport demands; BMG – 'Fast-twitch' method" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "vertical", "broad", "shuttle", "three_cone"],
    lookFor: "Not directly visible; infer from output and from whether every rep is performed at maximal intent.",
    apply:
      "Keep explosive work short and maximal-intent with full recovery; stop when speed or height drops.",
    prescription: "BMG: 'Fast-twitch = quick explosive burst of movements'.",
  },

  // ── Energy systems (NSCA ch.3) ─────────────────────────────────────────────
  {
    id: "phosphagen-system",
    title: "These drills are phosphagen work (0–6 s)",
    idea:
      "Events lasting up to ~6 s at maximal intensity run mainly on the phosphagen (ATP–PC) system; 6–30 s adds fast glycolysis. The 40, vertical, broad, and each shuttle/3-cone rep fall in or near the phosphagen window.",
    source: { doc: "NSCA", ref: "Ch.3 – Table 3.2 (duration/intensity → primary energy system)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "vertical", "broad", "shuttle", "three_cone", "illinois", "sprint_max_velocity"],
    lookFor:
      "Rep-to-rep fade: if split times or jump heights fall across reps, the session is no longer training speed/power, it is training fatigue.",
    apply:
      "Train the drill's own energy system: short maximal efforts with long recovery. 5–6 s drills belong to the phosphagen system; the 5-10-5 (~4–5 s) and 3-cone (~7 s) straddle phosphagen into fast glycolysis.",
    prescription: "NSCA Table 3.6: 90–100 % max power, 5–10 s work, work:rest about 1:12 to 1:20 (e.g. 6 s sprint → 72–120 s rest).",
  },
  {
    id: "interval-work-rest",
    title: "Set the rest to match the system you want to train",
    idea:
      "Work-to-rest ratios determine which energy system is stressed. Very high power needs long rest to restore phosphagen; shorter rest shifts the load to glycolytic and oxidative systems.",
    source: { doc: "NSCA", ref: "Ch.3 – Table 3.6 (interval training to train specific energy systems)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "shuttle", "three_cone", "illinois", "vertical", "broad"],
    lookFor: "Not visible on film; check against the athlete's training log and rep-to-rep consistency.",
    apply:
      "Speed/power days: 90–100 % effort, 5–10 s, rest 1:12–1:20. Repeat-agility/conditioning days: 75–90 %, 15–30 s, rest 1:3–1:5. Don't mix the goals in one block.",
    prescription: "NSCA Table 3.6 – 90–100 %: phosphagen, 5–10 s, 1:12–1:20 · 75–90 %: fast glycolysis, 15–30 s, 1:3–1:5 · 30–75 %: fast glycolysis + oxidative, 1–3 min, 1:3–1:4 · 20–30 %: oxidative, >3 min, 1:1–1:3.",
  },
  {
    id: "football-demand",
    title: "Football profile: power, COD, short bursts, long recovery",
    idea:
      "The Beast Guide sports table lists football as power, reaction, change-of-direction and strength-driven, mainly phosphagen, with a testosterone-driven (heavy/explosive) training emphasis and about a week of recovery after a game.",
    source: { doc: "BMG", ref: "Goals & Phases – Sports Specific table (Football row)" },
    basis: "source",
    movements: ["forty", "shuttle", "three_cone", "vertical", "broad", "catching"],
    lookFor: "Whether the athlete's film shows repeated short bursts being done at full quality.",
    apply:
      "Program strength → power → COD in sequence, and keep conditioning short-burst (phosphagen-weighted) rather than long steady work.",
    prescription: "BMG Football row: Phos (phosphagen), program STR/PO/CO, progression via stability; ~4×15 min game, ~1 wk recovery.",
  },

  // ── Phase / periodization / method (BMG) ───────────────────────────────────
  {
    id: "phase-intensity-table",
    title: "Phases: pick the %1RM and set/rep tier for the goal",
    idea:
      "The guide ties each phase to an intensity band and set/rep tiers (low → elite): endurance, hypertrophy, max strength, power.",
    source: { doc: "BMG", ref: "Goals & Phases – Phases of Resistance table" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "vertical", "broad", "shuttle", "three_cone", "illinois", "catching"],
    lookFor: "n/a (programming principle).",
    apply:
      "Speed/jump athletes typically spend the pre-season in max-strength then power phases; keep hypertrophy/endurance for early off-season or specific needs.",
    prescription:
      "BMG table — Endurance 30–50 %: 2×30 s / 3×45 s / 3×1 min / 4×12–15 · Hypertrophy 60–75 %: 2×6 / 3×5 / 3×12 / 4×12 · Max strength 75–95 %: 3×3 / 3×6 / 3×6+ / 4×6 · Power (as written in the guide) 95–100 %: 2×2 / 3×4 / 3×5 / 3×1–3. (Low / moderate / advanced / elite tiers.)",
  },
  {
    id: "method-menu",
    title: "Method menu: which technique drives which quality",
    idea:
      "The guide lists techniques (pyramid, iso holds, combination/compound, negative eccentric, overspeed eccentric, variation, progression, fast-twitch, 3-part failure, isolated, core/balance) with the quality each targets.",
    source: { doc: "BMG", ref: "Goals & Phases – technique table; BMG S&C Phase system sheet" },
    basis: "source",
    movements: ["forty", "sprint_accel", "vertical", "broad", "shuttle", "three_cone", "illinois", "catching"],
    lookFor: "n/a (programming principle).",
    apply:
      "Strength: negative eccentric. Power: overspeed eccentric, fast-twitch bursts, plyometrics. Stability/proprioception: core & balance alternating isolated movements. Endurance/GH: iso holds, 3-part failure.",
  },
  {
    id: "speed-block",
    title: "Speed-building block: flexibility → sprint/agility → core → explosion",
    idea:
      "The Speed sheet organises speed work as dynamic warm-up/mobility, sprint & agility drills (strides, build-ups, hills, bounding, leaning/knee starts, tags, ladders, cone drills, reaction/clap sprints, sled pushes/pulls, overspeed with bands), technique work for the acceleration phase (arm action, knee drives), core power, and explosion (jumps, bounds, lunges).",
    source: { doc: "BMG", ref: "Speed sheet – Flexibility / Sprint-Agility / Core / Explosion / Acceleration technique columns" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "shuttle", "three_cone", "illinois"],
    lookFor: "Match the athlete's weakest phase on film to a column: start/drive → acceleration technique + sled work; top speed → overspeed/strides; cuts → agility drills + eccentric strength.",
    apply:
      "Warm up → technique → fast work → explosion → core, with quality over volume. Use leaning/knee starts, sled pushes and knee drives for the drive phase; strides, build-ups and bands for top speed.",
  },
  {
    id: "recovery-by-demand",
    title: "Recovery time follows the demand",
    idea:
      "Maximal neural/power sessions need more recovery than low-intensity work; the guide's sport table gives game durations and recovery windows alongside the energy system used.",
    source: { doc: "BMG", ref: "Goals & Phases – Sports Specific table (Recovery period column); NSCA Ch.3 – ATP resynthesis" },
    basis: "source",
    movements: ["forty", "sprint_accel", "sprint_max_velocity", "vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor: "Quality drop across the session or across the week (slower splits, lower jumps).",
    apply: "Stop a speed/power set when quality drops; schedule hard sessions with ≥48 h before the next maximal one for the same pattern.",
  },

  // ── NSCA 3rd-ed slide deck: ch.16 plyometrics, ch.17 speed/agility, ch.19 periodization ──
  {
    id: "nsca3-rfd-impulse",
    title: "Rate of force development: most sport force is applied in 0.1–0.2 s",
    idea:
      "Functional movements apply force very briefly (often 0.1–0.2 s) while absolute maximum force can take 0.6–0.8 s to develop, so the useful quality is how fast force rises (RFD). Training aims to move the force–time curve up and to the left, producing more impulse in the short time available.",
    source: { doc: "NSCA3", ref: "ch.17 – Movement Mechanics: force vs time (Fig. 17.1), impulse" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor:
      "Ground-contact and take-off times on film; short contacts leave no time for maximal force, so RFD, not max strength alone, decides output.",
    apply:
      "Pair heavy strength with explosive/ballistic work and cue 'fast' on every rep; track contact times (sprint) and countermovement time (jumps).",
  },
  {
    id: "nsca3-power-peak",
    title: "Peak power sits at roughly 30–50 % of max force and velocity",
    idea:
      "Depending on the movement, maximum power is usually produced at about 30–50 % of maximum force and velocity, and the largest forces occur in explosive eccentric (lengthening) actions.",
    source: { doc: "NSCA3", ref: "ch.17 – Velocity vs force / power (Fig. 17.2)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor:
      "n/a (programming principle).",
    apply:
      "Use a spread of loads — light-fast, moderate-power and heavy — rather than one load; include explosive eccentric/landing work, which carries the highest forces.",
  },
  {
    id: "nsca3-ssc-phases",
    title: "Stretch-shortening cycle: eccentric → amortization → concentric",
    idea:
      "The SSC has three phases: an eccentric (stretch) phase from touchdown, a very short amortization transition that should be quick and without extra movement, and a concentric push-off. A fast rate of stretch is vital; delay in the amortization phase loses the stored elastic energy and the stretch-reflex boost. The chapter uses the long jump as the example, so the broad jump follows the same logic.",
    source: { doc: "NSCA3", ref: "ch.16 – Stretch-Shortening Cycle; Table 16.1" },
    basis: "source",
    movements: ["vertical", "broad", "sprint_max_velocity", "shuttle", "three_cone", "illinois"],
    lookFor:
      "Time from touchdown/lowest point to push-off: a visible pause at the bottom of a countermovement or a long ground contact on a plant means a slow amortization phase.",
    apply:
      "Train quick, reactive contacts (low-box and hurdle jumps, bounds, pogo-type hops) and cue 'quick off the ground'. Strength training that uses SSC actions should get high priority for speed/agility athletes.",
  },
  {
    id: "nsca3-stride-profile",
    title: "Speed = stride frequency × stride length (and when each peaks)",
    idea:
      "Elite sprinters reach about 5 strides per second and keep increasing stride length up to roughly 45 m from a static start; novices max stride length at about 25 m and stride frequency at 10–15 m. Elite athletes accelerate much faster and reach top speeds near 12 m/s after about 5–6 s (45–55 m), novices at 20–30 m. Stride frequency varies between people and appears more trainable than stride length.",
    source: { doc: "NSCA3", ref: "ch.17 – Running Speed; Fig. 17.3–17.4 (Dillman 1975; Schmolinsky 2000)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race"],
    lookFor:
      "Step frequency and step length through the run (the app reports step frequency when frame rate allows); a 40-yd run ends well before the point where an elite sprinter stops lengthening stride.",
    apply:
      "Work frequency with short-contact, fast-leg drills and overspeed; work length with force (sleds, strength). Do not expect a 40-yd athlete to look like the 100 m elite numbers.",
  },
  {
    id: "nsca3-sprint-technique-goals",
    title: "Sprint technique: land under the hips, short contacts, push horizontally",
    idea:
      "Training goals for sprinting: minimize braking by planting the foot beneath the centre of gravity with a high backward foot velocity at touchdown; keep ground support times brief for rapid stride rate; push off explosively horizontally with minimal vertical impulse. Eccentric knee-flexor (hamstring) strength is the main limiter of how fast the leg swings forward, and late-support effort is neither essential nor high-risk.",
    source: { doc: "NSCA3", ref: "ch.17 – Running Speed: Training Goals; Sprinting Technique (Fig. 17.5–17.6)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race"],
    lookFor:
      "Foot position at touchdown relative to the hips (overstride = braking), ground-contact time, vertical oscillation of the hips, hamstring-led recovery.",
    apply:
      "Eccentric/functional hamstring work (Nordic, hip-extension patterns), fast-contact drills, and cues for 'under the hips, off the ground'.",
  },
  {
    id: "nsca3-flight-support",
    title: "Running is a ballistic cycle of flight and single-leg support",
    idea:
      "Each stride has a flight phase (recovery plus ground preparation) and a single-leg support phase (eccentric braking, then concentric propulsion). In support, the ankle moment is high, so the plantarflexors matter; during recovery, eccentric knee-flexor activity controls the swinging leg and prepares touchdown.",
    source: { doc: "NSCA3", ref: "ch.17 – Sprinting Performance and Stride Analysis" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "running"],
    lookFor:
      "Flight time vs support time per step; whether recovery looks controlled (smooth) or whipped.",
    apply:
      "Include calf/ankle stiffness work (pogos, hops) and eccentric hamstring strength; label film phases flight/support to compare steps.",
  },
  {
    id: "nsca3-agility-classify",
    title: "Agility: break the task down before you train it",
    idea:
      "Agility is an expression of coordinative abilities (reactiveness, adaptation, balance, rhythm, orientation, differentiation, combination). The chapter suggests analysing each task by its change in velocity (entry speed/direction → exit speed/direction) and locomotion mode, and classifying it as general vs special, closed vs open, and continuous vs discrete vs serial. Reaction time itself is described as relatively untrainable and a poor predictor of explosive performance.",
    source: { doc: "NSCA3", ref: "ch.17 – Agility: skill classification, change in velocity, locomotion mode" },
    basis: "source",
    movements: ["shuttle", "three_cone", "illinois", "catching"],
    lookFor:
      "The 5-10-5 and 3-cone are closed, pre-planned, serial tasks: measure entry speed, exit speed and number of steps rather than judging 'agility' in general.",
    apply:
      "Train the specific entry/exit speeds and locomotion transitions of each drill first; add open/reactive drills only for game transfer. Sources differ: ExRx stresses reactive cues, NSCA says raw reaction time is hard to improve — so train decision-making and response quality, not just reflexes.",
  },
  {
    id: "nsca3-braking-progression",
    title: "Progress deceleration in 'gears' (3 → 5 → 7 steps)",
    idea:
      "A simple way to develop and test braking strength and reactive ability: run to half speed and stop within three steps, then to three-quarter speed and stop within five steps, then to full speed and stop within seven steps. Cuts and redirection also use SSC actions, so plyometric principles apply.",
    source: { doc: "NSCA3", ref: "ch.17 – Technical Considerations: Braking Mechanics" },
    basis: "source",
    movements: ["shuttle", "three_cone", "illinois"],
    lookFor:
      "Number of steps to stop, trunk and hip control, foot placement, and whether the knee collapses inward as speed rises.",
    apply:
      "Use the 3-5-7 step progression as a drill ladder before adding speed to cuts; move up a gear only when the stop is balanced and quiet.",
    prescription: "NSCA3 ch.17: ½ speed → stop in 3 steps; ¾ speed → 5 steps; full speed → 7 steps.",
  },
  {
    id: "nsca3-speed-methods",
    title: "Primary, secondary and tertiary methods for speed and agility",
    idea:
      "Primary: practise sound technique in the specific task (start at sub-maximal learning speeds, progress to or beyond competition speed). Secondary: sprint resistance (hills, stairs, sled, harness, parachute, weighted vest — resist without wrecking mechanics; builds explosive strength and stride length) and sprint assistance (downhill 3–7°, towing; builds stride rate). Tertiary: mobility, strength (prioritise exercises by correspondence to the task; SSC actions high priority) and speed-endurance.",
    source: { doc: "NSCA3", ref: "ch.17 – Methods of Developing Speed and Agility" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "shuttle", "three_cone", "illinois"],
    lookFor:
      "Which component of the run is weakest on film: technique, force (drive), or stride rate.",
    apply:
      "Match the method to the weakness: sleds/hills for drive and length, downhill/towing for stride rate, technique drills for form, mobility work if ROM limits foot placement.",
  },
  {
    id: "nsca3-speed-session",
    title: "Session design: speed first, short bouts, 2–3 min rests",
    idea:
      "Do speed and agility tasks early in a session, built from brief work bouts or clusters with frequent rest — about 2–3 minutes between reps for quality. Repetition methods suit speed/agility work; competitive-trial and interval methods suit speed-endurance. Rest guidance differs across sources (this deck 2–3 min, NSCA 4th ed. work:rest 1:12–1:20, ExRx >6 min for pure speed), so choose by rep quality.",
    source: { doc: "NSCA3", ref: "ch.17 – Program Design: Short-Term Planning" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "shuttle", "three_cone", "illinois"],
    lookFor:
      "Rep-to-rep consistency; stop the set when times or jump heights drop.",
    apply:
      "Place speed/agility work right after the warm-up; use the longest rest in the range for maximal-speed reps and the shorter end for technique or submaximal reps.",
    prescription: "NSCA3: rest ~2–3 min between reps for quality; speed-endurance via interval methods.",
  },
  {
    id: "nsca3-plyo-design",
    title: "Plyometric design: 48–72 h apart, intensity up ⇒ volume down",
    idea:
      "Allow 48–72 h between plyometric sessions (about 2–4 per week); as drill intensity increases, volume (foot contacts) should decrease. For depth jumps use 5–10 s between reps and 2–3 min between sets (work:rest 1:5 to 1:10); drills are power training, not cardio. Programs typically run 6–10 weeks, though vertical jump can improve in as little as 4 weeks. Heavy lifting and plyometrics for the same body area on the same day are generally not recommended; do plyometrics before aerobic work; follow progressive overload.",
    source: { doc: "NSCA3", ref: "ch.16 – Plyometric Program Design: frequency, recovery, volume, length, progression" },
    basis: "source",
    movements: ["vertical", "broad", "sprint_max_velocity", "shuttle", "three_cone", "illinois"],
    lookFor:
      "n/a (programming principle); film the jump or contact quality, not just counts.",
    apply:
      "Schedule 2–3 plyo days with 48–72 h gaps, keep contacts quality-first, and add box/depth drills only after landing mechanics are solid.",
    prescription: "NSCA3: depth-jump rest 5–10 s between reps, 2–3 min between sets (1:5–1:10); 6–10-week blocks.",
  },
  {
    id: "nsca3-plyo-prereqs",
    title: "Before plyometrics: strength, balance and landing checks",
    idea:
      "Suggested prerequisites for lower-body plyometrics: a 1RM squat of at least about 1.5× body weight, five squats at 60 % body weight in ≤5 s, and a 30 s single-leg stand (advanced programs: a 30 s single-leg half squat). Athletes over ~220 lb (100 kg) face higher injury risk and should keep depth jumps to ≤18 in; typical depth-jump heights are 16–42 in (30–32 in the norm). Prepubescent athletes should not do depth jumps. Good landing keeps the shoulders in line with the knees over the base of support.",
    source: { doc: "NSCA3", ref: "ch.16 – Safety Considerations (pretraining evaluation, depth jumping)" },
    basis: "source",
    movements: ["vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor:
      "Landing posture on film: trunk over knees over feet, no knee collapse, quiet absorption.",
    apply:
      "Screen strength, speed and balance before progressing; treat these as screening guidelines, not a diagnosis, and defer to a qualified coach/clinician for athletes with pain or injury history.",
    prescription: "NSCA3: squat 1RM ≥1.5× BW; 5 squats at 60 % BW in ≤5 s; 30 s single-leg stand; depth jump ≤18 in if >220 lb.",
  },
  {
    id: "nsca3-periodization-table",
    title: "Periodization: loads by phase, from volume to intensity",
    idea:
      "Training shifts over weeks from high-volume/low-intensity general work to low-volume/high-intensity sport-specific work. Preparatory period phases — hypertrophy/endurance (50–75 % 1RM, 3–6 × 10–20), basic strength (80–90 %, 3–5 × 4–8), strength/power (75–95 %, 3–5 × 2–5). Competition: peaking ≥93 % 1RM at 1–3 × 1–3, or maintenance ~80–85 % at 2–3 × ~6–8. Then active rest.",
    source: { doc: "NSCA3", ref: "ch.19 – Periodization Periods (Table 19.1)" },
    basis: "source",
    movements: ["forty", "sprint_accel", "vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor:
      "n/a (programming principle).",
    apply:
      "Time a Combine-style test at the end of a strength/power → peaking sequence, not mid-volume; use in-season (maintenance) loads to keep strength between tests.",
    prescription: "NSCA3 Table: hypertrophy/endurance 50–75 % · basic strength 80–90 % · strength/power 75–95 % · peak ≥93 % (1–3×1–3) · maintenance ~80–85 %.",
  },
  {
    id: "nsca3-football-macrocycle",
    title: "Football preseason: alternating accumulation and restitution blocks",
    idea:
      "The deck's sample 14-week preseason macrocycle for American football uses four 3–4-week blocks: accumulation (3 wk), restitution (4 wk), accumulation (3 wk), restitution (4 wk), with the second accumulation block able to simulate game conditions. In-season, resistance work is limited (about 30 min, 1–3×/week) and alternated with plyometrics, with most time on skill and strategy.",
    source: { doc: "NSCA3", ref: "ch.17 – Training Plan; ch.19 – In-Season mesocycle example" },
    basis: "source",
    movements: ["forty", "shuttle", "three_cone", "vertical", "broad"],
    lookFor:
      "n/a (programming principle).",
    apply:
      "Use the block pattern as a scaffold for an athlete's Combine prep; individualise length and load with a coach.",
  },

  {
    id: "nsca3-sprint-errors",
    title: "Common sprint errors → likely cause → correction (Table 17.1)",
    idea:
      "Start/acceleration errors: hands too wide in a four-point stance (misunderstanding → shoulder-width); front-knee angle short of ~90° (hips too high or low → adjust hip height); too much weight on the arms (raise hips up more than forward, spread weight evenly); neck hyperextension/dorsal tension (keep normal head alignment, eyes on the ground); a 'jumped' first stride (push-off angle too steep → more forward lean, faster rear-leg action); premature upright posture (too little push-off force or lifted head → more push-off force, keep forward trunk lean and eyes down). Max-velocity errors: the athlete 'sits' with insufficient leg extension at push-off (weak power transmission → ankle work, hopping/bounding, special strengthening); feet turned out (run in a lane, jog with feet slightly inward); vertical 'bouncing' (force directed too upward → longer push-off, raise stride rate); lead-leg swing too wide with flat-foot plant (trunk/thigh weakness or fatigue → thigh snatch drills, high-knee work under difficult conditions, strengthening); poor arm action — cross-body swing, over-long backswing, hunched shoulders (limited shoulder flexibility → practise proper arm action at easy pace); head/neck hyperextended (fatigue → erect head, eyes ahead).",
    source: { doc: "NSCA3", ref: "ch.17 – Table 17.1 Sprinting Technique Errors, Causes, and Corrections (read from the slide image; 3rd ed.)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race"],
    lookFor:
      "Start: hand/stance width, front-knee angle, head position, first-stride angle, how early the trunk comes up. Max velocity: leg extension at push-off, foot turn-out, vertical bounce, lead-leg swing width, arm path, head/neck position.",
    apply:
      "Use as a checklist against the film: name the observed error, cite the listed cause as a hypothesis to check (not a diagnosis), and pick the matching correction drill.",
  },

  // ── ExRx.net (pages read 2026-12-06; paraphrased) ──────────────────────────
  {
    id: "exrx-speed-components",
    title: "Speed has three parts: reaction, movement time, running speed",
    idea:
      "ExRx splits speed into reaction time, how fast a limb can move, and running speed (stride rate × stride length). Beyond strength, speed improves through starting ability, stride length after the initial acceleration, stride rate, speed endurance and sprint technique.",
    source: { doc: "EXRX", ref: "exrx.net/Sports/Sprint – Components of Speed / Speed Training" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "shuttle", "three_cone", "illinois"],
    lookFor: "Reaction/first-move time off the start, stride length vs stride frequency through the run (step frequency is a measured metric when frame rate allows).",
    apply: "Diagnose which component limits the athlete, then train it: reaction (react-to-signal starts), stride length/frequency (high-knee kicks, glute kickers, resisted running, high-speed sprints).",
  },
  {
    id: "exrx-strength-foundation",
    title: "Strength first: speed, power and agility depend on it",
    idea:
      "ExRx (citing Bompa) states an athlete cannot be fast or agile without being strong and powerful, and that more power comes mainly from higher force rather than from training at higher velocity alone. Balanced strength work is also linked to fewer sports injuries.",
    source: { doc: "EXRX", ref: "exrx.net/Sports/Sprint; exrx.net/Sports/FitnessComponents" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor: "Output below what technique suggests (slow 10-yd split with clean mechanics, low jump with good arm swing) points toward a force deficit.",
    apply: "Keep a heavy-strength block ahead of or alongside speed/power work; do not replace it with speed drills alone.",
  },
  {
    id: "exrx-speed-profile",
    title: "Where max speed arrives: the 40 is mostly acceleration",
    idea:
      "In 1988 Olympic 100 m finalists, athletes were at about 45 % of top speed by 10 m, 84 % by 20 m, 93 % by 30 m, 97 % by 40 m and 100 % around 50–60 m. A 40-yard dash (36.6 m) therefore ends before top speed is fully reached.",
    source: { doc: "EXRX", ref: "exrx.net/Sports/Sprint – Speed Analysis (Brüggemann & Glad, 1988 Seoul)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race"],
    lookFor: "Compare the athlete's speed-by-distance curve to this shape; elite-level data are for 100 m sprinters, so a football player's curve will differ in absolute terms.",
    apply: "Train the 40 as an acceleration event (drive mechanics, starts, force); use longer builds (flying 30s) to raise the top-speed ceiling.",
  },
  {
    id: "exrx-sprint-phases",
    title: "The four phases of each running step",
    idea:
      "Propulsion (foot pushes the body forward), drive (opposite thigh comes through to horizontal while the opposite arm, bent ~90°, swings forward and the ankle stays locked), landing (foot strikes and is pulled quickly under the body) and recovery (heel pulled toward the buttock as the other arm moves forward).",
    source: { doc: "EXRX", ref: "exrx.net/Sports/Sprint – Running Step Phases (Bompa & Carrera 2015)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "running"],
    lookFor: "Tag each phase on frame-by-frame film: thigh height in drive, ankle lock, landing under the hips, heel recovery, arm angle.",
    apply: "Use the phase list as the checklist for technique cues and drills (knee drives, A-skips, arm-action drills).",
  },
  {
    id: "exrx-sprint-rest",
    title: "Rest long enough for quality sprint reps (>~6 min can help speed)",
    idea:
      "ExRx notes that short rest between sprints, used to adapt the phosphagen system, does not appear to help motor-skill learning; rests beyond ~6 minutes may improve speed more (Merlau 2005). Phosphagen (PCr) recovery after a 30 s maximal sprint was ~64 % at 90 s and ~85 % at 6 min in cycling data, and full recovery after repeated sprints can take longer.",
    source: { doc: "EXRX", ref: "exrx.net/Sports/Sprint – Recovery Periods; exrx.net/Sports/HIIT" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "vertical", "broad"],
    lookFor: "Rep-to-rep split times: a falling trend means rest was too short for a speed session.",
    apply: "Speed-quality sessions: few reps, long rest (NSCA gives 1:12–1:20; ExRx suggests up to 6+ min). Short-rest sprint intervals are conditioning, not speed development. These are two sources giving overlapping ranges — start with the longer rest.",
    prescription: "ExRx HIIT example: 100 % sprint 5–10 s, 4 min walk, repeat; 2–3 non-consecutive days/week, ideally not on lift days.",
  },
  {
    id: "exrx-agility-specific",
    title: "Agility is specific — and must be reactive",
    idea:
      "Agility is changing direction quickly without losing speed, balance or body control, and it is specific to the movement pattern. Pre-planned drills let athletes anticipate the next move, so include responding to a directional cue. Drills run unchanged all year stop producing gains because distance and intensity stay constant.",
    source: { doc: "EXRX", ref: "exrx.net/Sports/Sprint – Agility Training; exrx.net/Sports/FitnessComponents (Agility)" },
    basis: "source",
    movements: ["shuttle", "three_cone", "illinois", "catching"],
    lookFor: "The 5-10-5 and 3-cone are pre-planned drills: they test closed-skill COD, not reactive agility. Good times don't prove game agility.",
    apply: "Train the combine pattern for the test, then add reactive drills (react to a called/visual direction) and vary distances and intensity across the season.",
  },
  {
    id: "exrx-warmup-stretching",
    title: "Dynamic warm-up before speed work; static stretch afterwards",
    idea:
      "ExRx recommends dynamic stretches before speed, agility and power training and static flexibility work at the end of the session, because strength and power can be reduced for up to about an hour after static stretching (Evetovich 2003; Young 2003).",
    source: { doc: "EXRX", ref: "exrx.net/Sports/FitnessComponents – Flexibility" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor: "n/a (session design). Check what the athlete did before the filmed attempt if numbers look low.",
    apply: "Warm up with movement-specific dynamic work and progressive build-up runs before filmed or tested attempts; keep static stretches for after.",
  },
  {
    id: "exrx-variation-periodization",
    title: "Vary the load and block the year (accumulate → transmute → realize)",
    idea:
      "The same exercises and loads for too long cause accommodation. ExRx describes block periodization for advanced athletes: an accumulation block (general, high volume, 1–6 wk), a transmutation block (sport-specific, high intensity, 2–4 wk) and a realization block (taper/peak, low volume, 1–2 wk), with testing or competition at the end. Variations should be subtle so specificity is kept.",
    source: { doc: "EXRX", ref: "exrx.net/ExInfo/TrainingPrinciples; exrx.net/Sports/Periodization" },
    basis: "source",
    movements: ["forty", "sprint_accel", "sprint_max_velocity", "vertical", "broad", "shuttle", "three_cone", "illinois"],
    lookFor: "Plateaus in the athlete's testing history when the program hasn't changed.",
    apply: "Sequence strength → speed/power → test-specific practice → taper before a Combine-style test; change stimulus modestly (e.g. 5–10 % load swings, light/heavy days).",
    prescription: "ExRx block table — Accumulation 1–6 wk, low intensity/high volume · Transmutation 2–4 wk, high/moderate · Realization 1–2 wk, high/low.",
  },
  {
    id: "exrx-football-sprint",
    title: "Football sprint demand: 10–40 yd with ~25–30 s between",
    idea:
      "Average sprint distances and rest between sprints reported for sports show football at 10–40 yd with roughly 25–30 s between sprints, which fits the phosphagen/fast-glycolytic profile.",
    source: { doc: "EXRX", ref: "exrx.net/Sports/Sprint – Average Sprint Distances and Rest Intervals (Dintiman & Ward 2003)" },
    basis: "source",
    movements: ["forty", "sprint_accel", "shuttle", "three_cone", "catching"],
    lookFor: "n/a (programming context).",
    apply: "Use for the repeat-sprint/conditioning days (short sprints, 25–30 s rest), separate from the long-rest speed-quality days.",
  },

  // ── Elite coaches: Charles Poliquin via secondary write-ups (read 2026-12-24; paraphrased) ──
  {
    id: "coach-poliquin-structural-balance",
    title: "Test strength ratios before choosing exercises (Poliquin: structural balance)",
    idea:
      "Poliquin tested how an athlete's lifts compare with each other before prescribing anything: back of body vs front, one leg vs two, hip-dominant vs knee-dominant, pulling vs pressing. The gaps, not the headline numbers, decided the programme. A sprinter who squats well but is weak single-leg or in the hamstrings has a weak link that shows when forces are highest.",
    source: { doc: "COACH", ref: "Liam Coultman, 'What I learnt from Charles Poliquin', thespeedproject.com (2026-04-11); David Lawrence, 'The Speed Code Part 1', mecastrong.com (Poliquin's 'Specific Performance Ratios')" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race", "shuttle", "three_cone", "broad"],
    lookFor: "Film cannot measure this. Look for asymmetry between legs (push-off, landing, cut off the left vs right foot) and late-stride tightness or hamstring problems as prompts to test.",
    apply: "Test a few ratios (e.g. back squat vs split squat, RDL or Nordic vs squat, row vs bench), find the biggest gap, and let it set the next block's exercise selection. Retest after the block. Coultman's example puts the hamstring's high-risk moment at terminal swing, where it works eccentrically; that is his reading, not Poliquin's quote.",
  },
  {
    id: "coach-poliquin-30yd-trainable",
    title: "Speed is most trainable up to about 30 yards (Poliquin, as recalled by a student)",
    idea:
      "David Lawrence recalls Poliquin saying athletes can improve speed a lot over about the first 30 yards, with genetics (limb length, fibre type, tendon make-up) mattering more beyond that. For team-sport athletes he stressed acceleration over top speed. This is one coach's recollection of a conversation, not a measured result.",
    source: { doc: "COACH", ref: "David Lawrence, 'The Speed Code Part 1 of 5', mecastrong.com (recollection of a 2012 conversation with Poliquin)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "shuttle", "three_cone"],
    lookFor: "Where in the 40 the time is lost: the first 10–20 yd (start and drive) is the part the claim says can change most.",
    apply: "For combine/team-sport athletes, spend more of the speed budget on starts and acceleration and the strength that supports them; treat top-speed gains as slower. Compare against the NSCA/ExRx speed-profile principles rather than relying on this one alone.",
  },

  // ── Myths vs facts of speed: pioneers, Russian and Japanese research (read 2026-12-26; paraphrased) ──
  {
    id: "myth-copy-elite-mechanics",
    title: "Myth: copy a world-class sprinter's step and technique. Fact: you can only use mechanics your body is prepared for",
    idea:
      "Sprint mechanical variables (step length, step rate, contact time, segment positions) are entangled and no single one explains speed. Athletes cannot adopt mechanics they are not predisposed to or trained for: a less able athlete who copies a world-class step length tends to push more vertically and run slower.",
    source: { doc: "RESEARCH", ref: "Haugen et al. 2019, Sports Med Open, PMC6872694 (technique section)" },
    basis: "source",
    movements: ["forty", "sprint_start", "sprint_accel", "sprint_max_velocity", "sprint_race"],
    lookFor: "Overstriding: the foot landing well ahead of the body with a long braking contact, and a bouncing, vertical push.",
    apply: "Cue the athlete's own strongest pattern (posture, front-side mechanics, short contacts) and build the strength behind it; do not force an elite stride length. Compare with the NSCA Table 17.1 errors.",
  },
  {
    id: "myth-bigger-is-faster",
    title: "Myth: lift more and you run faster right away. Fact: strength helps, but not instantly, and bigger is not better",
    idea:
      "Strength and power are linked, but sprint gains do not always follow right after a strength block, and heavy lifting can hurt sprinting in the short term. Elite sprinters are not heavy: the review reports body mass of about 77 ± 7 kg (men) and 58 ± 5 kg (women).",
    source: { doc: "RESEARCH", ref: "Haugen et al. 2019, PMC6872694 (strength and power training)" },
    basis: "source",
    movements: ["forty", "broad", "vertical", "sprint_accel", "sprint_max_velocity"],
    lookFor: "Output relative to body mass (split time, jump height or distance) rather than absolute lifts.",
    apply: "Convert strength into speed with sprinting and jumping in the same block, and plan time for the gains to show. Watch the timing of heavy sessions before testing. A single 40 or jump is a noisy measure of that.",
  },
  {
    id: "fact-ground-force-short-contact",
    title: "Fact: top speed comes from big forces in very short contacts, not from faster limb swing",
    idea:
      "Weyand and colleagues (2000) found that faster top running speeds were reached with greater ground forces, not more rapid leg movements. At top speed the contact lasts roughly 0.08–0.1 s, and world-class sprinters show higher leg stiffness than lower-level sprinters; the review says plyometrics for sprinters should therefore stress short contacts.",
    source: { doc: "RESEARCH", ref: "Weyand et al. 2000, J Appl Physiol 89(5):1991–1999 (title as cited); Haugen et al. 2019, PMC6872694 (plyometric training)" },
    basis: "source",
    movements: ["sprint_max_velocity", "forty", "sprint_race", "broad", "vertical"],
    lookFor: "Contact time and how much the athlete sinks on landing: a quick, stiff contact vs a long, collapsing one.",
    apply: "Use short-contact jumps and hops, and keep the surface and volume sensible because stiff, fast contacts load the Achilles tendon and raise injury risk.",
  },
  {
    id: "fact-japan-hip-extension",
    title: "Fact (Japanese research): faster max-speed running goes with more hip extension and less knee extension in stance",
    idea:
      "Nagahara and colleagues compared max-speed sprinting at different speeds with leg length held the same. Faster running was associated with larger hip extension displacement, higher peak hip extension velocity, smaller knee extension velocity and a faster backward leg swing. They note that longer legs go with a lower step frequency, and cite earlier Japanese work (Ae 1992, Ito 2008) for the same pattern.",
    source: { doc: "RESEARCH", ref: "Nagahara et al. 2019, Front Sports Act Living 10.3389/fspor.2019.00037" },
    basis: "source",
    movements: ["sprint_max_velocity", "sprint_race", "forty"],
    lookFor: "Does the leg sweep back from the hip with the knee staying fairly extended-stable, or does the knee snap into extension to push off the ground?",
    apply: "Coach pulling the leg back under the hip. This is an association in a kinematic study, not proof that the cue causes speed, so check it against the athlete's film and times.",
  },
  {
    id: "myth-sprint-everything-max",
    title: "Myth: every sprint rep must be all-out. Fact: Vittori's school used sub-maximal speed-endurance runs",
    idea:
      "Most research advises maximal-velocity reps, yet pioneering coach Carlo Vittori (Italian school, coach of 200 m record-holder Pietro Mennea) used 60–80 m repeats at about 90 % rising to 95 % of max speed in the preparation phase, with about 2 min between reps and about 8 min between series, and built volume up to 1,500–2,000 m. This is practitioner experience, not a controlled result.",
    source: { doc: "COACH", ref: "Reported in Haugen et al. 2019, PMC6872694 (speed endurance section); Vittori, 1970s Italian school" },
    basis: "source",
    movements: ["sprint_race", "sprint_max_velocity", "forty"],
    lookFor: "n/a (programming context).",
    apply: "Use submaximal runs for speed endurance and technique, and keep true max-velocity work for fresh sessions with long rest (see the NSCA/ExRx rest conflicts).",
  },
  {
    id: "fact-drills-must-look-like-sprinting",
    title: "Fact: drills only transfer if they resemble the sprint, and they must target the athlete's limiter",
    idea:
      "Motor-learning research says practice mechanics must closely match competition mechanics for technique to be reinforced. Sprint drills (high knees, skips, straight-leg bounds, hurdle drills) should target key technical elements and be chosen for each athlete's limiting factor.",
    source: { doc: "RESEARCH", ref: "Haugen et al. 2019, PMC6872694 (sprint drills)" },
    basis: "source",
    movements: ["sprint_start", "sprint_accel", "sprint_max_velocity", "forty"],
    lookFor: "Which error from film (posture, foot strike position, arm action) the drill is meant to fix.",
    apply: "Pick drills from the identified error rather than a fixed warm-up list, and check they hold when run at speed.",
  },
  {
    id: "myth-plyometrics-giant-depth-jumps",
    title: "Myth: Russian plyometrics means huge depth jumps and endless bounding. Fact: the shock method is rule-based and progressed",
    idea:
      "Verkhoshansky, the Russian originator of the shock method (depth jumps and reactive stretch-shortening work), is described by his estate as widely misinterpreted. His beginner guide uses a progressive conjugate-sequence ladder of jump exercises. SimpliFaster likewise calls the image of 3 m depth jumps and hundreds of metres of hopping folklore.",
    source: { doc: "COACH", ref: "verkhoshansky.com (Shock Method book/Jump Training Guide pages); simplifaster.com/articles/developmental-vs-progressive-plyometrics" },
    basis: "source",
    movements: ["vertical", "broad", "sprint_accel", "forty"],
    lookFor: "n/a (programming context).",
    apply: "Progress jump training from low-intensity landings and jumps to reactive work, with volume kept low; see the NSCA3 plyometric design principle. I did not read the shock-method book itself.",
  },
  {
    id: "myth-sprinters-born-or-made",
    title: "Myth: sprinters are all born. Fact: sprint ability is largely genetic, but power, technique and speed-endurance are trainable",
    idea:
      "Coach Charlie Francis is quoted saying sprinters are born, not made, and the review agrees performance depends heavily on genetic traits. It also notes that the key determinants (power, technique, sprint-specific endurance) are trainable, and that a typical year-to-year change in one athlete is smaller than the usual variation, the smallest worthwhile change, and outside noise such as wind.",
    source: { doc: "RESEARCH", ref: "Haugen et al. 2019, PMC6872694 (abstract and genetics section)" },
    basis: "source",
    movements: ["forty", "sprint_accel", "sprint_max_velocity", "sprint_race", "broad", "vertical"],
    lookFor: "Change between two tests relative to the measurement error of the test (hand-timed vs electronic, camera frame rate).",
    apply: "Do not declare an athlete improved or declined from one timed run: repeat, use the same method, and read small changes with caution. The app should report timing precision with each result.",
  },
  {
    id: "myth-fv-profile-prescription",
    title: "Myth: a force–velocity profile tells you exactly what to train. Fact: promising but unproven",
    idea:
      "The review reports the idea that athletes with a velocity deficit should do more max-velocity sprinting and those with a horizontal-force deficit more horizontal strength work, but says it is unclear whether this approach works, and notes muscle fascicle shortening velocity does not necessarily rise with running speed.",
    source: { doc: "RESEARCH", ref: "Haugen et al. 2019, PMC6872694 (force–velocity profiling)" },
    basis: "source",
    movements: ["forty", "sprint_accel", "sprint_max_velocity"],
    lookFor: "n/a (programming context).",
    apply: "Treat profile-based prescriptions as a hypothesis to test over a block, not a rule.",
  },

  // ── Movement-specific applications (our mapping of the above) ──────────────
  {
    id: "app-start-drive",
    title: "Start & drive: force end of the curve, push behind the body",
    idea:
      "The first steps are limited by how much horizontal force the athlete can push into the ground. Posture is forward-leaning and contacts are longer than at top speed.",
    source: { doc: "NSCA", ref: "Ch.1 force-velocity + BMG Speed sheet (leaning starts, knee drives, sled pushes)" },
    basis: "application",
    movements: ["forty", "sprint_start", "sprint_accel"],
    lookFor: "Shin angle at first contacts, trunk angle through the first 10 yd, whether the athlete stands up too early, push-off behind the hips.",
    apply: "Heavy strength base + sled pushes/pulls, leaning/knee starts, knee-drive technique, short acceleration reps with full rest.",
  },
  {
    id: "app-max-velocity",
    title: "Max velocity: stiff, short contacts, tall posture",
    idea:
      "At top speed the limiting factor is how quickly force can be applied in a very short contact, so elasticity and posture matter more than raw push.",
    source: { doc: "NSCA", ref: "Ch.1–2 force-velocity + stretch reflex; BMG Speed sheet (strides, build-ups, overspeed)" },
    basis: "application",
    movements: ["sprint_max_velocity", "sprint_race", "forty"],
    lookFor: "Foot landing under the hips, ground contact time, step frequency, tall hips, heel recovery height, symmetric arm swing.",
    apply: "Strides and build-ups, overspeed (assisted) runs, bounding/rebound plyometrics, tidy mechanics before adding volume.",
  },
  {
    id: "app-cod-plant",
    title: "Cutting: brake, plant outside the centre of mass, re-accelerate",
    idea:
      "Fast direction change is a braking skill first (eccentric), then a push-off skill. Low centre of mass, controlled plant leg and quick first steps out of the cut decide the time.",
    source: { doc: "NSCA", ref: "Ch.1 eccentric action + planes; BMG negative/overspeed eccentric, agility drills" },
    basis: "application",
    movements: ["shuttle", "three_cone", "illinois"],
    lookFor: "Entry/exit speed ratio, hip height at plant, knee tracking over the toes (valgus = exposure flag), trunk lean, number of steps to re-accelerate.",
    apply: "Eccentric strength (Nordic, single-leg squat), deceleration drills before speed, lateral plyos with stick landings, frontal-plane hip strength, cone/ladder agility work.",
  },
  {
    id: "app-jump-takeoff",
    title: "Jumps: dip, arms, full triple extension",
    idea:
      "Vertical and broad jump results come from a fast countermovement, coordinated arm swing and full ankle–knee–hip extension; the broad jump adds a forward takeoff angle and a held landing.",
    source: { doc: "NSCA", ref: "Ch.1 power + stretch-shortening; BMG Speed sheet 'Explosion' column" },
    basis: "application",
    movements: ["vertical", "broad"],
    lookFor: "Countermovement depth/time, arm-swing timing, full extension at takeoff, takeoff angle (broad), landing absorption.",
    apply: "Heavy squat/hinge for force, jump squats and box/hurdle/broad jumps for velocity, landing mechanics, arm-swing drills.",
  },
  {
    id: "app-catching",
    title: "Catching: absorb and stabilise through the shoulder complex",
    idea:
      "Catching combines reaction, hand–eye coordination and eccentric control of the shoulder girdle when the ball arrives. The guide lists reaction time and hand-eye coordination as explicit goals.",
    source: { doc: "BMG", ref: "Goals & Phases – Program goals (Reaction time, Coordination); NSCA Ch.1 eccentric action" },
    basis: "application",
    movements: ["catching"],
    lookFor: "Hands position and timing relative to the ball, shoulder/elbow control at contact, balance while moving.",
    apply: "Reaction/hand-eye drills (e.g. tennis-ball drops, reaction catches), scapular and rotator-cuff stability, core/balance work.",
  },
];

// ── Lookup ────────────────────────────────────────────────────────────────────
const DRILL_ID_BY_MOVEMENT_TYPE: Record<string, MovementKey> = Object.fromEntries(
  COMBINE_DRILLS.map((d) => [d.movementType, d.id as MovementKey])
);

const SPRINT_KEY_BY_LABEL: Record<string, MovementKey> = {
  "Max-Velocity Sprint (side-on)": "sprint_max_velocity",
  "Block / 3-Point Start & Drive Phase": "sprint_start",
  "100m Race Film (broadcast)": "sprint_race",
  "Acceleration (0–20 m)": "sprint_accel",
};

/** Resolve the app's (sport, movementType) pair to a movement key, or null. */
export function movementKeyFor(sport: string, movementType: string): MovementKey | null {
  if (DRILL_ID_BY_MOVEMENT_TYPE[movementType]) return DRILL_ID_BY_MOVEMENT_TYPE[movementType];
  if (SPRINT_KEY_BY_LABEL[movementType]) return SPRINT_KEY_BY_LABEL[movementType];
  if (sport === "catching") return "catching";
  if (sport === "running") return "running";
  if (sport === "sprint") return "sprint_max_velocity";
  if (sport === "cone_drills") return "three_cone";
  return null;
}

export function getPrinciplesFor(sport: string, movementType: string): Principle[] {
  const key = movementKeyFor(sport, movementType);
  if (!key) return [];
  return PRINCIPLES.filter((p) => p.movements.includes(key));
}

export function getPrinciplesByMovementKey(key: MovementKey): Principle[] {
  return PRINCIPLES.filter((p) => p.movements.includes(key));
}

export const SOURCE_NOTES = {
  NSCA:
    "Essentials of Strength Training and Conditioning, 4th ed. — the supplied file contains only the table of contents and chapters 1–3 (biomechanics, neuromuscular anatomy, bioenergetics). Speed, agility and plyometric chapters were not provided.",
  EXRX:
    "ExRx.net (educational site; cites secondary sources such as Bompa & Carrera, Craig, Merlau, Dintiman & Ward). Pages read 2026-12-06; site content can change.",
  NSCA3:
    "NSCA Essentials of Strength Training and Conditioning, 3rd ed. (2008) instructor slide deck. Older edition than the 4th-ed. PDF; slide text plus Table 17.1 (sprint errors, read from its slide image); other figures were not read. Edition-specific numbers may differ from the 4th ed.",
  COACH:
    "Elite-coach material, so far Charles Poliquin (Canadian strength coach, 1961–2018) via two secondary write-ups, read 2026-12-24. Not his own texts; opinion and anecdote, not peer-reviewed. One source notes he was not a sprint coach and worked mostly with other sports.",
  RESEARCH:
    "Peer-reviewed open-access papers read 2026-12-26: Haugen et al. 2019 (Sports Med Open review, including Italian coach Vittori and Charlie Francis), Nagahara et al. 2019 (Japanese kinematics study), and the title of Weyand et al. 2000. Russian/Soviet coverage is thin: only the Verkhoshansky site and a SimpliFaster note were read, not the original Russian texts (Verkhoshansky, Bondarchuk, Zatsiorsky, Tabachnik). Findings are associations, not guarantees.",
  BMG:
    "Workout Beast Guide workbook (user-supplied coaching templates). Not peer-reviewed; numbers are starting templates, not individual prescriptions.",
} as const;

/**
 * Compact block for the LLM system prompt. Instructs the model to USE these only
 * to explain/prescribe, never as evidence of what the athlete did.
 */
export function formatPrinciplesForPrompt(sport: string, movementType: string, max = 8): string {
  const list = getPrinciplesFor(sport, movementType).slice(0, max);
  if (!list.length) return "";
  const lines = list.map(
    (p) => `- ${p.title} [${p.source.doc}${p.basis === "application" ? ", applied" : ""}]: ${p.idea} Look for: ${p.lookFor} Apply: ${p.apply}${p.prescription ? ` Template: ${p.prescription}` : ""}`
  );
  return `\nTraining principles that match this movement (use them to explain WHY a finding matters and to choose corrective training; they are general principles, NOT evidence of what this athlete did; templates are starting points that a qualified coach should adjust):\n${lines.join("\n")}`;
}
