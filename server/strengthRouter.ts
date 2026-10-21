/**
 * strengthRouter.ts
 * Strength & Conditioning content platform.
 *
 * Exercise classification follows the ExRx.net system:
 *   Utility:        basic | auxiliary | basic_or_auxiliary | power | cardio | stretch | dynamic_stretch
 *   Mechanics:      compound | isolated
 *   Force:          push | pull | static
 *   Lateral:        bilateral | unilateral | isolateral | contralateral | asymmetrical | reciprocal
 *   Muscle roles:   target, synergists, dynamicStabilizers, stabilizers, antagonistStabilizers
 *   Articulations:  joint:action pairs (e.g. "hip:extension,knee:extension")
 *
 * Procedures:
 *   exercises:
 *     listExercises     – paginated, filterable by category/utility/mechanics/force/lateral/muscle/apparatus/sport
 *     getExercise       – single exercise with full classification
 *     createExercise    – protected, creates user exercise
 *     updateExercise    – protected, owner only
 *     deleteExercise    – protected, owner only
 *     seedExercises     – internal, seeds the built-in library (called on first list request)
 *
 *   workouts:
 *     listWorkouts      – paginated community feed, filterable
 *     getWorkout        – single workout with exercises
 *     createWorkout     – protected
 *     updateWorkout     – protected, owner only
 *     deleteWorkout     – protected, owner only
 *     likeWorkout       – protected, toggle like
 *
 *   programs:
 *     listPrograms      – paginated, filterable
 *     getProgram        – single program with weeks
 *     createProgram     – protected
 *     updateProgram     – protected, owner only
 *     deleteProgram     – protected, owner only
 *     saveProgram       – protected, bookmark a program
 *     unsaveProgram     – protected, remove bookmark
 *     getSavedPrograms  – protected, list user's saved programs
 */

import { z } from "zod";
import { eq, desc, and, like, or, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import {
  exercises,
  workouts,
  workoutLikes,
  programs,
  savedPrograms,
} from "../drizzle/schema";

// ─── Shared Zod schemas ───────────────────────────────────────────────────────

const UTILITY_VALUES = ["basic", "auxiliary", "basic_or_auxiliary", "power", "cardio", "stretch", "dynamic_stretch"] as const;
const MECHANICS_VALUES = ["compound", "isolated"] as const;
const FORCE_VALUES = ["push", "pull", "static"] as const;
const LATERAL_VALUES = ["bilateral", "unilateral", "isolateral", "contralateral", "asymmetrical", "reciprocal"] as const;
const DIFFICULTY_VALUES = ["beginner", "intermediate", "advanced", "elite"] as const;
const OVERALL_CATEGORY_VALUES = ["weight_training", "plyometrics", "cardio", "stretch", "kettlebell"] as const;
const CATEGORY_VALUES = ["strength", "power", "speed", "agility", "mobility", "conditioning", "hypertrophy"] as const;
const APPARATUS_VALUES = ["barbell", "dumbbell", "cable", "machine", "bodyweight", "kettlebell", "band", "sled", "trap_bar", "ez_bar", "smith_machine", "suspension", "medicine_ball", "other"] as const;

const ExerciseCreateSchema = z.object({
  name: z.string().min(2).max(255),
  overallCategory: z.enum(OVERALL_CATEGORY_VALUES).default("weight_training"),
  utility: z.enum(UTILITY_VALUES).default("auxiliary"),
  mechanics: z.enum(MECHANICS_VALUES).default("compound"),
  force: z.enum(FORCE_VALUES).default("push"),
  lateralPattern: z.enum(LATERAL_VALUES).default("bilateral"),
  // Muscle roles
  targetMuscles: z.string().default(""),
  synergists: z.string().default(""),
  dynamicStabilizers: z.string().default(""),
  stabilizers: z.string().default(""),
  antagonistStabilizers: z.string().default(""),
  // Joint articulations
  jointArticulations: z.string().default(""),
  // General
  category: z.enum(CATEGORY_VALUES).default("strength"),
  apparatus: z.enum(APPARATUS_VALUES).default("bodyweight"),
  equipment: z.string().default(""),
  preparationInstructions: z.string().default(""),
  executionInstructions: z.string().default(""),
  comments: z.string().optional(),
  videoUrl: z.string().url().optional().or(z.literal("")),
  difficulty: z.enum(DIFFICULTY_VALUES).default("intermediate"),
  coneDrillLinks: z.string().default(""),
  sports: z.string().default(""),
  isPublic: z.enum(["yes", "no"]).default("yes"),
});

const WorkoutExerciseSchema = z.object({
  exerciseId: z.number().optional(),
  exerciseName: z.string(),
  sets: z.number().min(1).max(99),
  reps: z.string(), // "8-12", "AMRAP", "10", etc.
  restSeconds: z.number().min(0).max(600),
  tempo: z.string().optional(), // "3/0/2/1"
  notes: z.string().optional(),
  // ExRx classification snapshot (denormalized for display)
  targetMuscles: z.string().optional(),
  utility: z.string().optional(),
  mechanics: z.string().optional(),
  force: z.string().optional(),
});

const WorkoutCreateSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().optional(),
  sport: z.string().optional(),
  durationMinutes: z.number().min(1).max(480).optional(),
  difficulty: z.enum(DIFFICULTY_VALUES).default("intermediate"),
  exercises: z.array(WorkoutExerciseSchema).min(1),
  isPublic: z.enum(["yes", "no"]).default("yes"),
});

const ProgramDaySchema = z.object({
  day: z.number().min(1).max(7),
  label: z.string(), // "Monday", "Day 1", etc.
  workoutId: z.number().optional(),
  workoutTitle: z.string().optional(),
  notes: z.string().optional(),
  isRestDay: z.boolean().default(false),
});

const ProgramWeekSchema = z.object({
  week: z.number().min(1),
  focus: z.string().optional(), // "Hypertrophy", "Strength", "Deload"
  days: z.array(ProgramDaySchema),
});

const ProgramCreateSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().optional(),
  durationWeeks: z.number().min(1).max(52).default(4),
  sport: z.string().optional(),
  level: z.enum(DIFFICULTY_VALUES).default("intermediate"),
  weeks: z.array(ProgramWeekSchema),
  isPublic: z.enum(["yes", "no"]).default("yes"),
});

// ─── Seeded exercise library ──────────────────────────────────────────────────
// 60 foundational exercises with full ExRx classification

