# Operations cost model: Basic, Medium, Advanced

> Planning estimates in USD per month, not quotes. Unit prices are illustrative cloud list-price assumptions. X API pricing reflects last-known public tiers and changes often; Advanced is a placeholder for a negotiated contract. Facebook and Instagram Graph API access has no fee. Regenerate with `node build/build-costs-md.js` after editing `build/costmodel.js`.

## Summary

| | Basic | Medium | Advanced |
|---|---|---|---|
| Stage | Launch / MVP | Growth | Scale / Enterprise |
| MAU | 10,000 | 250,000 | 3,000,000 |
| Videos / month | 3,000 | 60,000 | 1,200,000 |
| Photo-to-video clips / month | 1,500 | 40,000 | 1,000,000 |
| Media (variable) | $623 | $10,690 | $95,880 |
| Fixed infrastructure | $350 | $10,000 | $130,000 |
| Platform APIs | $200 | $5,000 | $42,000 |
| People | $6,500 | $57,000 | $300,000 |
| **Total / month** | **$7,673** | **$82,690** | **$567,880** |
| Annual run-rate | $92,079 | $992,280 | $6,814,560 |
| Per MAU / month | $0.77 | $0.33 | $0.19 |
| Availability target | 99.5% | 99.9% | 99.99% |

Lean-cash view (infra + APIs, no people): Basic $1,173, Medium $25,690, Advanced $267,880.

## Basic tier (Launch / MVP)

Team: 1-3 engineers. Unit prices: transcode $0.012/source-min x3 renditions, storage $0.023/GB-mo, egress $0.06/GB, photo-to-video $0.2/clip.

| Cost line | USD / month |
|---|---|
| Video transcoding | $162 |
| Object storage | $23 |
| CDN egress | $120 |
| Photo-to-video generation | $300 |
| Content moderation (auto) | $18 |
| App compute (2 small containers) | $120 |
| Managed Postgres (single node) | $70 |
| Redis cache + queue | $35 |
| Object storage ops + CDN base | $40 |
| Monitoring, logs, secrets | $60 |
| Domains, email, misc | $25 |
| X API (Basic access tier, last-known list price) | $200 |
| Facebook + Instagram Graph API | $0 |
| Part-time DevOps / on-call (0.25 FTE) | $4,000 |
| Support + moderation (0.25 FTE) | $2,500 |
| **Total** | **$7,673** |

## Medium tier (Growth)

Team: 8-15 engineers. Unit prices: transcode $0.009/source-min x3 renditions, storage $0.02/GB-mo, egress $0.035/GB, photo-to-video $0.08/clip.

| Cost line | USD / month |
|---|---|
| Video transcoding | $3,240 |
| Object storage | $800 |
| CDN egress | $3,150 |
| Photo-to-video generation | $3,200 |
| Content moderation (auto) | $300 |
| Kubernetes cluster (autoscaled, 3 AZ) | $3,500 |
| Managed Postgres HA + read replicas | $1,800 |
| Redis cluster | $600 |
| Search / feed index | $900 |
| Event streaming + queues | $500 |
| GPU pool for photo-to-video (2x L4/A10 class) | $1,500 |
| Observability stack | $800 |
| WAF, secrets, security tooling | $400 |
| X API (Pro-class access, last-known list price) | $5,000 |
| Facebook + Instagram Graph API | $0 |
| Platform / SRE team (3 FTE) | $45,000 |
| Trust & safety + support (2 FTE) | $12,000 |
| **Total** | **$82,690** |

## Advanced tier (Scale / Enterprise)

Team: 40+ engineers. Unit prices: transcode $0.005/source-min x3 renditions, storage $0.015/GB-mo, egress $0.012/GB, photo-to-video $0.03/clip.

| Cost line | USD / month |
|---|---|
| Video transcoding | $45,000 |
| Object storage | $6,000 |
| CDN egress | $10,800 |
| Photo-to-video generation | $30,000 |
| Content moderation (auto) | $4,080 |
| Multi-region Kubernetes (3 regions) | $38,000 |
| Distributed SQL / sharded Postgres | $22,000 |
| Cache tier (global) | $6,000 |
| Search + vector index | $9,000 |
| Kafka-class streaming | $8,000 |
| GPU fleet, reserved (photo-to-video + ranking) | $30,000 |
| Observability + tracing | $12,000 |
| WAF, DDoS, security, compliance tooling | $5,000 |
| X API (Enterprise-class contract, negotiated, placeholder) | $42,000 |
| Facebook + Instagram Graph API | $0 |
| Platform / SRE / data team (14 FTE) | $210,000 |
| Trust & safety + support (12 FTE) | $90,000 |
| **Total** | **$567,880** |

## Per-platform notes

| | Facebook | Instagram | X |
|---|---|---|---|
| API fee | $0 | $0 | $200 / $5,000 / $42,000 (Basic / Medium / Advanced, last-known) |
| Adapter upkeep (eng-months/yr) | 1 / 2 / 6 | 1 / 2 / 5 | 0.5 / 1.5 / 4 |
| Approval gate | App Review + Business Verification | App Review, linked Page | Developer account tier |

Adapter upkeep values are planning estimates.

## How to change the numbers

Edit `UNIT` and `TIERS` in `build/costmodel.js`, then run `node build/build-deck.js && node build/build-html.js && node build/build-costs-md.js`.
