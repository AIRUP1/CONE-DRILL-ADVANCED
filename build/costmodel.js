// Single source of truth for tier assumptions and cost math.
// ALL figures are planning estimates in USD/month, not quotes. Unit prices are
// illustrative cloud-list-price assumptions; verify against current vendor pricing.

const UNIT = {
  basic:    { transcodePerMin: 0.012, storageGBmo: 0.023, egressGB: 0.060, p2vClip: 0.20, modItem: 0.0008 },
  medium:   { transcodePerMin: 0.009, storageGBmo: 0.020, egressGB: 0.035, p2vClip: 0.08, modItem: 0.0005 },
  advanced: { transcodePerMin: 0.005, storageGBmo: 0.015, egressGB: 0.012, p2vClip: 0.03, modItem: 0.0003 },
};

const TIERS = {
  basic: {
    name: "Basic", tag: "Launch / MVP",
    mau: 10000, videos: 3000, avgMin: 1.5, p2v: 1500, textPosts: 60000,
    storageGB: 1000, egressGB: 2000,
    fixed: [
      ["App compute (2 small containers)", 120],
      ["Managed Postgres (single node)", 70],
      ["Redis cache + queue", 35],
      ["Object storage ops + CDN base", 40],
      ["Monitoring, logs, secrets", 60],
      ["Domains, email, misc", 25],
    ],
    api: [["X API (Basic access tier, last-known list price)", 200], ["Facebook + Instagram Graph API", 0]],
    humanOps: [["Part-time DevOps / on-call (0.25 FTE)", 4000], ["Support + moderation (0.25 FTE)", 2500]],
    team: "1-3 engineers", slo: "99.5%",
  },
  medium: {
    name: "Medium", tag: "Growth",
    mau: 250000, videos: 60000, avgMin: 2, p2v: 40000, textPosts: 2500000,
    storageGB: 40000, egressGB: 90000,
    fixed: [
      ["Kubernetes cluster (autoscaled, 3 AZ)", 3500],
      ["Managed Postgres HA + read replicas", 1800],
      ["Redis cluster", 600],
      ["Search / feed index", 900],
      ["Event streaming + queues", 500],
      ["GPU pool for photo-to-video (2x L4/A10 class)", 1500],
      ["Observability stack", 800],
      ["WAF, secrets, security tooling", 400],
    ],
    api: [["X API (Pro-class access, last-known list price)", 5000], ["Facebook + Instagram Graph API", 0]],
    humanOps: [["Platform / SRE team (3 FTE)", 45000], ["Trust & safety + support (2 FTE)", 12000]],
    team: "8-15 engineers", slo: "99.9%",
  },
  advanced: {
    name: "Advanced", tag: "Scale / Enterprise",
    mau: 3000000, videos: 1200000, avgMin: 2.5, p2v: 1000000, textPosts: 60000000,
    storageGB: 400000, egressGB: 900000,
    fixed: [
      ["Multi-region Kubernetes (3 regions)", 38000],
      ["Distributed SQL / sharded Postgres", 22000],
      ["Cache tier (global)", 6000],
      ["Search + vector index", 9000],
      ["Kafka-class streaming", 8000],
      ["GPU fleet, reserved (photo-to-video + ranking)", 30000],
      ["Observability + tracing", 12000],
      ["WAF, DDoS, security, compliance tooling", 5000],
    ],
    api: [["X API (Enterprise-class contract, negotiated, placeholder)", 42000], ["Facebook + Instagram Graph API", 0]],
    humanOps: [["Platform / SRE / data team (14 FTE)", 210000], ["Trust & safety + support (12 FTE)", 90000]],
    team: "40+ engineers", slo: "99.99%",
  },
};

function compute(key) {
  const t = TIERS[key], u = UNIT[key];
  const minutes = t.videos * t.avgMin;
  const lines = {
    "Video transcoding": minutes * u.transcodePerMin * 3.0, // ~3 renditions (1080p/720p/480p) per source minute
    "Object storage": t.storageGB * u.storageGBmo,
    "CDN egress": t.egressGB * u.egressGB,
    "Photo-to-video generation": t.p2v * u.p2vClip,
    "Content moderation (auto)": (t.videos + t.p2v + t.textPosts * 0.02) * u.modItem * 4,
  };
  const variable = Object.values(lines).reduce((a, b) => a + b, 0);
  const fixed = t.fixed.reduce((a, b) => a + b[1], 0);
  const api = t.api.reduce((a, b) => a + b[1], 0);
  const human = t.humanOps.reduce((a, b) => a + b[1], 0);
  const infra = variable + fixed;
  const total = infra + api + human;
  return {
    key, t, u, lines, variable, fixed, api, human, infra, total,
    perMAU: total / t.mau,
    perVideo: (lines["Video transcoding"] + lines["Object storage"] * (t.videos / (t.videos + t.p2v)) + lines["CDN egress"] * 0.8) / t.videos,
    perP2V: u.p2vClip,
  };
}

const R = { basic: compute("basic"), medium: compute("medium"), advanced: compute("advanced") };

// Per-platform share of API/ops overhead (illustrative)
const PLATFORM = {
  facebook:  { name: "Facebook",  color: "1877F2", api: "Graph API v-latest (free)", cap: "Page posts, photos, video, Reels, Stories; webhooks" },
  instagram: { name: "Instagram", color: "E1306C", api: "Instagram Graph API via Facebook Login (free)", cap: "Feed, Reels, Stories, carousels (Business/Creator accounts)" },
  twitter:   { name: "X (Twitter)", color: "9AA4B2", api: "X API v2 (paid tiers)", cap: "Posts, media upload (chunked), video up to ~2:20 standard" },
};

const fmt = (n) => "$" + Math.round(n).toLocaleString("en-US");

module.exports = { UNIT, TIERS, R, PLATFORM, fmt, compute };

if (require.main === module) {
  for (const k of Object.keys(R)) {
    const r = R[k];
    console.log(k, "variable", fmt(r.variable), "fixed", fmt(r.fixed), "api", fmt(r.api), "human", fmt(r.human), "TOTAL", fmt(r.total), "perMAU", r.perMAU.toFixed(2), "perVideo", r.perVideo.toFixed(3));
    console.log(Object.entries(r.lines).map(([a, b]) => a + "=" + fmt(b)).join(" | "));
  }
}
