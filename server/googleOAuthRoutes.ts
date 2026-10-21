/**
 * Google OAuth Express routes
 *
 * GET /api/auth/google          — redirect to Google consent screen
 * GET /api/auth/google/callback — exchange code, upsert user, set session cookie
 */

import type { Express, Request, Response } from "express";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import * as db from "./db";
import {
  buildGoogleAuthUrl,
  buildRedirectUri,
  decodeOAuthState,
  encodeOAuthState,
  exchangeCodeForTokens,
  getGoogleUserInfo,
} from "./googleOAuth";
import { logAuthEvent } from "./activityLogRouter";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerGoogleOAuthRoutes(app: Express) {
  /**
   * Step 1: Redirect the browser to Google's consent screen.
   * The frontend links to /api/auth/google?origin=<window.location.origin>&returnPath=<path>
   */
  app.get("/api/auth/google", (req: Request, res: Response) => {
    const origin = getQueryParam(req, "origin") ?? `${req.protocol}://${req.get("host")}`;
    const returnPath = getQueryParam(req, "returnPath") ?? "/";

    if (!process.env.GOOGLE_CLIENT_ID) {
      res.status(503).json({ error: "Google OAuth is not configured on this server." });
      return;
    }

    const redirectUri = buildRedirectUri(origin);
    const state = encodeOAuthState(origin, returnPath);
    const authUrl = buildGoogleAuthUrl(redirectUri, state);

    res.redirect(302, authUrl);
  });

  /**
   * Step 2: Google redirects back here with ?code=...&state=...
   * Exchange the code for tokens, fetch the user profile, upsert the user,
   * create a JWT session cookie, and redirect to the app.
   */
  app.get("/api/auth/google/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    const error = getQueryParam(req, "error");

    if (error) {
      console.error("[Google OAuth] User denied access or error:", error);
      const ip = req.headers["x-forwarded-for"] as string || req.socket?.remoteAddress || undefined;
      const ua = req.headers["user-agent"] || undefined;
      logAuthEvent({ event: "login_failed", provider: "google", success: "no", errorMessage: error, ipAddress: ip, userAgent: ua });
      res.redirect(302, "/?auth_error=access_denied");
      return;
    }

    if (!code || !state) {
      res.status(400).json({ error: "Missing code or state parameter" });
      return;
    }

    try {
      const { origin, returnPath } = decodeOAuthState(state);
      const redirectUri = buildRedirectUri(origin || `${req.protocol}://${req.get("host")}`);

      // Exchange authorization code for tokens
      const tokens = await exchangeCodeForTokens(code, redirectUri);

      // Fetch Google user profile
      const googleUser = await getGoogleUserInfo(tokens.access_token);

      if (!googleUser.sub) {
        res.status(400).json({ error: "Google user sub (ID) missing" });
        return;
      }

      // Check if a user with this Google ID already exists
      let existingUser = await db.getUserByGoogleId(googleUser.sub);

      // If not found by Google ID, check by email (for account linking with existing Manus users)
      if (!existingUser && googleUser.email) {
        const dbInstance = await db.getDb();
        if (dbInstance) {
          const { users } = await import("../drizzle/schema");
          const { eq } = await import("drizzle-orm");
          const byEmail = await dbInstance.select().from(users).where(eq(users.email, googleUser.email)).limit(1);
          if (byEmail.length > 0) {
            existingUser = byEmail[0];
          }
        }
      }

      // Use existing openId or generate a new one from Google sub
      const openId = existingUser?.openId ?? `google_${googleUser.sub}`;

      // Upsert the user record — creates on first sign-in, updates on return
      await db.upsertUser({
        openId,
        name: googleUser.name || googleUser.given_name || null,
        email: googleUser.email || null,
        loginMethod: "google",
        googleId: googleUser.sub,
        avatarUrl: googleUser.picture || null,
        lastSignedIn: new Date(),
      });

      // Create a JWT session token (same mechanism as Manus OAuth)
      const sessionToken = await sdk.createSessionToken(openId, {
        name: googleUser.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      const ip = req.headers["x-forwarded-for"] as string || req.socket?.remoteAddress || undefined;
      const ua = req.headers["user-agent"] || undefined;
      const isNewUser = !existingUser;
      logAuthEvent({
        userOpenId: openId,
        userEmail: googleUser.email || undefined,
        event: isNewUser ? "signup" : "login",
        provider: "google",
        success: "yes",
        ipAddress: ip,
        userAgent: ua,
      });

      // Redirect back to the app
      const finalRedirect = origin ? `${origin}${returnPath}` : returnPath;
      res.redirect(302, finalRedirect || "/");
    } catch (err) {
      console.error("[Google OAuth] Callback failed:", err);
      const ip = req.headers["x-forwarded-for"] as string || req.socket?.remoteAddress || undefined;
      const ua = req.headers["user-agent"] || undefined;
      logAuthEvent({ event: "login_failed", provider: "google", success: "no", errorMessage: String(err), ipAddress: ip, userAgent: ua });
      res.redirect(302, "/?auth_error=google_failed");
    }
  });
}