const SEED_EXERCISES = [
  // ── LOWER BODY — Push ──────────────────────────────────────────────────────
  {
    name: "Barbell Back Squat",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "barbell", equipment: "Barbell,Squat Rack",
    preparationInstructions: "Position bar high on back of shoulders in squat rack. Grip barbell to sides, dismount and stand with shoulder-width stance.",
    executionInstructions: "Squat down bending hips back while allowing knees to bend forward, keeping back straight and knees tracking over toes. Descend until thighs are parallel to floor. Extend knees and hips until legs are straight. Return and repeat.",
    comments: "Keep head forward, back straight, feet flat. Knees should track same direction as feet throughout.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "5-10-5 Shuttle,L-Drill,Box Drill",
  },
  {
    name: "Barbell Romanian Deadlift",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Hamstrings", synergists: "Gluteus Maximus,Adductor Magnus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Trapezius Middle,Rhomboids",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension",
    category: "strength", apparatus: "barbell", equipment: "Barbell",
    preparationInstructions: "Stand with feet hip-width apart, holding barbell at hip level with overhand grip.",
    executionInstructions: "Hinge at hips, pushing them back while lowering the bar along the legs. Keep back flat and slight bend in knees. Lower until hamstrings are fully stretched. Drive hips forward to return to standing.",
    comments: "Keep bar close to legs throughout. Do not round lower back.",
    difficulty: "intermediate", sports: "Football,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Barbell Deadlift",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Adductor Magnus,Hamstrings,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae,Trapezius Middle,Trapezius Upper,Levator Scapulae,Rhomboids",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "barbell", equipment: "Barbell",
    preparationInstructions: "With feet flat beneath bar, squat down and grasp bar with shoulder-width or slightly wider overhand or mixed grip.",
    executionInstructions: "Lift bar by extending hips and knees to full extension. Pull shoulders back at top if rounded. Return weights to floor by bending hips back while allowing knees to bend forward. Repeat.",
    comments: "Keep hips low, shoulders high, arms and back straight throughout. Keep bar close to body.",
    difficulty: "intermediate", sports: "Football,Track,Powerlifting", coneDrillLinks: "40-Yard Dash,L-Drill",
  },
  {
    name: "Barbell Lunge",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "unilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "barbell", equipment: "Barbell",
    preparationInstructions: "Position barbell on upper back. Stand with feet together.",
    executionInstructions: "Step forward with one leg, lowering rear knee toward floor. Keep torso upright. Push off front foot to return to start. Alternate legs.",
    comments: "Front knee should not extend past toes. Keep torso upright throughout.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer", coneDrillLinks: "5-10-5 Shuttle,Box Drill",
  },
  {
    name: "Dumbbell Bulgarian Split Squat",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "push", lateralPattern: "unilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells,Bench",
    preparationInstructions: "Stand facing away from bench, place rear foot on bench. Hold dumbbells at sides.",
    executionInstructions: "Lower body by bending front knee until rear knee nearly touches floor. Keep torso upright. Drive through front heel to return to start.",
    comments: "Excellent for addressing leg imbalances. Keep front knee tracking over toes.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "5-10-5 Shuttle,L-Drill",
  },
  {
    name: "Barbell Hip Thrust",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Adductor Magnus,Hamstrings",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis,Obliques",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension",
    category: "strength", apparatus: "barbell", equipment: "Barbell,Bench",
    preparationInstructions: "Sit with upper back against bench, barbell across hips. Feet flat on floor, hip-width apart.",
    executionInstructions: "Drive hips upward by extending hips until body forms straight line from shoulders to knees. Squeeze glutes at top. Lower with control.",
    comments: "Primary glute isolation movement. Key for sprint power and change of direction.",
    difficulty: "beginner", sports: "Football,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Leg Press",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "machine", equipment: "Leg Press Machine",
    preparationInstructions: "Sit in leg press machine with back flat against pad. Place feet shoulder-width on platform.",
    executionInstructions: "Lower platform by bending knees toward chest. Press platform back to near-full extension without locking knees.",
    comments: "Foot placement affects muscle emphasis. Higher = more glutes/hamstrings; lower = more quads.",
    difficulty: "beginner", sports: "Football,Basketball,Track", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Leg Curl (Lying)",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Hamstrings", synergists: "Gastrocnemius,Sartorius,Gracilis,Popliteus",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "Quadriceps",
    jointArticulations: "knee:flexion",
    category: "strength", apparatus: "machine", equipment: "Leg Curl Machine",
    preparationInstructions: "Lie face down on leg curl machine. Position pad just above heels.",
    executionInstructions: "Curl legs upward as far as possible without raising hips. Lower with control.",
    comments: "Isolated hamstring exercise. Pair with leg press for balanced quad/ham development.",
    difficulty: "beginner", sports: "Football,Track,Soccer", coneDrillLinks: "5-10-5 Shuttle",
  },
  {
    name: "Calf Raise (Standing)",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gastrocnemius", synergists: "Soleus,Flexor Hallucis Longus,Flexor Digitorum Longus,Tibialis Posterior,Peroneus Longus,Peroneus Brevis",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "Tibialis Anterior",
    jointArticulations: "ankle:plantarflexion",
    category: "strength", apparatus: "machine", equipment: "Calf Raise Machine or Step",
    preparationInstructions: "Stand on edge of step or calf raise machine with balls of feet on platform, heels hanging.",
    executionInstructions: "Raise heels as high as possible. Lower heels below platform level for full stretch.",
    comments: "Perform slowly for maximum muscle recruitment. Bent-knee version targets soleus more.",
    difficulty: "beginner", sports: "Football,Basketball,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  // ── UPPER BODY — Push ─────────────────────────────────────────────────────
  {
    name: "Barbell Bench Press",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Pectoralis Major Sternal", synergists: "Pectoralis Major Clavicular,Deltoid Anterior,Triceps Brachii",
    dynamicStabilizers: "Biceps Brachii Short Head", stabilizers: "Deltoid Posterior,Rotator Cuff",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:horizontal_adduction,elbow:extension",
    category: "strength", apparatus: "barbell", equipment: "Barbell,Bench,Rack",
    preparationInstructions: "Lie on bench, grip barbell slightly wider than shoulder-width. Unrack bar over chest.",
    executionInstructions: "Lower bar to mid-chest with elbows at ~75° from torso. Press bar back to full extension.",
    comments: "Keep feet flat on floor. Maintain natural arch in lower back. Do not bounce bar off chest.",
    difficulty: "intermediate", sports: "Football,Basketball", coneDrillLinks: "",
  },
  {
    name: "Dumbbell Shoulder Press",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Deltoid Anterior", synergists: "Deltoid Lateral,Supraspinatus,Triceps Brachii,Trapezius Middle,Trapezius Lower,Serratus Anterior",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:abduction,shoulder:flexion,elbow:extension",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells",
    preparationInstructions: "Sit on bench with back support. Hold dumbbells at shoulder height, palms forward.",
    executionInstructions: "Press dumbbells overhead until arms are fully extended. Lower with control to starting position.",
    comments: "Allows greater range of motion than barbell press. Keep core braced throughout.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball", coneDrillLinks: "",
  },
  {
    name: "Triceps Pushdown (Cable)",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Triceps Brachii", synergists: "Anconeus",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "Biceps Brachii,Brachialis",
    jointArticulations: "elbow:extension",
    category: "strength", apparatus: "cable", equipment: "Cable Machine",
    preparationInstructions: "Stand at cable machine with bar attachment at top. Grip bar with overhand grip, elbows at sides.",
    executionInstructions: "Push bar down until arms are fully extended. Return with control.",
    comments: "Keep elbows pinned to sides throughout movement.",
    difficulty: "beginner", sports: "Football,Basketball", coneDrillLinks: "",
  },
  // ── UPPER BODY — Pull ─────────────────────────────────────────────────────
  {
    name: "Pull-Up",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Latissimus Dorsi", synergists: "Brachialis,Brachioradialis,Biceps Brachii,Teres Major,Deltoid Posterior,Infraspinatus,Teres Minor,Rhomboids,Trapezius Lower,Trapezius Middle",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:adduction,shoulder:extension,elbow:flexion",
    category: "strength", apparatus: "bodyweight", equipment: "Pull-Up Bar",
    preparationInstructions: "Hang from pull-up bar with overhand grip slightly wider than shoulder-width.",
    executionInstructions: "Pull body up until chin clears bar. Lower with control to full arm extension.",
    comments: "Supinated grip (chin-up) increases biceps involvement. Wider grip increases lat stretch.",
    difficulty: "intermediate", sports: "Football,Basketball,Baseball,Track", coneDrillLinks: "",
  },
  {
    name: "Barbell Bent-Over Row",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Latissimus Dorsi", synergists: "Brachialis,Brachioradialis,Biceps Brachii,Teres Major,Deltoid Posterior,Infraspinatus,Teres Minor,Rhomboids,Trapezius Lower,Trapezius Middle",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Hamstrings,Gluteus Maximus",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:extension,shoulder:horizontal_abduction,elbow:flexion,scapula:retraction",
    category: "strength", apparatus: "barbell", equipment: "Barbell",
    preparationInstructions: "Stand with feet shoulder-width, hinge forward ~45°, grip barbell with overhand grip.",
    executionInstructions: "Pull bar to lower chest/upper abdomen. Squeeze shoulder blades together at top. Lower with control.",
    comments: "Keep back flat throughout. Avoid using momentum. Underhand grip shifts emphasis to biceps.",
    difficulty: "intermediate", sports: "Football,Baseball,Track", coneDrillLinks: "",
  },
  {
    name: "Dumbbell Bicep Curl",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Biceps Brachii", synergists: "Brachialis,Brachioradialis",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "Triceps Brachii",
    jointArticulations: "elbow:flexion,forearm:supination",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells",
    preparationInstructions: "Stand holding dumbbells at sides, palms facing forward.",
    executionInstructions: "Curl dumbbells up toward shoulders, supinating wrists. Lower with control.",
    comments: "Avoid swinging torso. Fully extend at bottom for complete range of motion.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball", coneDrillLinks: "",
  },
  // ── CORE ──────────────────────────────────────────────────────────────────
  {
    name: "Plank",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "static", lateralPattern: "bilateral",
    targetMuscles: "Rectus Abdominis", synergists: "Obliques,Transverse Abdominis",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Gluteus Maximus,Quadriceps,Deltoid Anterior",
    antagonistStabilizers: "",
    jointArticulations: "spine:isometric_stabilization",
    category: "strength", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Start in push-up position on forearms. Body forms straight line from head to heels.",
    executionInstructions: "Hold position, bracing core. Breathe normally. Maintain neutral spine.",
    comments: "Do not allow hips to sag or pike. Progress to weighted vest or plate on back.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track,Baseball", coneDrillLinks: "All drills",
  },
  {
    name: "Cable Woodchop (High to Low)",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "pull", lateralPattern: "unilateral",
    targetMuscles: "Obliques", synergists: "Rectus Abdominis,Transverse Abdominis,Gluteus Medius",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "spine:rotation,hip:flexion,shoulder:horizontal_adduction",
    category: "strength", apparatus: "cable", equipment: "Cable Machine",
    preparationInstructions: "Set cable at high position. Stand sideways, grip handle with both hands.",
    executionInstructions: "Pull cable diagonally across body from high to low, rotating torso. Control the return.",
    comments: "Rotational power is critical for all change-of-direction movements and sport performance.",
    difficulty: "intermediate", sports: "Football,Baseball,Soccer,Basketball", coneDrillLinks: "5-10-5 Shuttle,L-Drill,Box Drill",
  },
  {
    name: "Ab Wheel Rollout",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "static", lateralPattern: "bilateral",
    targetMuscles: "Rectus Abdominis", synergists: "Obliques,Transverse Abdominis,Latissimus Dorsi",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Deltoid Anterior,Triceps Brachii",
    antagonistStabilizers: "",
    jointArticulations: "spine:isometric_stabilization,shoulder:flexion",
    category: "strength", apparatus: "other", equipment: "Ab Wheel",
    preparationInstructions: "Kneel on floor, grip ab wheel with both hands directly under shoulders.",
    executionInstructions: "Roll wheel forward, extending body toward floor while maintaining rigid core. Roll back to start.",
    comments: "One of the most effective core exercises. Progress from partial to full rollout.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "All drills",
  },
  // ── POWER / PLYOMETRICS ───────────────────────────────────────────────────
  {
    name: "Power Clean",
    overallCategory: "weight_training", utility: "power", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Hamstrings,Soleus,Gastrocnemius,Deltoid Anterior,Supraspinatus,Trapezius Upper,Trapezius Middle",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion,shoulder:abduction,elbow:flexion",
    category: "power", apparatus: "barbell", equipment: "Barbell,Bumper Plates",
    preparationInstructions: "Set up in deadlift position with barbell at floor. Feet hip-width, overhand grip just outside legs.",
    executionInstructions: "Pull bar explosively by extending ankles, knees, and hips (triple extension). Shrug and pull bar up, rotating elbows forward to catch bar on front deltoids in quarter-squat position.",
    comments: "The power clean develops explosive triple extension — the foundation of all athletic power.",
    difficulty: "advanced", sports: "Football,Track,Basketball", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle,L-Drill",
  },
  {
    name: "Box Jump",
    overallCategory: "plyometrics", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Hamstrings,Gastrocnemius,Soleus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "power", apparatus: "bodyweight", equipment: "Plyometric Box",
    preparationInstructions: "Stand facing box at comfortable distance. Feet shoulder-width apart.",
    executionInstructions: "Dip into quarter-squat, swing arms back then explosively jump onto box, landing softly in quarter-squat. Step down and repeat.",
    comments: "Land softly to protect joints. Focus on maximal height and explosive hip extension.",
    difficulty: "intermediate", sports: "Football,Basketball,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Broad Jump",
    overallCategory: "plyometrics", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Hamstrings,Gastrocnemius,Soleus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "power", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Stand with feet shoulder-width, toes at start line.",
    executionInstructions: "Dip into quarter-squat, swing arms back then explosively jump forward as far as possible. Land softly on both feet.",
    comments: "NFL Combine test. Measures horizontal power output. Aim for 9+ feet for elite athletes.",
    difficulty: "intermediate", sports: "Football,Track,Basketball", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Lateral Bound",
    overallCategory: "plyometrics", utility: "power", mechanics: "compound", force: "push", lateralPattern: "unilateral",
    targetMuscles: "Gluteus Medius", synergists: "Gluteus Maximus,Quadriceps,Adductor Magnus",
    dynamicStabilizers: "Hamstrings", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "hip:abduction,hip:extension,knee:extension,ankle:plantarflexion",
    category: "power", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Stand on one foot, slight bend in knee.",
    executionInstructions: "Push off laterally, landing on opposite foot. Absorb landing and immediately bound back. Maintain balance on each landing.",
    comments: "Critical for lateral change of direction. Develops single-leg power and landing mechanics.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer,Hockey", coneDrillLinks: "5-10-5 Shuttle,L-Drill,Box Drill",
  },
  {
    name: "Depth Drop",
    overallCategory: "plyometrics", utility: "power", mechanics: "compound", force: "static", lateralPattern: "bilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Hamstrings,Gastrocnemius,Soleus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:flexion,knee:flexion,ankle:dorsiflexion",
    category: "power", apparatus: "bodyweight", equipment: "Plyometric Box",
    preparationInstructions: "Stand on box, toes at edge.",
    executionInstructions: "Step off box and land softly with both feet simultaneously, absorbing force through ankles, knees, and hips. Focus on landing mechanics.",
    comments: "Teaches proper landing mechanics. Prerequisite to depth jumps. Critical for injury prevention.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "5-10-5 Shuttle,L-Drill",
  },
  // ── SPEED & AGILITY ───────────────────────────────────────────────────────
  {
    name: "Sled Push",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Hamstrings,Gastrocnemius,Soleus,Deltoid Anterior,Triceps Brachii",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion,shoulder:flexion,elbow:extension",
    category: "speed", apparatus: "sled", equipment: "Sled,Weight Plates",
    preparationInstructions: "Load sled. Stand behind sled with hands on handles, body at 45° forward lean.",
    executionInstructions: "Drive sled forward with powerful leg drive. Maintain forward lean. Drive arms back and forth.",
    comments: "Directly transfers to acceleration mechanics. Use heavy loads for strength, light loads for speed.",
    difficulty: "intermediate", sports: "Football,Track,Soccer", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Resisted Sprint",
    overallCategory: "cardio", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Hamstrings,Gastrocnemius,Soleus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis,Obliques",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,hip:flexion,knee:extension,knee:flexion,ankle:plantarflexion",
    category: "speed", apparatus: "band", equipment: "Resistance Band or Sled Harness",
    preparationInstructions: "Attach resistance band or sled harness around waist. Partner or sled provides resistance.",
    executionInstructions: "Sprint at maximum effort for 10-40 yards against resistance. Focus on forward lean and powerful arm drive.",
    comments: "Overload sprint mechanics to develop acceleration power. Use 10-20% bodyweight resistance.",
    difficulty: "intermediate", sports: "Football,Track,Soccer,Basketball", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Cone Drill — 5-10-5 Shuttle",
    overallCategory: "cardio", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Hamstrings,Gastrocnemius,Adductor Magnus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion,hip:abduction,hip:adduction",
    category: "agility", apparatus: "other", equipment: "Cones",
    preparationInstructions: "Set 3 cones 5 yards apart in a line. Start at middle cone in 3-point stance.",
    executionInstructions: "Sprint 5 yards right, touch line. Sprint 10 yards left, touch line. Sprint 5 yards right through finish.",
    comments: "NFL Combine test. Measures lateral quickness and change of direction. Elite time: <4.2 seconds.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer", coneDrillLinks: "5-10-5 Shuttle",
  },
  {
    name: "Cone Drill — L-Drill (3-Cone)",
    overallCategory: "cardio", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Hamstrings,Gastrocnemius,Adductor Magnus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion,hip:rotation",
    category: "agility", apparatus: "other", equipment: "Cones",
    preparationInstructions: "Set 3 cones in an L-shape: 5 yards apart. Start at cone 1.",
    executionInstructions: "Sprint to cone 2, back to cone 1, to cone 2, around cone 2, to cone 3, around cone 3, back to cone 2 and finish.",
    comments: "NFL Combine test. Measures acceleration, deceleration, and cutting ability. Elite time: <6.5 seconds.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer", coneDrillLinks: "L-Drill",
  },
  // ── MOBILITY & STRETCH ────────────────────────────────────────────────────
  {
    name: "Hip Flexor Stretch (Kneeling)",
    overallCategory: "stretch", utility: "stretch", mechanics: "isolated", force: "static", lateralPattern: "unilateral",
    targetMuscles: "Iliopsoas", synergists: "Rectus Femoris",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,hip:hyperextension",
    category: "mobility", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Kneel on one knee, opposite foot forward in lunge position.",
    executionInstructions: "Shift hips forward, feeling stretch in front of rear hip. Hold 30-60 seconds. Switch sides.",
    comments: "Critical for athletes with tight hip flexors from prolonged sitting. Improves sprint mechanics.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track,Baseball", coneDrillLinks: "All drills",
  },
  {
    name: "Hamstring Stretch (Standing)",
    overallCategory: "stretch", utility: "stretch", mechanics: "isolated", force: "static", lateralPattern: "unilateral",
    targetMuscles: "Hamstrings", synergists: "Gastrocnemius",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "hip:flexion,knee:extension",
    category: "mobility", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Stand with one foot elevated on bench or step, leg straight.",
    executionInstructions: "Hinge forward at hip, keeping back flat, until stretch is felt in hamstring. Hold 30-60 seconds.",
    comments: "Keep back flat — do not round spine. Tight hamstrings are a major injury risk factor.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track,Baseball", coneDrillLinks: "All drills",
  },
  {
    name: "Thoracic Spine Rotation",
    overallCategory: "stretch", utility: "dynamic_stretch", mechanics: "isolated", force: "static", lateralPattern: "bilateral",
    targetMuscles: "Erector Spinae", synergists: "Obliques,Rhomboids",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "spine:rotation",
    category: "mobility", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Sit on floor in 90/90 hip position or kneel on all fours.",
    executionInstructions: "Place one hand behind head. Rotate thoracic spine, opening elbow toward ceiling. Return and repeat.",
    comments: "Thoracic mobility is critical for rotational sports and overhead movements.",
    difficulty: "beginner", sports: "Baseball,Football,Basketball,Soccer", coneDrillLinks: "All drills",
  },
  // ── CONDITIONING ──────────────────────────────────────────────────────────
  {
    name: "Kettlebell Swing",
    overallCategory: "kettlebell", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Hamstrings,Adductor Magnus,Erector Spinae,Quadriceps",
    dynamicStabilizers: "", stabilizers: "Rectus Abdominis,Obliques,Trapezius Middle,Rhomboids",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension",
    category: "conditioning", apparatus: "kettlebell", equipment: "Kettlebell",
    preparationInstructions: "Stand with feet slightly wider than hip-width, kettlebell on floor between feet.",
    executionInstructions: "Hinge at hip, grip kettlebell, hike it back between legs. Explosively drive hips forward, swinging kettlebell to chest height. Let it pendulum back and repeat.",
    comments: "Hip hinge — not a squat. Power comes from hip snap, not arm pull. Excellent for posterior chain conditioning.",
    difficulty: "intermediate", sports: "Football,Track,Soccer,Basketball", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Battle Ropes",
    overallCategory: "cardio", utility: "cardio", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Deltoid Anterior", synergists: "Biceps Brachii,Triceps Brachii,Trapezius,Rectus Abdominis,Obliques",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Gluteus Maximus,Quadriceps",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:flexion,shoulder:extension,elbow:flexion,elbow:extension",
    category: "conditioning", apparatus: "other", equipment: "Battle Ropes",
    preparationInstructions: "Stand in athletic stance holding one end of rope in each hand. Slight knee bend.",
    executionInstructions: "Alternately raise and lower arms creating waves in the rope. Maintain athletic stance throughout.",
    comments: "Excellent metabolic conditioning. Variations: alternating, simultaneous, lateral, circles.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "",
  },
  {
    name: "Medicine Ball Rotational Throw",
    overallCategory: "weight_training", utility: "power", mechanics: "compound", force: "push", lateralPattern: "unilateral",
    targetMuscles: "Obliques", synergists: "Rectus Abdominis,Gluteus Maximus,Pectoralis Major,Deltoid Anterior",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "spine:rotation,hip:rotation,shoulder:horizontal_adduction",
    category: "power", apparatus: "medicine_ball", equipment: "Medicine Ball,Wall",
    preparationInstructions: "Stand sideways to wall, 3-4 feet away. Hold medicine ball at hip.",
    executionInstructions: "Rotate away from wall, loading hips and core. Explosively rotate toward wall, throwing ball. Catch and repeat.",
    comments: "Develops rotational power critical for all throwing, hitting, and cutting movements.",
    difficulty: "intermediate", sports: "Baseball,Football,Basketball,Soccer", coneDrillLinks: "5-10-5 Shuttle,L-Drill",
  },
  // ── ADDITIONAL COMPOUND MOVEMENTS ─────────────────────────────────────────
  {
    name: "Barbell Front Squat",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae,Rectus Abdominis,Obliques",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "barbell", equipment: "Barbell,Squat Rack",
    preparationInstructions: "Position barbell on front deltoids in clean grip or crossed-arm position. Stand with shoulder-width stance.",
    executionInstructions: "Squat down keeping torso upright and elbows high. Descend until thighs are parallel. Drive up through heels.",
    comments: "More upright torso than back squat. Greater quad and core demand. Excellent for athletic development.",
    difficulty: "advanced", sports: "Football,Basketball,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle,L-Drill",
  },
  {
    name: "Single-Leg Romanian Deadlift",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "pull", lateralPattern: "unilateral",
    targetMuscles: "Hamstrings", synergists: "Gluteus Maximus,Adductor Magnus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Gluteus Medius,Tibialis Anterior",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbell or Kettlebell",
    preparationInstructions: "Stand on one leg holding dumbbell in opposite hand.",
    executionInstructions: "Hinge at hip, extending free leg behind while lowering dumbbell toward floor. Keep back flat. Return to standing.",
    comments: "Develops single-leg stability and hamstring strength. Critical for injury prevention and cutting mechanics.",
    difficulty: "intermediate", sports: "Football,Soccer,Track,Basketball", coneDrillLinks: "5-10-5 Shuttle,L-Drill,Box Drill",
  },
  {
    name: "Dumbbell Step-Up",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "push", lateralPattern: "unilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells,Box or Bench",
    preparationInstructions: "Stand facing box or bench holding dumbbells. Place one foot on box.",
    executionInstructions: "Drive through front heel to step up, bringing rear leg to box. Step back down. Alternate legs.",
    comments: "Excellent unilateral leg developer. Box height determines difficulty.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "5-10-5 Shuttle",
  },
  {
    name: "Glute-Ham Raise",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Hamstrings", synergists: "Gluteus Maximus,Gastrocnemius",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "Quadriceps",
    jointArticulations: "knee:flexion,hip:extension",
    category: "strength", apparatus: "machine", equipment: "GHR Machine",
    preparationInstructions: "Secure feet in GHR machine, knees on pad. Start in horizontal position.",
    executionInstructions: "Lower body toward floor by extending knees. Pull back up using hamstrings and glutes.",
    comments: "One of the most effective hamstring exercises. Develops eccentric hamstring strength critical for sprint speed.",
    difficulty: "advanced", sports: "Football,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Nordic Hamstring Curl",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Hamstrings", synergists: "Gastrocnemius",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Gluteus Maximus",
    antagonistStabilizers: "Quadriceps",
    jointArticulations: "knee:flexion",
    category: "strength", apparatus: "bodyweight", equipment: "Partner or Anchor",
    preparationInstructions: "Kneel with feet anchored. Body upright.",
    executionInstructions: "Slowly lower body toward floor by allowing knees to extend, resisting with hamstrings. Use hands to catch at bottom. Curl back up.",
    comments: "Research shows 50%+ reduction in hamstring injury risk. Essential for all sprint athletes.",
    difficulty: "advanced", sports: "Football,Soccer,Track,Basketball", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Trap Bar Deadlift",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Adductor Magnus,Hamstrings,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae,Trapezius Middle,Rhomboids",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "trap_bar", equipment: "Trap Bar,Weight Plates",
    preparationInstructions: "Stand inside trap bar, feet hip-width. Grip handles at sides.",
    executionInstructions: "Lift by extending hips and knees simultaneously. Keep back flat. Return with control.",
    comments: "More quad-dominant than straight bar deadlift. Lower back stress reduced. Excellent for athletes.",
    difficulty: "beginner", sports: "Football,Track,Basketball", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Incline Dumbbell Press",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Pectoralis Major Clavicular", synergists: "Deltoid Anterior,Triceps Brachii",
    dynamicStabilizers: "Biceps Brachii Short Head", stabilizers: "Deltoid Posterior,Rotator Cuff",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:horizontal_adduction,shoulder:flexion,elbow:extension",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells,Incline Bench",
    preparationInstructions: "Set bench to 30-45°. Lie back holding dumbbells at shoulder level.",
    executionInstructions: "Press dumbbells up and together until arms are extended. Lower with control.",
    comments: "Greater range of motion than barbell. Allows natural wrist rotation.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball", coneDrillLinks: "",
  },
  {
    name: "Cable Face Pull",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Deltoid Posterior", synergists: "Infraspinatus,Teres Minor,Rhomboids,Trapezius Middle",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:horizontal_abduction,shoulder:external_rotation,elbow:flexion",
    category: "strength", apparatus: "cable", equipment: "Cable Machine,Rope Attachment",
    preparationInstructions: "Set cable at face height with rope attachment. Stand facing machine.",
    executionInstructions: "Pull rope toward face, separating hands at end of movement. Externally rotate shoulders. Return with control.",
    comments: "Critical for shoulder health and posture. Counteracts internal rotation from pressing movements.",
    difficulty: "beginner", sports: "Football,Baseball,Basketball", coneDrillLinks: "",
  },
  {
    name: "Dumbbell Lateral Raise",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Deltoid Lateral", synergists: "Deltoid Anterior,Supraspinatus",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:abduction",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells",
    preparationInstructions: "Stand holding dumbbells at sides, slight bend in elbows.",
    executionInstructions: "Raise dumbbells to sides until parallel to floor. Lower with control.",
    comments: "Slight forward lean and internal rotation increases deltoid activation.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball", coneDrillLinks: "",
  },
  {
    name: "Seated Cable Row",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Latissimus Dorsi", synergists: "Brachialis,Brachioradialis,Biceps Brachii,Teres Major,Deltoid Posterior,Infraspinatus,Teres Minor,Rhomboids,Trapezius Lower,Trapezius Middle",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:extension,shoulder:horizontal_abduction,elbow:flexion,scapula:retraction",
    category: "strength", apparatus: "cable", equipment: "Cable Machine,Row Handle",
    preparationInstructions: "Sit at cable row machine, feet on platform, slight bend in knees. Grip handle.",
    executionInstructions: "Pull handle to lower abdomen, squeezing shoulder blades together. Return with control.",
    comments: "Keep torso upright. Avoid using momentum by swinging back.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball,Track", coneDrillLinks: "",
  },
  {
    name: "Barbell Overhead Press",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Deltoid Anterior", synergists: "Deltoid Lateral,Supraspinatus,Triceps Brachii,Trapezius Middle,Trapezius Lower,Serratus Anterior",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis,Obliques",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:abduction,shoulder:flexion,elbow:extension",
    category: "strength", apparatus: "barbell", equipment: "Barbell",
    preparationInstructions: "Stand holding barbell at shoulder height with overhand grip. Elbows slightly in front of bar.",
    executionInstructions: "Press bar overhead until arms are fully extended. Lower with control to starting position.",
    comments: "Standing version requires significant core stability. Excellent total-body strength builder.",
    difficulty: "intermediate", sports: "Football,Basketball,Baseball", coneDrillLinks: "",
  },
  {
    name: "Dumbbell Romanian Deadlift",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Hamstrings", synergists: "Gluteus Maximus,Adductor Magnus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Trapezius Middle,Rhomboids",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells",
    preparationInstructions: "Stand holding dumbbells at hip level, feet hip-width apart.",
    executionInstructions: "Hinge at hips, lowering dumbbells along legs. Keep back flat. Lower until hamstrings are stretched. Drive hips forward to return.",
    comments: "More natural wrist position than barbell. Excellent for beginners learning hip hinge.",
    difficulty: "beginner", sports: "Football,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Hanging Leg Raise",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Iliopsoas", synergists: "Rectus Abdominis,Tensor Fasciae Latae,Sartorius,Pectineus,Adductor Longus,Adductor Brevis",
    dynamicStabilizers: "", stabilizers: "Obliques,Quadratus Lumborum",
    antagonistStabilizers: "",
    jointArticulations: "hip:flexion,knee:flexion",
    category: "strength", apparatus: "bodyweight", equipment: "Pull-Up Bar",
    preparationInstructions: "Hang from pull-up bar with overhand grip, arms fully extended.",
    executionInstructions: "Raise legs by flexing hips and knees until thighs are parallel to floor. Lower with control.",
    comments: "Progress to straight-leg raises for greater difficulty. Avoid swinging.",
    difficulty: "intermediate", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "All drills",
  },
  {
    name: "Russian Twist",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Obliques", synergists: "Rectus Abdominis,Iliopsoas",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "spine:rotation",
    category: "strength", apparatus: "medicine_ball", equipment: "Medicine Ball or Plate",
    preparationInstructions: "Sit with knees bent, feet elevated or on floor. Hold weight at chest, torso at 45°.",
    executionInstructions: "Rotate torso side to side, touching weight to floor on each side.",
    comments: "Develops rotational core strength. Add weight or elevate feet to progress.",
    difficulty: "beginner", sports: "Baseball,Football,Basketball,Soccer", coneDrillLinks: "L-Drill,Box Drill",
  },
  {
    name: "Pallof Press",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "static", lateralPattern: "bilateral",
    targetMuscles: "Transverse Abdominis", synergists: "Obliques,Rectus Abdominis",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Gluteus Medius",
    antagonistStabilizers: "",
    jointArticulations: "spine:isometric_anti-rotation",
    category: "strength", apparatus: "cable", equipment: "Cable Machine",
    preparationInstructions: "Stand sideways to cable machine, cable at chest height. Hold handle with both hands at chest.",
    executionInstructions: "Press handle straight out from chest, resisting rotation. Hold briefly, return to chest.",
    comments: "Anti-rotation core exercise. Critical for all change-of-direction movements.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Baseball,Track", coneDrillLinks: "5-10-5 Shuttle,L-Drill,Box Drill",
  },
  {
    name: "Dumbbell Goblet Squat",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbell or Kettlebell",
    preparationInstructions: "Hold dumbbell vertically at chest level. Stand with feet shoulder-width, toes slightly out.",
    executionInstructions: "Squat down keeping chest up and elbows inside knees. Descend until thighs are parallel. Drive up through heels.",
    comments: "Excellent teaching tool for squat mechanics. Counterweight helps maintain upright torso.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "5-10-5 Shuttle,L-Drill",
  },
  {
    name: "Push-Up",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Pectoralis Major Sternal", synergists: "Pectoralis Major Clavicular,Deltoid Anterior,Triceps Brachii",
    dynamicStabilizers: "Biceps Brachii Short Head", stabilizers: "Rectus Abdominis,Obliques,Erector Spinae,Quadriceps",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:horizontal_adduction,elbow:extension",
    category: "strength", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Start in high plank position, hands slightly wider than shoulder-width.",
    executionInstructions: "Lower chest toward floor by bending elbows. Push back to full extension.",
    comments: "Maintain rigid body position throughout. Progress to weighted vest, rings, or plyometric variations.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball,Soccer,Track", coneDrillLinks: "",
  },
  {
    name: "Inverted Row",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Latissimus Dorsi", synergists: "Brachialis,Brachioradialis,Biceps Brachii,Teres Major,Deltoid Posterior,Rhomboids,Trapezius Middle",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis,Gluteus Maximus",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:extension,shoulder:horizontal_abduction,elbow:flexion",
    category: "strength", apparatus: "bodyweight", equipment: "Barbell in Rack or TRX",
    preparationInstructions: "Set barbell at waist height in rack. Hang below bar with overhand grip, body straight.",
    executionInstructions: "Pull chest to bar by retracting shoulder blades. Lower with control.",
    comments: "Regression from pull-up. Adjust body angle to change difficulty.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball,Track", coneDrillLinks: "",
  },
  {
    name: "Farmer's Walk",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "static", lateralPattern: "bilateral",
    targetMuscles: "Trapezius Upper", synergists: "Deltoid,Erector Spinae,Rectus Abdominis,Obliques,Quadriceps,Gluteus Maximus,Gastrocnemius",
    dynamicStabilizers: "", stabilizers: "Rotator Cuff,Forearm Flexors",
    antagonistStabilizers: "",
    jointArticulations: "spine:isometric_stabilization,hip:extension,knee:extension,ankle:plantarflexion",
    category: "conditioning", apparatus: "dumbbell", equipment: "Dumbbells,Kettlebells, or Farmer Handles",
    preparationInstructions: "Pick up heavy dumbbells or farmer handles at sides. Stand tall.",
    executionInstructions: "Walk for prescribed distance or time maintaining tall posture. Keep core braced and shoulders packed.",
    comments: "Develops grip strength, core stability, and total-body conditioning. Excellent for football linemen.",
    difficulty: "beginner", sports: "Football,Track,Basketball", coneDrillLinks: "All drills",
  },
  {
    name: "Vertical Jump",
    overallCategory: "plyometrics", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Hamstrings,Gastrocnemius,Soleus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae,Rectus Abdominis",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "power", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Stand with feet shoulder-width, arms at sides.",
    executionInstructions: "Dip into quarter-squat, swing arms back then explosively jump as high as possible. Land softly.",
    comments: "NFL Combine test. Elite: 40+ inches. Focus on maximal triple extension.",
    difficulty: "beginner", sports: "Football,Basketball,Track,Soccer", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Sumo Deadlift",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Quadriceps,Adductor Magnus,Hamstrings,Soleus",
    dynamicStabilizers: "Hamstrings,Gastrocnemius", stabilizers: "Erector Spinae,Trapezius Middle,Rhomboids",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion,hip:abduction",
    category: "strength", apparatus: "barbell", equipment: "Barbell",
    preparationInstructions: "Stand with wide stance, toes pointed out 45°. Grip bar inside legs with overhand grip.",
    executionInstructions: "Lift bar by extending hips and knees simultaneously. Keep back flat and chest up.",
    comments: "Wider stance reduces range of motion and lower back stress. Greater hip abductor involvement.",
    difficulty: "intermediate", sports: "Football,Track", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Dumbbell Chest Fly",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Pectoralis Major Sternal", synergists: "Pectoralis Major Clavicular,Biceps Brachii Short Head,Deltoid Anterior",
    dynamicStabilizers: "", stabilizers: "Deltoid Posterior,Rotator Cuff",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:horizontal_adduction",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells,Bench",
    preparationInstructions: "Lie on flat bench holding dumbbells above chest, slight bend in elbows.",
    executionInstructions: "Lower dumbbells in arc to sides until chest is stretched. Return in same arc.",
    comments: "Isolated pec stretch. Keep slight elbow bend throughout to protect joints.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball", coneDrillLinks: "",
  },
  {
    name: "Lat Pulldown",
    overallCategory: "weight_training", utility: "basic", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Latissimus Dorsi", synergists: "Brachialis,Brachioradialis,Biceps Brachii,Teres Major,Deltoid Posterior,Infraspinatus,Teres Minor,Rhomboids,Trapezius Lower,Trapezius Middle",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "",
    jointArticulations: "shoulder:adduction,shoulder:extension,elbow:flexion",
    category: "strength", apparatus: "cable", equipment: "Cable Machine,Lat Bar",
    preparationInstructions: "Sit at lat pulldown machine, grip bar wider than shoulder-width. Secure thighs under pad.",
    executionInstructions: "Pull bar to upper chest, leading with elbows. Lean back slightly. Return with control.",
    comments: "Regression from pull-up. Focus on pulling elbows down and back rather than pulling with arms.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball,Track", coneDrillLinks: "",
  },
  {
    name: "Dumbbell Hammer Curl",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Brachialis", synergists: "Biceps Brachii,Brachioradialis",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "Triceps Brachii",
    jointArticulations: "elbow:flexion",
    category: "strength", apparatus: "dumbbell", equipment: "Dumbbells",
    preparationInstructions: "Stand holding dumbbells at sides, palms facing each other (neutral grip).",
    executionInstructions: "Curl dumbbells up keeping neutral grip throughout. Lower with control.",
    comments: "Neutral grip emphasizes brachialis and brachioradialis. Excellent for forearm development.",
    difficulty: "beginner", sports: "Football,Basketball,Baseball", coneDrillLinks: "",
  },
  {
    name: "Skater Squat",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "push", lateralPattern: "unilateral",
    targetMuscles: "Quadriceps", synergists: "Gluteus Maximus,Adductor Magnus",
    dynamicStabilizers: "Hamstrings", stabilizers: "Gluteus Medius,Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension,knee:extension,ankle:plantarflexion",
    category: "strength", apparatus: "bodyweight", equipment: "None",
    preparationInstructions: "Stand on one leg, other leg extended behind. Arms extended forward for balance.",
    executionInstructions: "Squat down on one leg, lowering rear knee toward floor. Drive back up through standing leg.",
    comments: "Advanced single-leg squat variation. Excellent for athletic performance and injury prevention.",
    difficulty: "advanced", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "5-10-5 Shuttle,L-Drill,Box Drill",
  },
  {
    name: "Hip Abduction (Cable)",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "isolated", force: "push", lateralPattern: "unilateral",
    targetMuscles: "Gluteus Medius", synergists: "Gluteus Minimus,Tensor Fasciae Latae",
    dynamicStabilizers: "", stabilizers: "",
    antagonistStabilizers: "Adductor Longus,Adductor Brevis,Adductor Magnus",
    jointArticulations: "hip:abduction",
    category: "strength", apparatus: "cable", equipment: "Cable Machine,Ankle Cuff",
    preparationInstructions: "Attach ankle cuff to cable at floor level. Stand sideways to machine.",
    executionInstructions: "Raise working leg out to side against cable resistance. Lower with control.",
    comments: "Strengthens hip abductors critical for lateral movement and knee stability.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track", coneDrillLinks: "5-10-5 Shuttle,L-Drill",
  },
  {
    name: "Reverse Hyper",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Gluteus Maximus", synergists: "Hamstrings,Erector Spinae",
    dynamicStabilizers: "", stabilizers: "Rectus Abdominis,Obliques",
    antagonistStabilizers: "",
    jointArticulations: "hip:extension",
    category: "strength", apparatus: "machine", equipment: "Reverse Hyper Machine",
    preparationInstructions: "Lie face down on reverse hyper machine, hips at edge, legs hanging.",
    executionInstructions: "Swing legs up by extending hips. Lower with control.",
    comments: "Decompresses lumbar spine while strengthening posterior chain. Excellent for back health.",
    difficulty: "intermediate", sports: "Football,Track,Soccer", coneDrillLinks: "40-Yard Dash",
  },
  {
    name: "Barbell Good Morning",
    overallCategory: "weight_training", utility: "auxiliary", mechanics: "compound", force: "pull", lateralPattern: "bilateral",
    targetMuscles: "Hamstrings", synergists: "Gluteus Maximus,Adductor Magnus",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "Rectus Abdominis,Obliques",
    jointArticulations: "hip:extension",
    category: "strength", apparatus: "barbell", equipment: "Barbell",
    preparationInstructions: "Position barbell on upper back. Stand with feet shoulder-width, slight knee bend.",
    executionInstructions: "Hinge at hips, lowering torso until parallel to floor. Return to standing by extending hips.",
    comments: "Develops posterior chain strength. Keep back flat and knees slightly bent throughout.",
    difficulty: "intermediate", sports: "Football,Track,Soccer", coneDrillLinks: "40-Yard Dash,5-10-5 Shuttle",
  },
  {
    name: "Medicine Ball Slam",
    overallCategory: "weight_training", utility: "power", mechanics: "compound", force: "push", lateralPattern: "bilateral",
    targetMuscles: "Rectus Abdominis", synergists: "Latissimus Dorsi,Deltoid Anterior,Obliques,Gluteus Maximus,Quadriceps",
    dynamicStabilizers: "", stabilizers: "Erector Spinae",
    antagonistStabilizers: "",
    jointArticulations: "spine:flexion,shoulder:flexion,shoulder:extension,hip:flexion,hip:extension",
    category: "power", apparatus: "medicine_ball", equipment: "Medicine Ball",
    preparationInstructions: "Stand with feet shoulder-width, hold medicine ball overhead.",
    executionInstructions: "Forcefully slam ball into floor with maximum effort. Catch on bounce or pick up and repeat.",
    comments: "Full-body explosive movement. Excellent for developing power and conditioning simultaneously.",
    difficulty: "beginner", sports: "Football,Basketball,Soccer,Track,Baseball", coneDrillLinks: "All drills",
  },
];

// ─── Router ───────────────────────────────────────────────────────────────────

export const strengthRouter = router({
  // ── EXERCISES ─────────────────────────────────────────────────────────────

  listExercises: publicProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(100).default(20),
      search: z.string().optional(),
      overallCategory: z.string().optional(),
      utility: z.string().optional(),
      mechanics: z.string().optional(),
      force: z.string().optional(),
      lateralPattern: z.string().optional(),
      category: z.string().optional(),
      apparatus: z.string().optional(),
      difficulty: z.string().optional(),
      sport: z.string().optional(),
      targetMuscle: z.string().optional(),
      myOnly: z.boolean().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const offset = (input.page - 1) * input.limit;

      // Seed exercises on first request if empty
      const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(exercises);
      if (count === 0) {
        for (const ex of SEED_EXERCISES) {
          await db.insert(exercises).values({
            ...ex,
            userOpenId: null,
            isSeeded: "yes",
            isPublic: "yes",
          } as any).catch(() => {});
        }
      }

      let query = db.select().from(exercises).$dynamic();

      const conditions = [];
      if (input.search) {
        conditions.push(or(
          like(exercises.name, `%${input.search}%`),
          like(exercises.targetMuscles, `%${input.search}%`),
          like(exercises.synergists, `%${input.search}%`),
        ));
      }
      if (input.overallCategory) conditions.push(eq(exercises.overallCategory, input.overallCategory));
      if (input.utility) conditions.push(eq(exercises.utility, input.utility));
      if (input.mechanics) conditions.push(eq(exercises.mechanics, input.mechanics));
      if (input.force) conditions.push(eq(exercises.force, input.force));
      if (input.lateralPattern) conditions.push(eq(exercises.lateralPattern, input.lateralPattern));
      if (input.category) conditions.push(eq(exercises.category, input.category));
      if (input.apparatus) conditions.push(eq(exercises.apparatus, input.apparatus));
      if (input.difficulty) conditions.push(eq(exercises.difficulty, input.difficulty as any));
      if (input.sport) conditions.push(like(exercises.sports, `%${input.sport}%`));
      if (input.targetMuscle) conditions.push(like(exercises.targetMuscles, `%${input.targetMuscle}%`));
      if (input.myOnly && ctx.user) conditions.push(eq(exercises.userOpenId, ctx.user.openId));

      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }

      const rows = await (query as any).orderBy(desc(exercises.createdAt)).limit(input.limit).offset(offset);
      const [{ total }] = await db.select({ total: sql<number>`count(*)` }).from(exercises).where(conditions.length > 0 ? and(...conditions) : undefined as any);

      return { exercises: rows, total, page: input.page, limit: input.limit };
    }),

  getExercise: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [ex] = await db.select().from(exercises).where(eq(exercises.id, input.id));
      if (!ex) throw new TRPCError({ code: "NOT_FOUND", message: "Exercise not found" });
      return ex;
    }),

  createExercise: protectedProcedure
    .input(ExerciseCreateSchema)
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [result] = await db.insert(exercises).values({
        ...input,
        userOpenId: ctx.user.openId,
        isSeeded: "no",
        videoUrl: input.videoUrl || null,
        comments: input.comments || null,
      } as any);
      return { id: (result as any).insertId };
    }),

  updateExercise: protectedProcedure
    .input(ExerciseCreateSchema.extend({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [ex] = await db.select().from(exercises).where(eq(exercises.id, input.id));
      if (!ex) throw new TRPCError({ code: "NOT_FOUND" });
      if (ex.userOpenId !== ctx.user.openId && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const { id, ...data } = input;
      await db.update(exercises).set({ ...data, videoUrl: data.videoUrl || null, comments: data.comments || null } as any).where(eq(exercises.id, id));
      return { success: true };
    }),

  deleteExercise: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [ex] = await db.select().from(exercises).where(eq(exercises.id, input.id));
      if (!ex) throw new TRPCError({ code: "NOT_FOUND" });
      if (ex.userOpenId !== ctx.user.openId && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await db.delete(exercises).where(eq(exercises.id, input.id));
      return { success: true };
    }),

  // ── WORKOUTS ──────────────────────────────────────────────────────────────

  listWorkouts: publicProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(50).default(12),
      search: z.string().optional(),
      sport: z.string().optional(),
      difficulty: z.string().optional(),
      myOnly: z.boolean().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const offset = (input.page - 1) * input.limit;

      const conditions = [eq(workouts.isPublic, "yes")];
      if (input.myOnly && ctx.user) {
        conditions.length = 0;
        conditions.push(eq(workouts.userOpenId, ctx.user.openId));
      }
      if (input.search) conditions.push(like(workouts.title, `%${input.search}%`));
      if (input.sport) conditions.push(eq(workouts.sport, input.sport));
      if (input.difficulty) conditions.push(eq(workouts.difficulty, input.difficulty as any));

      const rows = await db.select().from(workouts).where(and(...conditions)).orderBy(desc(workouts.createdAt)).limit(input.limit).offset(offset);
      const [{ total }] = await db.select({ total: sql<number>`count(*)` }).from(workouts).where(and(...conditions));

      // If user is logged in, attach liked status
      let likedIds: number[] = [];
      if (ctx.user) {
        const likes = await db.select().from(workoutLikes).where(eq(workoutLikes.userOpenId, ctx.user.openId));
        likedIds = likes.map(l => l.workoutId);
      }

      return {
        workouts: rows.map(w => ({
          ...w,
          exercisesJson: w.exercisesJson || "[]",
          isLiked: likedIds.includes(w.id),
        })),
        total,
        page: input.page,
        limit: input.limit,
      };
    }),

  getWorkout: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [w] = await db.select().from(workouts).where(eq(workouts.id, input.id));
      if (!w) throw new TRPCError({ code: "NOT_FOUND" });
      let isLiked = false;
      if (ctx.user) {
        const [like] = await db.select().from(workoutLikes).where(and(eq(workoutLikes.userOpenId, ctx.user.openId), eq(workoutLikes.workoutId, input.id)));
        isLiked = !!like;
      }
      return { ...w, exercisesJson: w.exercisesJson || "[]", isLiked };
    }),

  createWorkout: protectedProcedure
    .input(WorkoutCreateSchema)
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const { exercises: exList, ...rest } = input;
      const [result] = await db.insert(workouts).values({
        ...rest,
        userOpenId: ctx.user.openId,
        exercisesJson: JSON.stringify(exList),
        sport: rest.sport || null,
        durationMinutes: rest.durationMinutes || null,
      } as any);
      return { id: (result as any).insertId };
    }),

  updateWorkout: protectedProcedure
    .input(WorkoutCreateSchema.extend({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [w] = await db.select().from(workouts).where(eq(workouts.id, input.id));
      if (!w) throw new TRPCError({ code: "NOT_FOUND" });
      if (w.userOpenId !== ctx.user.openId && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const { id, exercises: exList, ...rest } = input;
      await db.update(workouts).set({ ...rest, exercisesJson: JSON.stringify(exList), sport: rest.sport || null, durationMinutes: rest.durationMinutes || null } as any).where(eq(workouts.id, id));
      return { success: true };
    }),

  deleteWorkout: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [w] = await db.select().from(workouts).where(eq(workouts.id, input.id));
      if (!w) throw new TRPCError({ code: "NOT_FOUND" });
      if (w.userOpenId !== ctx.user.openId && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      await db.delete(workoutLikes).where(eq(workoutLikes.workoutId, input.id));
      await db.delete(workouts).where(eq(workouts.id, input.id));
      return { success: true };
    }),

  likeWorkout: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [existing] = await db.select().from(workoutLikes).where(and(eq(workoutLikes.userOpenId, ctx.user.openId), eq(workoutLikes.workoutId, input.id)));
      if (existing) {
        await db.delete(workoutLikes).where(and(eq(workoutLikes.userOpenId, ctx.user.openId), eq(workoutLikes.workoutId, input.id)));
        await db.update(workouts).set({ likeCount: sql`GREATEST(likeCount - 1, 0)` }).where(eq(workouts.id, input.id));
        return { liked: false };
      } else {
        await db.insert(workoutLikes).values({ userOpenId: ctx.user.openId, workoutId: input.id });
        await db.update(workouts).set({ likeCount: sql`likeCount + 1` }).where(eq(workouts.id, input.id));
        return { liked: true };
      }
    }),

  // ── PROGRAMS ──────────────────────────────────────────────────────────────

  listPrograms: publicProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(50).default(12),
      search: z.string().optional(),
      sport: z.string().optional(),
      level: z.string().optional(),
      myOnly: z.boolean().optional(),
      savedOnly: z.boolean().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const offset = (input.page - 1) * input.limit;

      let savedIds: number[] = [];
      if ((input.savedOnly || true) && ctx.user) {
        const saved = await db.select().from(savedPrograms).where(eq(savedPrograms.userOpenId, ctx.user.openId));
        savedIds = saved.map(s => s.programId);
      }

      const conditions = [eq(programs.isPublic, "yes")];
      if (input.myOnly && ctx.user) {
        conditions.length = 0;
        conditions.push(eq(programs.userOpenId, ctx.user.openId));
      }
      if (input.savedOnly && ctx.user) {
        conditions.length = 0;
        if (savedIds.length === 0) return { programs: [], total: 0, page: input.page, limit: input.limit };
        conditions.push(sql`id IN (${savedIds.join(",")})`);
      }
      if (input.search) conditions.push(like(programs.title, `%${input.search}%`));
      if (input.sport) conditions.push(eq(programs.sport, input.sport));
      if (input.level) conditions.push(eq(programs.level, input.level as any));

      const rows = await db.select().from(programs).where(and(...conditions)).orderBy(desc(programs.createdAt)).limit(input.limit).offset(offset);
      const [{ total }] = await db.select({ total: sql<number>`count(*)` }).from(programs).where(and(...conditions));

      return {
        programs: rows.map(p => ({
          ...p,
          weeksJson: p.weeksJson || "[]",
          isSaved: savedIds.includes(p.id),
        })),
        total,
        page: input.page,
        limit: input.limit,
      };
    }),

  getProgram: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [p] = await db.select().from(programs).where(eq(programs.id, input.id));
      if (!p) throw new TRPCError({ code: "NOT_FOUND" });
      let isSaved = false;
      if (ctx.user) {
        const [saved] = await db.select().from(savedPrograms).where(and(eq(savedPrograms.userOpenId, ctx.user.openId), eq(savedPrograms.programId, input.id)));
        isSaved = !!saved;
      }
      return { ...p, weeksJson: p.weeksJson || "[]", isSaved };
    }),

  createProgram: protectedProcedure
    .input(ProgramCreateSchema)
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const { weeks, ...rest } = input;
      const [result] = await db.insert(programs).values({
        ...rest,
        userOpenId: ctx.user.openId,
        weeksJson: JSON.stringify(weeks),
        sport: rest.sport || null,
      } as any);
      return { id: (result as any).insertId };
    }),

  updateProgram: protectedProcedure
    .input(ProgramCreateSchema.extend({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [p] = await db.select().from(programs).where(eq(programs.id, input.id));
      if (!p) throw new TRPCError({ code: "NOT_FOUND" });
      if (p.userOpenId !== ctx.user.openId && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const { id, weeks, ...rest } = input;
      await db.update(programs).set({ ...rest, weeksJson: JSON.stringify(weeks), sport: rest.sport || null } as any).where(eq(programs.id, id));
      return { success: true };
    }),

  deleteProgram: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [p] = await db.select().from(programs).where(eq(programs.id, input.id));
      if (!p) throw new TRPCError({ code: "NOT_FOUND" });
      if (p.userOpenId !== ctx.user.openId && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      await db.delete(savedPrograms).where(eq(savedPrograms.programId, input.id));
      await db.delete(programs).where(eq(programs.id, input.id));
      return { success: true };
    }),

  saveProgram: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await db.insert(savedPrograms).values({ userOpenId: ctx.user.openId, programId: input.id }).catch(() => {});
      return { saved: true };
    }),

  unsaveProgram: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await db.delete(savedPrograms).where(and(eq(savedPrograms.userOpenId, ctx.user.openId), eq(savedPrograms.programId, input.id)));
      return { saved: false };
    }),

  getSavedPrograms: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    const saved = await db.select().from(savedPrograms).where(eq(savedPrograms.userOpenId, ctx.user.openId));
    return saved.map(s => s.programId);
  }),
});
