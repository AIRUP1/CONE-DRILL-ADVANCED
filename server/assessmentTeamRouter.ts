import { and, desc, eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import {
  assessmentTeamMembers,
  assessmentTeams,
  athleteProfiles,
  progressionAssessments,
  users,
} from "../drizzle/schema";
import { SPORT_ASSESSMENT_PROFILES, type AssessmentSport } from "../shared/sportAssessment";
import { getDb } from "./db";
import { protectedProcedure, router } from "./_core/trpc";

const assessmentSports = Object.keys(SPORT_ASSESSMENT_PROFILES) as [AssessmentSport, ...AssessmentSport[]];

function buildInviteCode() {
  return nanoid(8).toUpperCase();
}

export const assessmentTeamRouter = router({
  /** Teams owned by or joined by the signed-in athlete/coach. */
  listMyTeams: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const memberships = await db
      .select({ teamId: assessmentTeamMembers.teamId, role: assessmentTeamMembers.role })
      .from(assessmentTeamMembers)
      .where(eq(assessmentTeamMembers.userOpenId, ctx.user.openId));
    const teamIds = memberships.map((member) => member.teamId);
    if (teamIds.length === 0) return [];

    const teams = await db.select().from(assessmentTeams).where(inArray(assessmentTeams.id, teamIds));
    return teams.map((team) => ({
      ...team,
      membershipRole: memberships.find((member) => member.teamId === team.id)?.role ?? "athlete",
      isOwner: team.ownerOpenId === ctx.user.openId,
    }));
  }),

  /** Creates a private team workspace and adds the owner as its coach. */
  createTeam: protectedProcedure
    .input(z.object({
      name: z.string().min(2).max(128),
      sport: z.enum(assessmentSports),
      description: z.string().max(255).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const inviteCode = buildInviteCode();
      const [created] = await db.insert(assessmentTeams).values({
        ownerOpenId: ctx.user.openId,
        name: input.name.trim(),
        sport: input.sport,
        description: input.description?.trim() || null,
        inviteCode,
      }).$returningId();
      await db.insert(assessmentTeamMembers).values({
        teamId: created.id,
        userOpenId: ctx.user.openId,
        role: "coach",
      });

      return { id: created.id, inviteCode };
    }),

  /** Joins a team by its coach-shared invite code. Assessment sharing remains opt-in. */
  joinWithCode: protectedProcedure
    .input(z.object({ inviteCode: z.string().min(4).max(16) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const code = input.inviteCode.trim().toUpperCase();
      const [team] = await db.select().from(assessmentTeams).where(eq(assessmentTeams.inviteCode, code)).limit(1);
      if (!team) throw new Error("Team code not found");

      const [existing] = await db
        .select()
        .from(assessmentTeamMembers)
        .where(and(
          eq(assessmentTeamMembers.teamId, team.id),
          eq(assessmentTeamMembers.userOpenId, ctx.user.openId),
        ))
        .limit(1);
      if (!existing) {
        await db.insert(assessmentTeamMembers).values({
          teamId: team.id,
          userOpenId: ctx.user.openId,
          role: "athlete",
        });
      }

      return { id: team.id, name: team.name, sport: team.sport, alreadyJoined: Boolean(existing) };
    }),

  /** Athlete may leave a team; the owner coach cannot remove their own workspace here. */
  leaveTeam: protectedProcedure
    .input(z.object({ teamId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const [team] = await db.select().from(assessmentTeams).where(eq(assessmentTeams.id, input.teamId)).limit(1);
      if (!team) throw new Error("Team not found");
      if (team.ownerOpenId === ctx.user.openId) throw new Error("Team owners cannot leave their own team workspace");

      await db.delete(assessmentTeamMembers).where(and(
        eq(assessmentTeamMembers.teamId, input.teamId),
        eq(assessmentTeamMembers.userOpenId, ctx.user.openId),
      ));
      return { success: true };
    }),

  /** Coach-only comparison view. Returns only athletes who independently opted in to sharing. */
  getDashboard: protectedProcedure
    .input(z.object({ teamId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const [team] = await db.select().from(assessmentTeams).where(eq(assessmentTeams.id, input.teamId)).limit(1);
      if (!team) throw new Error("Team not found");
      if (team.ownerOpenId !== ctx.user.openId) throw new Error("Only the team owner can view comparison data");

      const roster = await db
        .select()
        .from(assessmentTeamMembers)
        .where(eq(assessmentTeamMembers.teamId, team.id));
      const athleteIds = roster.filter((member) => member.role === "athlete").map((member) => member.userOpenId);
      if (athleteIds.length === 0) {
        return { team, rosterCount: 0, sharedCount: 0, athletes: [], averages: null };
      }

      const profiles = await db.select().from(athleteProfiles).where(inArray(athleteProfiles.userOpenId, athleteIds));
      const sharedIds = profiles.filter((profile) => profile.teamShareOptIn === 1).map((profile) => profile.userOpenId);
      if (sharedIds.length === 0) {
        return { team, rosterCount: athleteIds.length, sharedCount: 0, athletes: [], averages: null };
      }

      const [athletes, assessments] = await Promise.all([
        db.select({ openId: users.openId, name: users.name }).from(users).where(inArray(users.openId, sharedIds)),
        db.select().from(progressionAssessments).where(and(
          inArray(progressionAssessments.userOpenId, sharedIds),
          eq(progressionAssessments.sport, team.sport),
        )).orderBy(desc(progressionAssessments.createdAt)),
      ]);

      const latestByAthlete = new Map<string, typeof assessments[number]>();
      const previousByAthlete = new Map<string, typeof assessments[number]>();
      for (const assessment of assessments) {
        if (!latestByAthlete.has(assessment.userOpenId)) latestByAthlete.set(assessment.userOpenId, assessment);
        else if (!previousByAthlete.has(assessment.userOpenId)) previousByAthlete.set(assessment.userOpenId, assessment);
      }

      const athleteRows = athletes.flatMap((athlete) => {
        const latest = latestByAthlete.get(athlete.openId);
        if (!latest) return [];
        const previous = previousByAthlete.get(athlete.openId);
        return [{
          userOpenId: athlete.openId,
          name: athlete.name || "Athlete",
          score: latest.score,
          stage: latest.stage,
          position: latest.position,
          focusAreas: (() => { try { return JSON.parse(latest.focusAreasJson) as string[]; } catch { return []; } })(),
          assessedAt: latest.createdAt,
          scoreDelta: previous ? latest.score - previous.score : null,
        }];
      }).sort((a, b) => b.score - a.score);

      const averages = athleteRows.length > 0 ? {
        score: Math.round(athleteRows.reduce((total, athlete) => total + athlete.score, 0) / athleteRows.length),
        improving: athleteRows.filter((athlete) => (athlete.scoreDelta ?? 0) > 0).length,
        retestNeeded: athleteRows.filter((athlete) => Date.now() - new Date(athlete.assessedAt).getTime() > 42 * 24 * 60 * 60 * 1000).length,
      } : null;

      return { team, rosterCount: athleteIds.length, sharedCount: athleteRows.length, athletes: athleteRows, averages };
    }),
});
