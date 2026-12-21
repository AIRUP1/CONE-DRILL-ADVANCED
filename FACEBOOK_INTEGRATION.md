# Facebook (and Instagram, X) integration guide

Reference code: `src/facebook/publish.js`. Always check the current Graph API version and docs; endpoints, limits and permissions change.

## 1. Meta app setup
1. Create a Meta developer app (type: Business). Add Facebook Login for Business / Facebook Login.
2. Complete Business Verification for the owning Meta Business.
3. Configure privacy policy URL, data deletion callback, valid OAuth redirect URIs.
4. Add test users and a test Page; develop in Development mode.
5. Request App Review for each permission below with screencasts, then switch to Live.

## 2. Permissions
| Permission | Purpose |
|---|---|
| pages_show_list | List Pages the user manages |
| pages_manage_posts | Create/edit/delete Page posts |
| pages_read_engagement | Read Page content and engagement |
| publish_video | Publish video and Reels to Pages |
| instagram_basic | Read the linked Instagram professional account |
| instagram_content_publish | Publish to Instagram |
| instagram_manage_insights | Instagram analytics |
| business_management | Business Manager assets |

## 3. Login flow
1. Redirect to the Facebook Login dialog with `client_id`, `redirect_uri`, `state`, `scope`.
2. Exchange the returned `code` server-side for a user access token; exchange for a long-lived token.
3. `GET /me/accounts` returns Pages with Page access tokens. Use Page tokens for Page publishing.
4. For Instagram: `GET /{page-id}?fields=instagram_business_account`.
5. Encrypt tokens (KMS), store scopes/expiry, refresh proactively. Error code 190 means the user must reconnect.

## 4. Publishing (Page)
| Content | Call |
|---|---|
| Text/link | `POST /{page-id}/feed` message, link |
| Photo | `POST /{page-id}/photos` url, caption |
| Video | `POST /{page-id}/videos` (file_url or resumable) |
| Reel | `POST /{page-id}/video_reels` upload_phase=start, upload bytes to `upload_url`, upload_phase=finish with video_state=PUBLISHED |

Poll the video status before reporting success.

## 5. Publishing (Instagram)
1. `POST /{ig-user-id}/media` with `media_type=REELS`, `video_url` (public HTTPS), `caption`.
2. Poll `GET /{container-id}?fields=status_code` until FINISHED.
3. `POST /{ig-user-id}/media_publish` with `creation_id`.
Requires an Instagram Business/Creator account linked to a Page; a daily API publishing cap applies.

## 6. X (Twitter)
OAuth 2.0 with PKCE; scopes `tweet.read tweet.write users.read offline.access`. Upload media with the chunked flow (initialize, append segments, finalize, poll processing), then `POST /2/tweets` with `{ text, media: { media_ids: [...] } }`. X is the only network with a paid API tier; keep the adapter behind a feature flag.

## 7. Webhooks, limits, operations
- Subscribe to Page feed and Instagram events; verify `X-Hub-Signature-256`.
- Read rate-limit usage headers and back off early.
- Use idempotency keys; store platform ids; never blindly retry ambiguous timeouts.
- Photo-to-video outputs: render 9:16 H.264/AAC MP4, host on CDN with a signed URL, disclose AI generation where required.

## 8. Go-live checklist
Business Verification done; App Review approved; policy and deletion URLs live; Live mode; monitoring on token failures and publish errors; quarterly review of platform pricing and policy changes.
