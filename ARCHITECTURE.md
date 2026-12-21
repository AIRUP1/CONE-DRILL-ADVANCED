# Architecture

Social Studio composes text, video, photo-to-video and uploaded video once and publishes to Facebook, Instagram and X. See the deck (`Social-Studio-3D-Cinematic-Deck.pptx`, section A) and `index.html` for the 3D view.

## Layers

| Layer | Contents |
|---|---|
| Clients | Web, iOS, Android, Creator Studio |
| Edge | CDN, WAF, API gateway, OAuth 2.0 auth, rate limits |
| Services | Composer, Upload, Scheduler, Social adapters (Facebook, Instagram, X), Analytics |
| Media pipeline | Probe, transcode, thumbnails, captions, photo-to-video generation, moderation |
| Data | Postgres (metadata), Redis (cache/queues), object storage (media), search index |
| Platform APIs | Facebook Graph API, Instagram Graph API, X API v2 |

## Capabilities

### Text posts
Compose, validate per-network limits, queue one job per target, adapt, publish, record platform post ids. Every job has an idempotency key. Instagram has no text-only post, so text becomes a caption.

### Video
Record/assemble, captions, music, 9:16 and 16:9 renditions.

### Upload video
1. Client requests a presigned resumable upload (chunked, retryable).
2. Completion event triggers probe (ffprobe) then transcode to 1080p/720p/480p H.264 + AAC.
3. Thumbnails and captions, loudness normalization.
4. Automated moderation, human review queue for flagged items.
5. Asset becomes publishable; adapters pick the rendition each network needs.

### Photo to video
1. User uploads a still and picks a motion preset or prompt.
2. Input image safety check.
3. Job on the GPU queue generates a 3-10 s clip (vendor API at Basic, own GPUs at Medium, reserved fleet at Advanced).
4. Music, captions, AI-disclosure label where required.
5. Output joins the normal video pipeline.

## Adapter interface

```
publish(post, account) -> { platformPostId }
getStatus(platformPostId, account) -> state
fetchInsights(platformPostId, account) -> metrics
refreshToken(account) -> account
```

## Data model

User/Workspace, ConnectedAccount (encrypted token, scopes, expiry), Post, PostTarget (network, idempotency key, platform id, state), MediaAsset (renditions, moderation state), Job, InsightSnapshot.

## Reliability and security

Stateless services behind the gateway; queues with retry and dead-letter; tokens encrypted with a KMS key and never logged; webhook signatures verified; secrets in a manager; least-privilege IAM; backups and DR scaled per tier (see COSTS.md and deck slide 27).

## Tiers

Same architecture at three scales: Basic (managed services, vendor AI), Medium (Kubernetes, small GPU pool), Advanced (multi-region, reserved GPUs, streaming backbone). Costs in `COSTS.md`.
