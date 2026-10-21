/**
 * Injury Prevention Router
 * Handles injury prevention protocols, myofascial definitions,
 * risk assessment, and user injury logs.
 */
import { z } from "zod";
import { eq, and, desc, asc, like, or } from "drizzle-orm";
import { getDb } from "./db";
import {
  injuryProtocols,
  injuryLog,
  type InjuryProtocol,
  type InsertInjuryProtocol,
} from "../drizzle/schema";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";

// ─── Exercise type ────────────────────────────────────────────────────────────

interface Exercise {
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  cue: string;
  videoUrl?: string;
  equipment?: string;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_PROTOCOLS: Omit<InsertInjuryProtocol, "id" | "createdAt" | "updatedAt">[] = [
  // ── ANKLE ──
  {
    title: "Ankle Stability & Sprain Prevention Protocol",
    description: "A comprehensive ankle strengthening and proprioception program designed to reduce lateral ankle sprain risk during cone drills, cuts, and change-of-direction movements.",
    bodyPart: "ankle",
    riskLevel: "high",
    phase: "prevention",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "Single-Leg Balance", sets: 3, reps: "30s each", cue: "Stand on one foot on a firm surface. Progress to eyes closed or unstable surface.", equipment: "Balance pad (optional)" },
      { name: "Ankle Alphabet", sets: 2, reps: "Full alphabet each foot", cue: "Seated, trace each letter of the alphabet with your big toe. Full range of motion.", equipment: "None" },
      { name: "Banded Ankle Eversion", sets: 3, reps: "15 each side", cue: "Resistance band around forefoot. Evert foot against resistance, slow return. Targets peroneals.", equipment: "Resistance band" },
      { name: "Calf Raise to Toe Tap", sets: 3, reps: "12 each leg", cue: "Rise onto toes, lower slowly, tap heel, repeat. Eccentric control is key.", equipment: "Step (optional)" },
      { name: "Lateral Hop & Stick", sets: 3, reps: "8 each direction", cue: "Hop laterally and stick landing for 2 seconds. Absorb force through ankle and knee.", equipment: "None" },
      { name: "Star Excursion Balance Test", sets: 2, reps: "5 reaches each direction", cue: "Stand on one leg, reach the free foot in 8 directions as far as possible while maintaining balance.", equipment: "Tape on floor" },
    ] as Exercise[]),
    drillSafetyTips: "Always warm up ankles with 2 minutes of ankle circles before cone drills. Avoid planting on uneven turf. Wear supportive footwear with lateral stability. On wet surfaces, reduce speed by 20% at cuts.",
    warningSigns: "Sharp pain on the outside of the ankle, swelling, inability to bear weight, feeling of 'giving way' during lateral movements.",
    durationMinutes: 20,
    frequency: "4x per week",
    equipment: "Resistance band, balance pad",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 1,
  },
  // ── KNEE / ACL ──
  {
    title: "ACL Injury Prevention: FIFA 11+ Inspired Protocol",
    description: "Evidence-based ACL prevention program adapted from FIFA 11+ research. Targets neuromuscular control, quad-to-hamstring strength balance, and landing mechanics to reduce non-contact ACL tear risk by up to 50%.",
    bodyPart: "acl",
    riskLevel: "critical",
    phase: "prevention",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "Nordic Hamstring Curl", sets: 3, reps: "6-8", cue: "Kneel with feet anchored. Lower body forward as slowly as possible. Catch with hands. Builds eccentric hamstring strength critical for ACL protection.", equipment: "Partner or anchor" },
      { name: "Single-Leg Squat (Pistol Progression)", sets: 3, reps: "8 each leg", cue: "Sit back on one leg, keep knee tracking over 2nd toe. Do NOT let knee cave inward (valgus collapse).", equipment: "None" },
      { name: "Lateral Band Walk", sets: 3, reps: "20 steps each direction", cue: "Band above knees. Maintain hip-width stance, slight squat. Activates glute med to prevent knee valgus.", equipment: "Mini band" },
      { name: "Jump-Land Mechanics Drill", sets: 3, reps: "10 jumps", cue: "Jump and land with soft knees, hips back, feet shoulder-width. NO knee cave on landing. This is the highest-risk moment for ACL tears.", equipment: "None" },
      { name: "Glute Bridge with Band", sets: 3, reps: "15", cue: "Band above knees. Drive hips up, squeeze glutes at top. Push knees OUT against band throughout.", equipment: "Mini band" },
      { name: "Deceleration Step Drill", sets: 3, reps: "6 each leg", cue: "Sprint 5 yards, decelerate to a stop on one leg. Focus on penultimate step width and shin angle.", equipment: "Cones" },
    ] as Exercise[]),
    drillSafetyTips: "Never decelerate with a straight, stiff knee — always absorb with a bent knee. Avoid planting and twisting simultaneously. On artificial turf, ACL risk increases; reduce cutting angles. Female athletes have 2-8x higher ACL risk — prioritize this protocol.",
    warningSigns: "Audible 'pop' at the knee, immediate swelling, inability to continue activity, feeling of knee instability or 'giving out'. Seek immediate medical attention.",
    durationMinutes: 25,
    frequency: "3x per week",
    equipment: "Mini band, cones, partner",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 2,
  },
  {
    title: "Patellofemoral (Knee Cap) Pain Prevention",
    description: "Targeted protocol for reducing anterior knee pain and patellar tracking issues common in athletes who perform repetitive cutting and jumping movements.",
    bodyPart: "knee",
    riskLevel: "moderate",
    phase: "prevention",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "VMO Terminal Knee Extension", sets: 3, reps: "15 each leg", cue: "Band behind knee. Start at 30° flexion, extend fully. Targets the VMO (inner quad) that stabilizes the kneecap.", equipment: "Resistance band" },
      { name: "Step-Down Eccentric", sets: 3, reps: "10 each leg", cue: "Stand on step, slowly lower opposite foot toward floor over 3 seconds. Control the descent — this is the key.", equipment: "Step" },
      { name: "Foam Roll IT Band", sets: 2, reps: "60s each side", cue: "Roll from hip to just above knee. Pause on tender spots for 5 seconds. Do NOT roll directly on the knee joint.", equipment: "Foam roller" },
      { name: "Hip Flexor Stretch", sets: 3, reps: "30s each side", cue: "Kneeling lunge position. Tuck pelvis under, lean forward slightly. Tight hip flexors pull the knee forward and increase patellofemoral pressure.", equipment: "None" },
      { name: "Quad Stretch", sets: 3, reps: "30s each side", cue: "Standing or prone. Bring heel to glute. Keep knees together. Reduces tension on the patellar tendon.", equipment: "None" },
    ] as Exercise[]),
    drillSafetyTips: "Avoid deep squatting during flare-ups. Ensure proper footwear with arch support. Reduce training volume if anterior knee pain increases during drills.",
    warningSigns: "Pain behind or around the kneecap, especially when climbing stairs, squatting, or sitting for long periods. Grinding or clicking sensation at the knee.",
    durationMinutes: 18,
    frequency: "Daily",
    equipment: "Resistance band, foam roller, step",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 3,
  },
  // ── HAMSTRING ──
  {
    title: "Hamstring Strain Prevention Protocol",
    description: "Hamstring strains are the most common muscle injury in field sports. This protocol targets the proximal hamstring (near the sit bone) and eccentric strength — the two most critical factors in prevention.",
    bodyPart: "hamstring",
    riskLevel: "high",
    phase: "prevention",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "Nordic Hamstring Curl", sets: 3, reps: "6", cue: "The gold standard for hamstring injury prevention. Lower body forward as slowly as possible (3-5 seconds). Proven to reduce hamstring strains by 51%.", equipment: "Partner or anchor" },
      { name: "Romanian Deadlift (Single-Leg)", sets: 3, reps: "8 each leg", cue: "Hinge at hip, feel stretch in hamstring. Keep back flat. Lower until you feel a pull, not pain.", equipment: "Dumbbell or bodyweight" },
      { name: "Prone Hamstring Curl", sets: 3, reps: "12", cue: "Lying face down. Curl heel toward glute against resistance. Slow 3-second eccentric lowering.", equipment: "Resistance band or machine" },
      { name: "High Knee Running Drill", sets: 3, reps: "20 yards", cue: "Exaggerated high knees. Focuses on hip flexion which eccentrically loads the hamstring at terminal swing phase.", equipment: "None" },
      { name: "Seated Hamstring Stretch", sets: 3, reps: "45s each side", cue: "Sit on edge of chair, extend one leg. Hinge forward from hip (not rounding back). Feel stretch in back of thigh.", equipment: "Chair" },
      { name: "Glute-Ham Bridge", sets: 3, reps: "12", cue: "Feet on bench, hips up. Drive through heels. Squeeze glutes at top. Hamstrings and glutes work together to protect each other.", equipment: "Bench" },
    ] as Exercise[]),
    drillSafetyTips: "Never sprint at full speed without a proper warm-up — hamstring strains most commonly occur in the first 15 minutes of activity. Avoid maximum-effort sprints when fatigued. Previous hamstring strain is the #1 risk factor for re-injury.",
    warningSigns: "Sudden sharp pain in the back of the thigh during sprinting or kicking. Bruising, tenderness to touch, difficulty walking. Proximal hamstring pain (near sit bone) that worsens with sitting.",
    durationMinutes: 22,
    frequency: "3x per week",
    equipment: "Partner/anchor, resistance band, dumbbell",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 4,
  },
  // ── HIP / GROIN ──
  {
    title: "Hip Flexor & Groin Strain Prevention",
    description: "Groin strains and hip flexor injuries are common in sports requiring rapid direction changes. This protocol addresses adductor strength, hip mobility, and dynamic stability.",
    bodyPart: "hip",
    riskLevel: "moderate",
    phase: "prevention",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "Copenhagen Adductor Exercise", sets: 3, reps: "8 each side", cue: "Side plank with top leg on bench. Lift bottom leg to meet top leg. Proven to reduce groin injuries by 41%.", equipment: "Bench or partner" },
      { name: "Hip 90/90 Stretch", sets: 3, reps: "60s each side", cue: "Sit with both legs at 90°. Lean over front leg. Targets hip internal and external rotators — critical for change of direction.", equipment: "None" },
      { name: "Hip Flexor Lunge Stretch", sets: 3, reps: "45s each side", cue: "Kneeling lunge. Tuck pelvis, reach arm overhead on same side as back knee. Feel deep stretch in front of hip.", equipment: "None" },
      { name: "Lateral Lunge", sets: 3, reps: "10 each side", cue: "Step wide to the side, sit into that hip. Keep opposite leg straight. Loads the adductors eccentrically.", equipment: "None" },
      { name: "Clamshell", sets: 3, reps: "15 each side", cue: "Side-lying, knees bent. Open top knee like a clamshell. Band above knees for progression. Activates glute medius.", equipment: "Mini band (optional)" },
      { name: "Hip Circle Activation", sets: 2, reps: "10 circles each direction", cue: "Standing, draw large circles with your knee. Full range of motion. Lubricates the hip joint before activity.", equipment: "None" },
    ] as Exercise[]),
    drillSafetyTips: "Always perform hip circles and dynamic leg swings before cone drills. Avoid explosive lateral cuts without adequate warm-up. Tight hip flexors from prolonged sitting increase injury risk — stretch daily.",
    warningSigns: "Pain in the groin or inner thigh during or after activity. Pain when squeezing legs together. Clicking or snapping sensation in the hip (snapping hip syndrome).",
    durationMinutes: 20,
    frequency: "4x per week",
    equipment: "Mini band, bench",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 5,
  },
  // ── LOWER BACK ──
  {
    title: "Lower Back & Core Stability Protocol",
    description: "Low back pain is the leading cause of missed training days in athletes. This protocol builds the deep core stability and hip mobility needed to protect the lumbar spine during explosive movements.",
    bodyPart: "lower_back",
    riskLevel: "moderate",
    phase: "prevention",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "McGill Big 3: Curl-Up", sets: 3, reps: "10-8-6 (decreasing)", cue: "Lie on back, one knee bent. Hands under lower back. Lift head and shoulders ONLY — do not flex the lumbar spine.", equipment: "None" },
      { name: "McGill Big 3: Side Plank", sets: 3, reps: "10s hold each side", cue: "Elbow under shoulder. Keep body straight as a board. Targets quadratus lumborum — the key lateral stabilizer.", equipment: "None" },
      { name: "McGill Big 3: Bird Dog", sets: 3, reps: "10 each side", cue: "On hands and knees. Extend opposite arm and leg simultaneously. Hold 8 seconds. Do NOT rotate the hips.", equipment: "None" },
      { name: "Hip Hinge Pattern", sets: 3, reps: "12", cue: "Stand with dowel along spine. Hinge at hips, NOT waist. Maintain 3 contact points (head, upper back, tailbone). Teaches proper movement pattern.", equipment: "Dowel or broomstick" },
      { name: "Dead Bug", sets: 3, reps: "8 each side", cue: "Lie on back, arms up, knees at 90°. Lower opposite arm and leg toward floor while pressing lower back into floor.", equipment: "None" },
      { name: "Thoracic Rotation Stretch", sets: 2, reps: "10 each side", cue: "Side-lying, knees stacked at 90°. Rotate top shoulder to the floor. Thoracic mobility reduces compensation at the lumbar spine.", equipment: "None" },
    ] as Exercise[]),
    drillSafetyTips: "Never perform cone drills with a rounded lower back. Brace your core before every cut. Fatigue dramatically increases lumbar injury risk — reduce drill intensity in the final third of training sessions.",
    warningSigns: "Persistent aching in the lower back, especially after sitting or standing. Sharp pain with bending or twisting. Pain, numbness, or tingling radiating down the leg (possible disc involvement — seek medical attention).",
    durationMinutes: 20,
    frequency: "Daily",
    equipment: "None (dowel optional)",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 6,
  },
  // ── SHOULDER ──
  {
    title: "Shoulder Rotator Cuff Prehab Protocol",
    description: "Rotator cuff injuries are common in overhead athletes and those who use their arms for balance during agility work. This protocol strengthens the four rotator cuff muscles and improves scapular stability.",
    bodyPart: "shoulder",
    riskLevel: "moderate",
    phase: "prehab",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "External Rotation (Band)", sets: 3, reps: "15 each arm", cue: "Elbow at side, 90° flexion. Rotate forearm outward against band. Targets infraspinatus and teres minor.", equipment: "Resistance band" },
      { name: "Internal Rotation (Band)", sets: 3, reps: "15 each arm", cue: "Elbow at side, 90° flexion. Rotate forearm inward against band. Targets subscapularis.", equipment: "Resistance band" },
      { name: "Scapular Wall Slides", sets: 3, reps: "12", cue: "Stand against wall, arms in W position. Slide arms up to Y while keeping contact with wall. Activates lower trapezius.", equipment: "None" },
      { name: "Face Pull", sets: 3, reps: "15", cue: "Band at face height. Pull toward face with elbows high. Targets posterior deltoid and external rotators.", equipment: "Resistance band" },
      { name: "Prone Y-T-W", sets: 3, reps: "10 each position", cue: "Lying face down. Lift arms in Y, T, and W positions. Use light weight or bodyweight only.", equipment: "Light dumbbells (optional)" },
    ] as Exercise[]),
    drillSafetyTips: "When falling during drills, tuck and roll — avoid extending an arm to catch yourself. Ensure adequate shoulder warm-up before any overhead activity.",
    warningSigns: "Pain with reaching overhead or behind the back. Weakness when lifting the arm. Night pain that disrupts sleep. Clicking or catching sensation in the shoulder.",
    durationMinutes: 15,
    frequency: "3x per week",
    equipment: "Resistance band, light dumbbells",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 7,
  },
  // ── CALF / ACHILLES ──
  {
    title: "Achilles Tendon & Calf Strain Prevention",
    description: "Achilles tendinopathy and calf strains are common in athletes who perform repetitive acceleration and deceleration. This protocol uses eccentric loading — the most evidence-based intervention for Achilles health.",
    bodyPart: "ankle",
    riskLevel: "high",
    phase: "prehab",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "Eccentric Heel Drop (Alfredson Protocol)", sets: 3, reps: "15 each leg", cue: "Rise on both feet, lower on ONE foot over 3 seconds. The eccentric (lowering) phase is what heals and strengthens the Achilles.", equipment: "Step" },
      { name: "Seated Calf Raise", sets: 3, reps: "15", cue: "Seated with weight on knees. Rise onto toes. Targets the soleus — the deep calf muscle that attaches directly to the Achilles.", equipment: "Dumbbell" },
      { name: "Ankle Dorsiflexion Mobilization", sets: 2, reps: "10 each side", cue: "Foot on step, lean knee forward over toes. Improves ankle mobility which reduces Achilles load during deceleration.", equipment: "Step" },
      { name: "Towel Calf Stretch", sets: 3, reps: "45s each side", cue: "Towel around foot, pull toes toward you. Keep knee straight for gastrocnemius, bent for soleus.", equipment: "Towel" },
    ] as Exercise[]),
    drillSafetyTips: "Never sprint in cold weather without a thorough warm-up. Achilles injuries spike in the first 2 weeks of a new training block — increase volume gradually (10% rule). Avoid sudden increases in hill running or plyometrics.",
    warningSigns: "Morning stiffness in the Achilles that warms up with activity. Thickening or nodule on the Achilles tendon. Pain 2-6cm above the heel bone. Sudden sharp pain during activity (possible rupture — seek emergency care).",
    durationMinutes: 15,
    frequency: "Daily",
    equipment: "Step, dumbbell, towel",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 8,
  },
  // ── GENERAL / WARM-UP ──
  {
    title: "Dynamic Warm-Up Protocol for Cone Drills",
    description: "A complete 10-minute dynamic warm-up sequence specifically designed for cone drill sessions. Reduces injury risk by up to 35% and improves first-step quickness.",
    bodyPart: "general",
    riskLevel: "low",
    phase: "prevention",
    sport: "All Sports",
    exercises: JSON.stringify([
      { name: "Jog + High Knees", sets: 1, reps: "2 x 20 yards each", cue: "Start with easy jog, progress to high knees. Gradually elevates heart rate and core temperature.", equipment: "None" },
      { name: "Leg Swings (Front/Back)", sets: 1, reps: "10 each leg", cue: "Hold wall for balance. Swing leg forward and back through full range. Dynamically warms the hip flexors and hamstrings.", equipment: "None" },
      { name: "Leg Swings (Side to Side)", sets: 1, reps: "10 each leg", cue: "Swing leg across body and out to side. Warms adductors and abductors.", equipment: "None" },
      { name: "Inchworm", sets: 1, reps: "5", cue: "Bend forward, walk hands out to plank, walk feet to hands. Full body warm-up targeting hamstrings, hip flexors, and shoulders.", equipment: "None" },
      { name: "Lateral Shuffle", sets: 1, reps: "2 x 10 yards each direction", cue: "Low athletic stance, quick lateral steps. Warms the hip abductors and ankle stabilizers.", equipment: "None" },
      { name: "Carioca", sets: 1, reps: "2 x 10 yards each direction", cue: "Crossover step pattern. Warms hip rotators and improves coordination.", equipment: "None" },
      { name: "Ankle Circles", sets: 1, reps: "10 each direction each ankle", cue: "Lift foot slightly, draw large circles. Lubricates the ankle joint.", equipment: "None" },
      { name: "Arm Circles + Shoulder Rolls", sets: 1, reps: "10 each direction", cue: "Full arm circles forward and backward. Warms the shoulder girdle.", equipment: "None" },
    ] as Exercise[]),
    drillSafetyTips: "This warm-up is mandatory before any cone drill session. Never skip it, even for a 'quick' drill. Cold muscles and connective tissue are significantly more susceptible to tears and strains.",
    warningSigns: "Any pain during the warm-up is a signal to stop and assess. Do not push through warm-up pain.",
    durationMinutes: 10,
    frequency: "Before every training session",
    equipment: "None",
    authorOpenId: null,
    isPublic: 1,
    sortOrder: 0,
  },
];

