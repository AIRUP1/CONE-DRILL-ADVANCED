/**
 * Camps Router — Live Camp & Mega Camp Locations
 *
 * Procedures:
 *   listCamps          – public, paginated list with filters + geo search
 *   getCamp            – public, get single camp by id
 *   createCamp         – protected, create a new camp
 *   updateCamp         – protected, update own camp (admin can update any)
 *   deleteCamp         – protected, delete own camp (admin can delete any)
 *   registerForCamp    – protected, register current user for a camp
 *   unregisterFromCamp – protected, cancel registration
 *   getMyRegistrations – protected, list camps the user registered for
 *   getMyCamps         – protected, list camps the user posted
 *   featureCamp        – admin, toggle isFeatured on a camp
 *   getFeaturedCamps   – public, list featured camps
 *   getCampRegistrants – protected (organizer/admin), list registrants for a camp
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { camps, campRegistrations } from "../drizzle/schema";

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_CAMPS = [
  {
    title: "Elite Speed & Agility Mega Camp",
    campType: "mega_camp" as const,
    sport: "Football",
    organizerName: "ConeDrill Elite Training",
    description: "The premier multi-sport mega camp featuring NFL-caliber coaches. Athletes will be evaluated in 40-yard dash, 5-10-5 shuttle, vertical jump, and position-specific drills. College coaches in attendance.",
    address: "1 AT&T Way",
    city: "Arlington",
    state: "TX",
    zipCode: "76011",
    latitude: "32.7473",
    longitude: "-97.0945",
    startDate: "2026-07-12",
    endDate: "2026-07-13",
    startTime: "8:00 AM",
    endTime: "5:00 PM",
    price: "$149",
    maxParticipants: 300,
    currentParticipants: 187,
    ageGroup: "14-22",
    skillLevel: "all_levels" as const,
    amenities: "Film room, weight room, nutrition station, college coach Q&A",
    contactEmail: "camps@conedrill.com",
    isPublic: "yes" as const,
    isFeatured: "yes" as const,
    status: "upcoming" as const,
  },
  {
    title: "Southeast Combine Showcase",
    campType: "combine" as const,
    sport: "Football",
    organizerName: "Southeast Recruiting Network",
    description: "Official combine-style evaluation for high school athletes. Scouts from 15+ SEC and ACC programs will be evaluating. Full athletic testing and position drills.",
    address: "100 Georgia Dome Dr NW",
    city: "Atlanta",
    state: "GA",
    zipCode: "30313",
    latitude: "33.7573",
    longitude: "-84.4008",
    startDate: "2026-07-19",
    endDate: "2026-07-19",
    startTime: "9:00 AM",
    endTime: "4:00 PM",
    price: "$95",
    maxParticipants: 150,
    currentParticipants: 89,
    ageGroup: "15-18",
    skillLevel: "advanced" as const,
    amenities: "Professional timing system, film review, recruiting profile creation",
    contactEmail: "info@serecruiting.com",
    isPublic: "yes" as const,
    isFeatured: "yes" as const,
    status: "upcoming" as const,
  },
  {
    title: "West Coast Speed Lab",
    campType: "live_camp" as const,
    sport: "Football",
    organizerName: "Pacific Speed Academy",
    description: "Intensive 2-day speed and agility training camp. Focus on cone drills, change-of-direction mechanics, and first-step quickness. Limited to 40 athletes for maximum coaching attention.",
    address: "1000 Chopper Circle",
    city: "Inglewood",
    state: "CA",
    zipCode: "90301",
    latitude: "33.9535",
    longitude: "-118.3392",
    startDate: "2026-07-26",
    endDate: "2026-07-27",
    startTime: "7:30 AM",
    endTime: "3:00 PM",
    price: "$199",
    maxParticipants: 40,
    currentParticipants: 28,
    ageGroup: "13-21",
    skillLevel: "intermediate" as const,
    amenities: "Video analysis, personalized drill plan, ConeDrill Pro subscription included",
    contactEmail: "info@pacificspeed.com",
    isPublic: "yes" as const,
    isFeatured: "no" as const,
    status: "upcoming" as const,
  },
  {
    title: "Midwest Basketball Skills Clinic",
    campType: "clinic" as const,
    sport: "Basketball",
    organizerName: "Midwest Hoops Academy",
    description: "Full-day basketball skills clinic covering ball handling, footwork, defensive slides, and agility. Cone drill integration for on-court movement training.",
    address: "1901 W Madison St",
    city: "Chicago",
    state: "IL",
    zipCode: "60612",
    latitude: "41.8807",
    longitude: "-87.6742",
    startDate: "2026-08-02",
    endDate: "2026-08-02",
    startTime: "10:00 AM",
    endTime: "6:00 PM",
    price: "$75",
    maxParticipants: 80,
    currentParticipants: 45,
    ageGroup: "12-20",
    skillLevel: "all_levels" as const,
    amenities: "Court access, equipment provided, lunch included",
    contactEmail: "clinics@midwesthoops.com",
    isPublic: "yes" as const,
    isFeatured: "no" as const,
    status: "upcoming" as const,
  },
  {
    title: "NYC Soccer Showcase Tryout",
    campType: "tryout" as const,
    sport: "Soccer",
    organizerName: "NY Metro Soccer League",
    description: "Open tryout for the NY Metro Select travel team. Scouts evaluating speed, technical skills, and game IQ. Cone drill agility testing included in evaluation.",
    address: "1 MetLife Stadium Dr",
    city: "East Rutherford",
    state: "NJ",
    zipCode: "07073",
    latitude: "40.8135",
    longitude: "-74.0745",
    startDate: "2026-08-08",
    endDate: "2026-08-09",
    startTime: "8:00 AM",
    endTime: "2:00 PM",
    price: "Free",
    maxParticipants: 120,
    currentParticipants: 67,
    ageGroup: "14-19",
    skillLevel: "advanced" as const,
    amenities: "Professional field, equipment provided, immediate feedback session",
    contactEmail: "tryouts@nymetrosoccer.com",
    isPublic: "yes" as const,
    isFeatured: "no" as const,
    status: "upcoming" as const,
  },
];

// ─── Haversine Distance (miles) ───────────────────────────────────────────────
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8; // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Router ───────────────────────────────────────────────────────────────────
export const campsRouter = router({

  // ── List Camps ──────────────────────────────────────────────────────────────
  listCamps: publicProcedure
    .input(z.object({
      page: z.number().int().min(1).default(1),
      limit: z.number().int().min(1).max(50).default(20),
      search: z.string().optional(),
      sport: z.string().optional(),
      campType: z.enum(["live_camp", "mega_camp", "combine", "showcase", "clinic", "tryout", "open_gym"]).optional(),
      state: z.string().optional(),
      skillLevel: z.enum(["all_levels", "beginner", "intermediate", "advanced", "elite"]).optional(),
      status: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).optional(),
      startDateFrom: z.string().optional(),
      startDateTo: z.string().optional(),
      // Geo search
      lat: z.number().optional(),
      lng: z.number().optional(),
      radiusMiles: z.number().min(1).max(500).default(50),
      featuredOnly: z.boolean().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      // Seed on first request if empty
      const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(camps);
      if (count === 0) {
        for (const camp of SEED_CAMPS) {
          await db.insert(camps).values(camp as any).catch(() => {});
        }
      }

      const offset = (input.page - 1) * input.limit;
      const conditions = [eq(camps.isPublic, "yes")];

      if (input.search) {
        conditions.push(or(
          like(camps.title, `%${input.search}%`),
          like(camps.city, `%${input.search}%`),
          like(camps.state, `%${input.search}%`),
          like(camps.organizerName, `%${input.search}%`),
          like(camps.description, `%${input.search}%`),
        ) as any);
      }
      if (input.sport) conditions.push(eq(camps.sport, input.sport));
      if (input.campType) conditions.push(eq(camps.campType, input.campType));
      if (input.state) conditions.push(eq(camps.state, input.state));
      if (input.skillLevel) conditions.push(eq(camps.skillLevel, input.skillLevel));
      if (input.status) conditions.push(eq(camps.status, input.status));
      if (input.featuredOnly) conditions.push(eq(camps.isFeatured, "yes"));
      if (input.startDateFrom) conditions.push(sql`startDate >= ${input.startDateFrom}` as any);
      if (input.startDateTo) conditions.push(sql`startDate <= ${input.startDateTo}` as any);

      let allCamps = await db.select().from(camps)
        .where(and(...conditions))
        .orderBy(desc(camps.isFeatured), camps.startDate)
        .limit(input.lat && input.lng ? 500 : input.limit)
        .offset(input.lat && input.lng ? 0 : offset);

      // Apply geo filter client-side if lat/lng provided
      if (input.lat && input.lng) {
        allCamps = allCamps.filter(c => {
          if (!c.latitude || !c.longitude) return false;
          const dist = haversineDistance(input.lat!, input.lng!, parseFloat(c.latitude), parseFloat(c.longitude));
          return dist <= input.radiusMiles;
        });
        // Paginate after geo filter
        allCamps = allCamps.slice(offset, offset + input.limit);
      }

      const [{ total }] = await db.select({ total: sql<number>`count(*)` }).from(camps).where(and(...conditions));

      return { camps: allCamps, total, page: input.page, limit: input.limit };
    }),

  // ── Get Single Camp ─────────────────────────────────────────────────────────
  getCamp: publicProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [camp] = await db.select().from(camps).where(eq(camps.id, input.id));
      if (!camp) throw new TRPCError({ code: "NOT_FOUND", message: "Camp not found" });
      return camp;
    }),

  // ── Get Featured Camps ──────────────────────────────────────────────────────
  getFeaturedCamps: publicProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      return db.select().from(camps)
        .where(and(eq(camps.isFeatured, "yes"), eq(camps.isPublic, "yes"), eq(camps.status, "upcoming")))
        .orderBy(camps.startDate)
        .limit(6);
    }),

  // ── Create Camp ─────────────────────────────────────────────────────────────
  createCamp: protectedProcedure
    .input(z.object({
      title: z.string().min(3).max(200),
      campType: z.enum(["live_camp", "mega_camp", "combine", "showcase", "clinic", "tryout", "open_gym"]),
      sport: z.string().min(1).max(100),
      description: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      startTime: z.string().optional(),
      endTime: z.string().optional(),
      price: z.string().optional(),
      maxParticipants: z.number().int().min(1).optional(),
      ageGroup: z.string().optional(),
      skillLevel: z.enum(["all_levels", "beginner", "intermediate", "advanced", "elite"]).optional(),
      amenities: z.string().optional(),
      imageUrl: z.string().url().optional().or(z.literal("")),
      websiteUrl: z.string().url().optional().or(z.literal("")),
      contactEmail: z.string().email().optional().or(z.literal("")),
      contactPhone: z.string().optional(),
      isPublic: z.enum(["yes", "no"]).default("yes"),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const result = await db.insert(camps).values({
        ...input,
        organizerOpenId: ctx.user.openId,
        organizerName: ctx.user.name || "Anonymous",
        currentParticipants: 0,
        isFeatured: "no",
        status: "upcoming",
      } as any);
      const [newCamp] = await db.select().from(camps).where(eq(camps.id, (result as any).insertId));
      return newCamp;
    }),

  // ── Update Camp ─────────────────────────────────────────────────────────────
  updateCamp: protectedProcedure
    .input(z.object({
      id: z.number().int(),
      title: z.string().min(3).max(200).optional(),
      campType: z.enum(["live_camp", "mega_camp", "combine", "showcase", "clinic", "tryout", "open_gym"]).optional(),
      sport: z.string().optional(),
      description: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      startTime: z.string().optional(),
      endTime: z.string().optional(),
      price: z.string().optional(),
      maxParticipants: z.number().int().min(1).optional(),
      ageGroup: z.string().optional(),
      skillLevel: z.enum(["all_levels", "beginner", "intermediate", "advanced", "elite"]).optional(),
      amenities: z.string().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      contactEmail: z.string().optional(),
      contactPhone: z.string().optional(),
      isPublic: z.enum(["yes", "no"]).optional(),
      status: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [existing] = await db.select().from(camps).where(eq(camps.id, input.id));
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "Camp not found" });
      if (existing.organizerOpenId !== ctx.user.openId && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You can only edit your own camps" });
      }
      const { id, ...updates } = input;
      await db.update(camps).set({ ...updates, updatedAt: new Date() } as any).where(eq(camps.id, id));
      const [updated] = await db.select().from(camps).where(eq(camps.id, id));
      return updated;
    }),

  // ── Delete Camp ─────────────────────────────────────────────────────────────
  deleteCamp: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [existing] = await db.select().from(camps).where(eq(camps.id, input.id));
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "Camp not found" });
      if (existing.organizerOpenId !== ctx.user.openId && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You can only delete your own camps" });
      }
      await db.delete(campRegistrations).where(eq(campRegistrations.campId, input.id));
      await db.delete(camps).where(eq(camps.id, input.id));
      return { success: true };
    }),

  // ── Register for Camp ────────────────────────────────────────────────────────
  registerForCamp: protectedProcedure
    .input(z.object({
      campId: z.number().int(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [camp] = await db.select().from(camps).where(eq(camps.id, input.campId));
      if (!camp) throw new TRPCError({ code: "NOT_FOUND", message: "Camp not found" });
      if (camp.status === "cancelled" || camp.status === "completed") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This camp is no longer accepting registrations" });
      }

      // Check if already registered
      const [existing] = await db.select().from(campRegistrations)
        .where(and(
          eq(campRegistrations.campId, input.campId),
          eq(campRegistrations.userOpenId, ctx.user.openId),
        ));
      if (existing && existing.status !== "cancelled") {
        throw new TRPCError({ code: "CONFLICT", message: "You are already registered for this camp" });
      }

      // Determine status (waitlist if full)
      const isFull = camp.maxParticipants !== null &&
        (camp.currentParticipants || 0) >= camp.maxParticipants;
      const regStatus = isFull ? "waitlisted" : "confirmed";

      if (existing) {
        // Re-register (was cancelled)
        await db.update(campRegistrations)
          .set({ status: regStatus, notes: input.notes || null, registeredAt: new Date() })
          .where(eq(campRegistrations.id, existing.id));
      } else {
        await db.insert(campRegistrations).values({
          campId: input.campId,
          userOpenId: ctx.user.openId,
          userName: ctx.user.name || null,
          userEmail: ctx.user.email || null,
          status: regStatus,
          notes: input.notes || null,
        } as any);
      }

      if (!isFull) {
        await db.update(camps)
          .set({ currentParticipants: sql`currentParticipants + 1` })
          .where(eq(camps.id, input.campId));
      }

      return { success: true, status: regStatus };
    }),

  // ── Unregister from Camp ─────────────────────────────────────────────────────
  unregisterFromCamp: protectedProcedure
    .input(z.object({ campId: z.number().int() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const [reg] = await db.select().from(campRegistrations)
        .where(and(
          eq(campRegistrations.campId, input.campId),
          eq(campRegistrations.userOpenId, ctx.user.openId),
        ));
      if (!reg || reg.status === "cancelled") {
        throw new TRPCError({ code: "NOT_FOUND", message: "Registration not found" });
      }

      await db.update(campRegistrations)
        .set({ status: "cancelled" })
        .where(eq(campRegistrations.id, reg.id));

      if (reg.status === "confirmed") {
        await db.update(camps)
          .set({ currentParticipants: sql`GREATEST(currentParticipants - 1, 0)` })
          .where(eq(camps.id, input.campId));
      }

      return { success: true };
    }),

  // ── My Registrations ─────────────────────────────────────────────────────────
  getMyRegistrations: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const regs = await db.select().from(campRegistrations)
        .where(and(
          eq(campRegistrations.userOpenId, ctx.user.openId),
          sql`status != 'cancelled'`,
        ))
        .orderBy(desc(campRegistrations.registeredAt));

      // Enrich with camp data
      const enriched = await Promise.all(regs.map(async (reg) => {
        const [camp] = await db.select().from(camps).where(eq(camps.id, reg.campId));
        return { ...reg, camp: camp || null };
      }));
      return enriched;
    }),

  // ── My Camps (as organizer) ───────────────────────────────────────────────────
  getMyCamps: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      return db.select().from(camps)
        .where(eq(camps.organizerOpenId, ctx.user.openId))
        .orderBy(desc(camps.createdAt));
    }),

  // ── Feature Camp (admin) ──────────────────────────────────────────────────────
  featureCamp: protectedProcedure
    .input(z.object({ id: z.number().int(), featured: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin only" });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await db.update(camps)
        .set({ isFeatured: input.featured ? "yes" : "no" })
        .where(eq(camps.id, input.id));
      return { success: true };
    }),

  // ── Get Camp Registrants (organizer/admin) ────────────────────────────────────
  getCampRegistrants: protectedProcedure
    .input(z.object({ campId: z.number().int() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      const [camp] = await db.select().from(camps).where(eq(camps.id, input.campId));
      if (!camp) throw new TRPCError({ code: "NOT_FOUND", message: "Camp not found" });
      if (camp.organizerOpenId !== ctx.user.openId && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the organizer or admin can view registrants" });
      }
      return db.select().from(campRegistrations)
        .where(and(
          eq(campRegistrations.campId, input.campId),
          sql`status != 'cancelled'`,
        ))
        .orderBy(campRegistrations.registeredAt);
    }),
});
