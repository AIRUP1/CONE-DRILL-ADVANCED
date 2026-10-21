import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { videoRouter } from "./videoRouter";
import { stripeRouter } from "./stripeRouter";
import { socialLinksRouter } from "./socialLinksRouter";
import { documentsRouter } from "./documentsRouter";
import { notificationsRouter } from "./notificationsRouter";
import { mediaRouter } from "./mediaRouter";
import { claudeRouter } from "./claudeRouter";
import { supabaseRouter } from "./supabaseRouter";
import { hudlRouter } from "./hudlRouter";
import { coursesRouter } from "./coursesRouter";
import { injuryRouter } from "./injuryRouter";
import { hydrationRouter } from "./hydrationRouter";
import { performanceRouter } from "./performanceRouter";
import { progressionAssessmentRouter } from "./progressionAssessmentRouter";
import { assessmentTeamRouter } from "./assessmentTeamRouter";
import { assessmentReminderRouter } from "./assessmentReminderRouter";
import { videoAnalysisRouter } from "./videoAnalysisRouter";
import { shoeStoreRouter } from "./shoeStoreRouter";
import { promoCodeRouter } from "./promoCodeRouter";
import { strengthRouter } from "./strengthRouter";
import { activityLogRouter } from "./activityLogRouter";
import { campsRouter } from "./campsRouter";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  video: videoRouter,
  stripe: stripeRouter,
  socialLinks: socialLinksRouter,
  documents: documentsRouter,
  notifications: notificationsRouter,
  media: mediaRouter,
  claude: claudeRouter,
  sb: supabaseRouter,
  hudl: hudlRouter,
  courses: coursesRouter,
  injury: injuryRouter,
  hydration: hydrationRouter,
  performance: performanceRouter,
  progressionAssessment: progressionAssessmentRouter,
  assessmentTeam: assessmentTeamRouter,
  assessmentReminder: assessmentReminderRouter,
  videoAnalysis: videoAnalysisRouter,
  shoeStore: shoeStoreRouter,
  promoCode: promoCodeRouter,
  strength: strengthRouter,
  activityLog: activityLogRouter,
  camps: campsRouter,

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