// ─── Helper: seed if empty ────────────────────────────────────────────────────

async function seedProtocolsIfEmpty(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select({ id: injuryProtocols.id }).from(injuryProtocols).limit(1);
  if (existing.length === 0) {
    await db.insert(injuryProtocols).values(SEED_PROTOCOLS as InsertInjuryProtocol[]);
  }
}

// ─── Router ──────────────────────────────────────────────────────────────────

export const injuryRouter = router({
  /** List protocols with optional filters */
  listProtocols: publicProcedure
    .input(
      z.object({
        bodyPart: z.string().optional(),
        riskLevel: z.enum(["low", "moderate", "high", "critical", "all"]).default("all"),
        phase: z.enum(["prevention", "prehab", "rehab", "return_to_play", "all"]).default("all"),
        sport: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      await seedProtocolsIfEmpty();
      const db = await getDb();
      if (!db) return [];

      const conditions = [eq(injuryProtocols.isPublic, 1)];

      if (input.bodyPart && input.bodyPart !== "all") {
        conditions.push(eq(injuryProtocols.bodyPart, input.bodyPart));
      }
      if (input.riskLevel !== "all") {
        conditions.push(eq(injuryProtocols.riskLevel, input.riskLevel));
      }
      if (input.phase !== "all") {
        conditions.push(eq(injuryProtocols.phase, input.phase));
      }
      if (input.search) {
        const term = `%${input.search}%`;
        conditions.push(
          or(
            like(injuryProtocols.title, term),
            like(injuryProtocols.description, term),
            like(injuryProtocols.bodyPart, term)
          )!
        );
      }

      return db
        .select()
        .from(injuryProtocols)
        .where(and(...conditions))
        .orderBy(asc(injuryProtocols.sortOrder), asc(injuryProtocols.title))
        .limit(input.limit)
        .offset(input.offset);
    }),

  /** Get a single protocol by ID */
  getProtocol: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      await seedProtocolsIfEmpty();
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [p] = await db
        .select()
        .from(injuryProtocols)
        .where(and(eq(injuryProtocols.id, input.id), eq(injuryProtocols.isPublic, 1)))
        .limit(1);
      if (!p) throw new TRPCError({ code: "NOT_FOUND", message: "Protocol not found" });
      return p;
    }),

  /** Get protocols grouped by body part (for body map) */
  getByBodyPart: publicProcedure.query(async () => {
    await seedProtocolsIfEmpty();
    const db = await getDb();
    if (!db) return {};
    const all = await db
      .select()
      .from(injuryProtocols)
      .where(eq(injuryProtocols.isPublic, 1))
      .orderBy(asc(injuryProtocols.sortOrder));

    const grouped: Record<string, InjuryProtocol[]> = {};
    for (const p of all) {
      if (!grouped[p.bodyPart]) grouped[p.bodyPart] = [];
      grouped[p.bodyPart].push(p);
    }
    return grouped;
  }),

  /** Get stats */
  getStats: publicProcedure.query(async () => {
    await seedProtocolsIfEmpty();
    const db = await getDb();
    if (!db) return { total: 0, critical: 0, high: 0, moderate: 0, low: 0 };
    const all = await db.select().from(injuryProtocols).where(eq(injuryProtocols.isPublic, 1));
    return {
      total: all.length,
      critical: all.filter((p: InjuryProtocol) => p.riskLevel === "critical").length,
      high: all.filter((p: InjuryProtocol) => p.riskLevel === "high").length,
      moderate: all.filter((p: InjuryProtocol) => p.riskLevel === "moderate").length,
      low: all.filter((p: InjuryProtocol) => p.riskLevel === "low").length,
    };
  }),

  // ── User Injury Log ──────────────────────────────────────────────────────

  /** Get current user's injury log */
  getMyLog: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(injuryLog)
      .where(eq(injuryLog.userOpenId, ctx.user.openId))
      .orderBy(desc(injuryLog.injuryDate));
  }),

  /** Add an injury to the log */
  addToLog: protectedProcedure
    .input(
      z.object({
        bodyPart: z.string().min(1),
        injuryType: z.string().min(1).max(255),
        severity: z.enum(["mild", "moderate", "severe"]),
        status: z.enum(["active", "recovering", "resolved"]).default("active"),
        injuryDate: z.date(),
        notes: z.string().optional(),
        protocolId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [inserted] = await db
        .insert(injuryLog)
        .values({
          userOpenId: ctx.user.openId,
          bodyPart: input.bodyPart,
          injuryType: input.injuryType,
          severity: input.severity,
          status: input.status,
          injuryDate: input.injuryDate,
          notes: input.notes ?? null,
          protocolId: input.protocolId ?? null,
        })
        .$returningId();
      const [entry] = await db
        .select()
        .from(injuryLog)
        .where(eq(injuryLog.id, inserted.id))
        .limit(1);
      return entry;
    }),

  /** Update an injury log entry */
  updateLog: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["active", "recovering", "resolved"]).optional(),
        severity: z.enum(["mild", "moderate", "severe"]).optional(),
        resolvedDate: z.date().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [entry] = await db
        .select()
        .from(injuryLog)
        .where(eq(injuryLog.id, input.id))
        .limit(1);
      if (!entry) throw new TRPCError({ code: "NOT_FOUND" });
      if (entry.userOpenId !== ctx.user.openId) throw new TRPCError({ code: "FORBIDDEN" });

      const { id, ...updates } = input;
      await db.update(injuryLog).set(updates).where(eq(injuryLog.id, id));
      const [updated] = await db.select().from(injuryLog).where(eq(injuryLog.id, id)).limit(1);
      return updated;
    }),

  /** Delete an injury log entry */
  deleteLog: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [entry] = await db
        .select()
        .from(injuryLog)
        .where(eq(injuryLog.id, input.id))
        .limit(1);
      if (!entry) throw new TRPCError({ code: "NOT_FOUND" });
      if (entry.userOpenId !== ctx.user.openId) throw new TRPCError({ code: "FORBIDDEN" });
      await db.delete(injuryLog).where(eq(injuryLog.id, input.id));
      return { success: true };
    }),
});
