/**
 * Google OAuth 2.0 helpers
 * Handles the full authorization code flow:
 *   1. Build the Google consent URL (/api/auth/google)
 *   2. Exchange the code for tokens (/api/auth/google/callback)
 *   3. Fetch the user's Google profile
 */

import { ENV } from "./_core/env";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

export interface GoogleUserInfo {
  sub: string;        // Google subject ID (unique per user)
  name: string;
  given_name: string;
  family_name: string;
  email: string;
  email_verified: boolean;
  picture: string;    // Avatar URL
}

export interface GoogleTokenResponse {
  access_token: string;
  id_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

/**
 * Build the Google OAuth consent screen URL.
 * The `state` parameter encodes the origin so the callback can redirect correctly.
 */
export function buildGoogleAuthUrl(redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: ENV.googleClientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
    state,
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchange an authorization code for access + id tokens.
 */
export async function exchangeCodeForTokens(
  code: string,
  redirectUri: string
): Promise<GoogleTokenResponse> {
  const body = new URLSearchParams({
    code,
    client_id: ENV.googleClientId,
    client_secret: ENV.googleClientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google token exchange failed: ${response.status} ${errorText}`);
  }

  return response.json() as Promise<GoogleTokenResponse>;
}

/**
 * Fetch the authenticated user's Google profile using an access token.
 */
export async function getGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  const response = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google userinfo fetch failed: ${response.status} ${errorText}`);
  }

  return response.json() as Promise<GoogleUserInfo>;
}

/**
 * Build the redirect URI for the Google OAuth callback.
 * Uses the request origin to support multiple environments (dev, prod, custom domain).
 */
export function buildRedirectUri(origin: string): string {
  return `${origin}/api/auth/google/callback`;
}

/**
 * Encode state for the OAuth flow — stores the origin and optional return path.
 */
export function encodeOAuthState(origin: string, returnPath: string = "/"): string {
  return Buffer.from(JSON.stringify({ origin, returnPath })).toString("base64url");
}

/**
 * Decode state from the OAuth callback.
 */
export function decodeOAuthState(state: string): { origin: string; returnPath: string } {
  try {
    const decoded = JSON.parse(Buffer.from(state, "base64url").toString("utf-8"));
    return {
      origin: typeof decoded.origin === "string" ? decoded.origin : "",
      returnPath: typeof decoded.returnPath === "string" ? decoded.returnPath : "/",
    };
  } catch {
    return { origin: "", returnPath: "/" };
  }
}
