const pptxgen = require("pptxgenjs");
const path = require("path");
const { R, TIERS, fmt } = require("./costmodel");

const A = (f) => path.join(__dirname, "..", "assets", f);
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.title = "Social Studio Platform - 3D Cinematic Architecture & Cost Deck";
pres.author = "Social Studio Platform Team";
pres.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };

const C = {
  bg: "070B1A", card: "0E1638", card2: "121C45", line: "2A3A7A",
  fb: "1877F2", ig: "E1306C", x: "9AA4B2", cyan: "22D3EE", violet: "7C4DFF", amber: "F59E0B", green: "10B981",
  text: "FFFFFF", sub: "C3CFFF", mute: "8FA0D8",
};
const W = 13.33, H = 7.5, MX = 0.6;
const SEC = { A: 5, B: 13, C: 19 };
const mk = () => ({ type: "outer", color: "000000", blur: 14, offset: 4, angle: 90, opacity: 0.55 });

let n = 0;
function slide(title, kicker, notes, opts = {}) {
  const s = pres.addSlide();
  n++;
  s.background = { path: A("bg-cinematic.png") };
  if (title) {
    s.addText(kicker || "", { x: MX, y: 0.32, w: 9, h: 0.3, fontSize: 12, bold: true, color: C.cyan, charSpacing: 3, margin: 0, isTextBox: true });
    s.addText(title, { x: MX, y: 0.6, w: W - 2 * MX, h: 0.75, fontSize: 34, bold: true, color: C.text, margin: 0, isTextBox: true, fit: "shrink" });
  }
  if (!opts.noNav) nav(s);
  if (notes) s.addNotes(notes);
  return s;
}
function nav(s) {
  const items = [["Home", 2], ["Architecture", SEC.A], ["Facebook", SEC.B], ["Costs", SEC.C]];
  let x = W - MX - 4.6;
  items.forEach(([t, k]) => {
    s.addText(t, { x, y: 7.08, w: 1.1, h: 0.28, fontSize: 11, color: C.mute, align: "center", hyperlink: { slide: k, tooltip: "Go to " + t }, margin: 0, isTextBox: true });
    x += 1.15;
  });
  s.addText(String(n), { x: MX, y: 7.08, w: 0.6, h: 0.28, fontSize: 11, color: C.mute, margin: 0, isTextBox: true });
}
function card(s, x, y, w, h, fill = C.card, extra = {}) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color: fill, transparency: 8 }, line: { color: C.line, width: 0.75 }, shadow: mk(), ...extra });
}
function pill(s, text, x, y, w, color) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h: 0.3, rectRadius: 0.15, fill: { color }, line: { color, width: 0 } });
  s.addText(text, { x, y, w, h: 0.3, fontSize: 11, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true });
}
function bullets(s, items, x, y, w, h, size = 15) {
  const arr = items.map((t, i) => {
    if (Array.isArray(t)) return { text: t[1], options: { bullet: true, breakLine: i < items.length - 1, bold: false, color: C.sub, paraSpaceAfter: 6 } , lead: t[0] };
    return { text: t, options: { bullet: true, breakLine: i < items.length - 1, color: C.sub, paraSpaceAfter: 6 } };
  });
  const runs = [];
  items.forEach((t, i) => {
    const last = i === items.length - 1;
    if (Array.isArray(t)) {
      runs.push({ text: t[0] + " ", options: { bullet: true, bold: true, color: C.text, paraSpaceAfter: 6 } });
      runs.push({ text: t[1], options: { breakLine: !last, color: C.sub } });
    } else runs.push({ text: t, options: { bullet: true, breakLine: !last, color: C.sub, paraSpaceAfter: 6 } });
  });
  s.addText(runs, { x, y, w, h, fontSize: size + 2, valign: "top", margin: 0.05, isTextBox: true });
}
function table(s, rows, x, y, w, colW, opts = {}) {
  const fs = opts.fs || 12;
  const data = rows.map((r, i) =>
    r.map((c) => ({
      text: String(c),
      options: i === 0
        ? { bold: true, color: "FFFFFF", fill: { color: opts.head || "1D2C6B" }, fontSize: fs, valign: "middle" }
        : { color: "E4EAFF", fill: { color: i % 2 ? C.card : C.card2 }, fontSize: fs, valign: "middle" },
    }))
  );
  s.addTable(data, { x, y, w, colW, border: { type: "solid", pt: 0.5, color: C.line }, margin: [0.05, 0.08, 0.05, 0.08], rowH: opts.rowH || 0.36 });
}
function stat(s, big, label, x, y, w, color = C.cyan) {
  card(s, x, y, w, 1.25);
  s.addText(big, { x, y: y + 0.08, w, h: 0.7, fontSize: 36, bold: true, color, align: "center", margin: 0, isTextBox: true, fit: "shrink" });
  s.addText(label, { x: x + 0.1, y: y + 0.78, w: w - 0.2, h: 0.4, fontSize: 12, color: C.sub, align: "center", margin: 0, isTextBox: true });
}
function icon(s, label, x, y, color, d = 0.62) {
  s.addShape(pres.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color }, line: { color: "FFFFFF", width: 1, transparency: 60 }, shadow: mk() });
  s.addText(label, { x, y, w: d, h: d, fontSize: 14, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true });
}
function divider(letter, title, sub, bullets_) {
  const s = slide(null, null, `Section ${letter}: ${title}. ${sub}`, { noNav: false });
  s.addImage({ path: A("iso-tiers.png"), x: 7.4, y: 1.6, w: 5.6, h: 3.36, transparency: 0 });
  s.addText("SECTION " + letter, { x: MX, y: 1.7, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.cyan, charSpacing: 4, margin: 0, isTextBox: true });
  s.addText(title, { x: MX, y: 2.15, w: 6.6, h: 1.5, fontSize: 48, bold: true, color: C.text, margin: 0, isTextBox: true, valign: "top", fit: "shrink" });
  s.addText(sub, { x: MX, y: 3.75, w: 6.3, h: 1.0, fontSize: 18, color: C.sub, margin: 0, isTextBox: true, valign: "top" });
  bullets_.forEach((b, i) => pill(s, b, MX + i * 2.0, 5.05, 1.85, [C.fb, C.ig, C.violet][i % 3]));
  return s;
}

// ---------- 1 TITLE
{
  const s = pres.addSlide(); n++;
  s.background = { path: A("bg-cinematic.png") };
  s.addImage({ path: A("hero-command-center-2560.jpg"), x: 6.2, y: 1.2, w: 6.9, h: 3.9, shadow: mk(), sizing: { type: "cover", w: 6.9, h: 3.9 } });
  s.addShape(pres.ShapeType.roundRect, { x: 6.2, y: 1.2, w: 6.9, h: 3.9, rectRadius: 0.1, fill: { color: "000000", transparency: 100 }, line: { color: C.cyan, width: 2 } });
  s.addText("3D CINEMATIC  |  INTERACTIVE  |  ARCHITECTURE + OPERATIONS COST", { x: MX, y: 1.05, w: 5.4, h: 0.5, fontSize: 12, bold: true, color: C.cyan, charSpacing: 3, margin: 0, isTextBox: true });
  s.addText("Social Studio Platform", { x: MX, y: 1.6, w: 5.5, h: 1.2, fontSize: 50, bold: true, color: C.text, margin: 0, isTextBox: true, fit: "shrink" });
  s.addText("Text, video, photo-to-video and video upload, published to Facebook, Instagram and X", { x: MX, y: 2.95, w: 5.4, h: 1.2, fontSize: 20, color: C.sub, margin: 0, isTextBox: true, valign: "top" });
  pill(s, "Facebook", MX, 4.4, 1.3, C.fb); pill(s, "Instagram", MX + 1.45, 4.4, 1.3, C.ig); pill(s, "X (Twitter)", MX + 2.9, 4.4, 1.5, "5B6477");
  s.addText("Basic  |  Medium  |  Advanced tiers", { x: MX, y: 4.95, w: 5.4, h: 0.4, fontSize: 16, bold: true, color: C.text, margin: 0, isTextBox: true });
  s.addText("Hero visual generated with Canva AI. Click Home links in the footer of any slide to navigate.", { x: MX, y: 6.6, w: 9, h: 0.3, fontSize: 11, color: C.mute, margin: 0, isTextBox: true });
  s.addText("Start  >", { x: 6.2, y: 5.5, w: 1.8, h: 0.5, fontSize: 16, bold: true, color: "FFFFFF", fill: { color: C.fb }, align: "center", valign: "middle", hyperlink: { slide: 2 }, margin: 0, isTextBox: true });
  s.addNotes("Title slide. All figures in this deck are planning estimates, not quotes. Cost assumptions are defined in costmodel.js in the build folder and reproduced in COSTS.md.");
}

// ---------- 2 AGENDA / NAV
{
  const s = slide("Choose your path", "INTERACTIVE MENU", "Each card is a hyperlink. Use the footer links to return here.");
  const cards = [
    ["A", "Architecture", "Layers, services, media pipelines, data model", SEC.A, C.violet, "6 slides"],
    ["B", "Facebook integration", "Login, permissions, Page/Reels/Instagram/X publishing, webhooks", SEC.B, C.fb, "6 slides"],
    ["C", "Tiers and operations cost", "Basic, Medium, Advanced: line-by-line monthly cost", SEC.C, C.ig, "12 slides"],
  ];
  cards.forEach(([l, t, d, k, col, c], i) => {
    const x = MX + i * 4.1;
    card(s, x, 1.8, 3.85, 3.7);
    icon(s, l, x + 0.3, 2.1, col, 0.8);
    s.addText(t, { x: x + 0.3, y: 3.1, w: 3.3, h: 0.5, fontSize: 22, bold: true, color: C.text, margin: 0, isTextBox: true, fit: "shrink" });
    s.addText(d, { x: x + 0.3, y: 3.65, w: 3.3, h: 1.0, fontSize: 14, color: C.sub, margin: 0, isTextBox: true, valign: "top" });
    s.addText("Open section >  " + c, { x: x + 0.3, y: 4.85, w: 3.3, h: 0.4, fontSize: 14, bold: true, color: col === C.violet ? "B79CFF" : (col === C.fb ? "6AA8FF" : "FF7AA8"), hyperlink: { slide: k }, margin: 0, isTextBox: true });
    s.addShape(pres.ShapeType.rect, { x, y: 1.8, w: 3.85, h: 3.7, fill: { color: "000000", transparency: 100 }, line: { color: "000000", transparency: 100, width: 0 }, hyperlink: { slide: k } });
  });
  s.addText("Companion files in this folder: interactive 3D HTML explorer (index.html), COSTS.md, ARCHITECTURE.md, FACEBOOK_INTEGRATION.md and reference code in /src.", { x: MX, y: 5.85, w: 12, h: 0.7, fontSize: 14, color: C.sub, margin: 0, isTextBox: true });
}

// ---------- 3 VISION
{
  const s = slide("One studio, four creation modes, three networks", "VISION", "The product lets a creator compose once and publish everywhere. Four creation modes feed one media pipeline; adapters translate to each network's API rules.");
  const modes = [
    ["T", "Text posts", "Compose, schedule and cross-post with per-network character limits and link previews.", C.fb],
    ["V", "Video", "Record or assemble clips, add captions and music, export vertical and landscape renditions.", C.violet],
    ["P", "Photo to video", "Animate a still with AI motion (camera moves, parallax, generative motion) into a 3-10 s clip.", C.ig],
    ["U", "Upload video", "Resumable upload of existing footage, automatic transcode, thumbnails, moderation.", C.green],
  ];
  modes.forEach(([l, t, d, col], i) => {
    const x = MX + i * 3.05;
    card(s, x, 1.6, 2.9, 2.9);
    icon(s, l, x + 0.25, 1.85, col);
    s.addText(t, { x: x + 0.25, y: 2.6, w: 2.4, h: 0.4, fontSize: 18, bold: true, color: C.text, margin: 0, isTextBox: true });
    s.addText(d, { x: x + 0.25, y: 3.05, w: 2.45, h: 1.35, fontSize: 13, color: C.sub, margin: 0, isTextBox: true, valign: "top" });
  });
  card(s, MX, 4.75, 12.13, 2.0);
  s.addText("Design principles", { x: MX + 0.3, y: 4.85, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, [
    ["Compose once, adapt per network:", "one canonical post model, network-specific adapters."],
    ["Async by default:", "uploads, transcodes and AI jobs are queued; the UI never blocks."],
    ["Official APIs only:", "Facebook/Instagram Graph API and X API v2; no scraping, no password storage."],
    ["Cost-aware tiers:", "same architecture, scaled by what traffic actually needs."],
  ], MX + 0.3, 5.25, 11.6, 1.45, 14);
}

// ---------- 4 PLATFORM LANDSCAPE
{
  const s = slide("Platform landscape at a glance", "FACEBOOK  |  INSTAGRAM  |  X", "Capabilities shown are the publishing surface this product targets. Always confirm current limits in each platform's documentation before launch; they change.");
  table(s, [
    ["", "Facebook", "Instagram", "X (Twitter)"],
    ["API", "Graph API (Pages)", "Instagram Graph API via Facebook Login", "X API v2"],
    ["Cost of API access", "Free", "Free", "Paid tiers (Free tier is write-limited)"],
    ["Text posts", "Yes", "Captions only", "Yes"],
    ["Photos", "Yes", "Yes (Business/Creator)", "Yes"],
    ["Video / Reels", "Video, Reels, Stories", "Reels, feed video, Stories", "Video via chunked media upload"],
    ["Upload method", "Resumable / hosted URL", "Container from public video URL", "Chunked INIT/APPEND/FINALIZE"],
    ["Auth", "OAuth 2.0 + Page tokens", "Facebook Login + linked Page", "OAuth 2.0 PKCE"],
    ["Review gate", "App Review + Business Verification", "App Review (instagram_content_publish)", "Developer account approval"],
  ], MX, 1.55, 12.13, [2.1, 3.3, 3.5, 3.23], { fs: 13, rowH: 0.5 });
  s.addText("Pricing and limits reflect last-known public information; verify before committing budget.", { x: MX, y: 6.5, w: 12, h: 0.35, fontSize: 12, italic: true, color: C.mute, margin: 0, isTextBox: true });
}

// ---------- 5 DIVIDER A
divider("A", "Architecture", "Six layers from client to platform APIs, with an async media pipeline at the core.", ["Layers", "Pipelines", "Data"]);

// ---------- 6 ARCH ISO
{
  const s = slide("System architecture in six layers", "ARCHITECTURE", "Clients talk to an edge layer (CDN, WAF, gateway, auth). Stateless services handle composition, upload, scheduling and platform adapters. A queue-driven media pipeline performs transcoding, photo-to-video generation and moderation. Data lives in Postgres, Redis, object storage and a search index. Outbound adapters publish to Facebook, Instagram and X.");
  s.addImage({ path: A("iso-architecture.png"), x: 0.5, y: 1.35, w: 8.3, h: 5.53 });
  card(s, 9.0, 1.5, 3.75, 5.3);
  s.addText("Why this shape", { x: 9.25, y: 1.62, w: 3.3, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, [
    "Stateless services scale horizontally behind the gateway",
    "Heavy work (video, AI) is isolated on queues and GPU/CPU pools",
    "Adapters are the only code that knows platform rules",
    "Object storage + CDN keep media off the app servers",
    "Every layer is replaceable per tier (managed in Basic, self-run at Advanced)",
  ], 9.2, 2.1, 3.4, 4.6, 14);
}

// ---------- 7 SERVICES
{
  const s = slide("Service catalog", "ARCHITECTURE", "Services are deployed as one modular monolith at Basic tier and split into independent services as load and team size grow.");
  table(s, [
    ["Service", "Responsibility", "Scales with", "Basic", "Advanced"],
    ["Gateway + Auth", "Sessions, OAuth, rate limits, tenant isolation", "Requests", "Managed gateway", "Multi-region, WAF rules"],
    ["Composer", "Canonical post model, drafts, templates", "Active creators", "In monolith", "Own service"],
    ["Upload", "Resumable (tus-style) chunk upload to object storage", "Upload GB", "Presigned URLs", "Edge ingest points"],
    ["Media pipeline", "Transcode, thumbnails, captions, loudness", "Video minutes", "Managed transcoder", "Spot ffmpeg fleet"],
    ["Photo-to-Video", "Image to motion clip generation", "Clips / GPU hours", "Vendor API", "Reserved GPU fleet"],
    ["Moderation", "Automated safety checks + review queue", "Items", "Vendor API", "Models + human review"],
    ["Scheduler", "Timed publishes, retries, backoff", "Scheduled posts", "DB-backed cron", "Distributed queue"],
    ["Social adapters", "Facebook, Instagram, X publish + insights", "Connected accounts", "3 modules", "3 services + circuit breakers"],
    ["Analytics", "Insights ingestion, dashboards", "Events", "Postgres rollups", "Stream + warehouse"],
  ], MX, 1.5, 12.13, [1.9, 4.4, 1.8, 1.9, 2.13], { fs: 12, rowH: 0.5 });
}

// ---------- 8 TEXT FLOW
{
  const s = slide("Text post flow", "ARCHITECTURE  |  TEXT", "Text posts are the lightest workload: validate, fan out through adapters, record platform post IDs.");
  const steps = [["1", "Compose", "Editor validates length per network"], ["2", "Validate", "Policy + link checks"], ["3", "Queue", "One job per target network"], ["4", "Adapt", "Map to FB / IG caption / X post"], ["5", "Publish", "Call platform API with account token"], ["6", "Record", "Store post IDs, schedule insights"]];
  steps.forEach(([k, t, d], i) => {
    const x = MX + i * 2.05;
    card(s, x, 1.9, 1.9, 2.5);
    icon(s, k, x + 0.62, 2.05, [C.fb, C.violet, C.cyan, C.ig, C.green, C.amber][i], 0.65);
    s.addText(t, { x: x + 0.1, y: 2.8, w: 1.7, h: 0.4, fontSize: 16, bold: true, color: C.text, align: "center", margin: 0, isTextBox: true });
    s.addText(d, { x: x + 0.1, y: 3.25, w: 1.7, h: 1.0, fontSize: 12, color: C.sub, align: "center", margin: 0, isTextBox: true, valign: "top" });
  });
  card(s, MX, 4.7, 12.13, 2.1);
  bullets(s, [
    ["Idempotency:", "each job carries a client-generated key so a retry never double-posts."],
    ["Failure handling:", "exponential backoff on 429/5xx; permanent errors (expired token, policy) surface to the user."],
    ["Per-network rules:", "X text is length-limited; Instagram has no text-only post, so text becomes a caption on an image or video."],
  ], MX + 0.3, 4.85, 11.6, 1.9, 14);
}

// ---------- 9 VIDEO UPLOAD PIPELINE
{
  const s = slide("Video upload pipeline", "ARCHITECTURE  |  VIDEO", "Resumable uploads go straight to object storage via presigned URLs. A completion event triggers probe, transcode, thumbnail, moderation, then the asset becomes publishable.");
  const steps = [["Upload", "Chunked, resumable, direct to storage"], ["Probe", "ffprobe: codec, duration, rotation"], ["Transcode", "1080p / 720p / 480p H.264 + AAC, 9:16 and 16:9"], ["Enhance", "Thumbnails, captions, loudness"], ["Moderate", "Automated checks, human queue"], ["Publish", "Platform-specific rendition"]];
  steps.forEach(([t, d], i) => {
    const x = MX + i * 2.05;
    card(s, x, 1.7, 1.9, 2.3, i === 2 ? "1C2A6B" : C.card);
    s.addText(t, { x: x + 0.1, y: 1.85, w: 1.7, h: 0.4, fontSize: 17, bold: true, color: [C.fb, C.cyan, C.ig, C.violet, C.amber, C.green][i], align: "center", margin: 0, isTextBox: true });
    s.addText(d, { x: x + 0.1, y: 2.4, w: 1.7, h: 1.5, fontSize: 12, color: C.sub, align: "center", margin: 0, isTextBox: true, valign: "top" });
  });
  table(s, [
    ["Network", "Delivery format", "Notes"],
    ["Facebook", "MP4 H.264/AAC, 9:16 for Reels", "Resumable upload to rupload host or hosted file URL"],
    ["Instagram", "MP4 H.264/AAC, public HTTPS URL", "Container created from video_url, poll status, then publish"],
    ["X", "MP4 H.264/AAC", "Chunked media upload, wait for processing, attach media_id"],
  ], MX, 4.35, 12.13, [1.8, 4.6, 5.73], { fs: 13, rowH: 0.5 });
}

// ---------- 10 PHOTO TO VIDEO
{
  const s = slide("Photo-to-video pipeline", "ARCHITECTURE  |  AI MOTION", "Photo-to-video is the most expensive per-unit workload, which is why it has its own queue, quota and cost line. Basic tier uses a vendor API; Medium self-hosts a small GPU pool; Advanced runs a reserved GPU fleet.");
  s.addImage({ path: A("iso-photo-to-video.png"), x: MX, y: 1.5, w: 7.2, h: 3.65 });
  card(s, 8.0, 1.5, 4.73, 3.65);
  s.addText("Job lifecycle", { x: 8.25, y: 1.6, w: 4, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, ["Upload still, pick motion preset or prompt", "Safety check on the input image", "Generate 3-10 s clip on the GPU queue", "Add music, captions and watermark rules", "Output joins the normal video pipeline"], 8.2, 2.05, 4.4, 3.0, 14);
  const k = [["$0.20", "per clip, Basic (vendor)", C.ig], ["$0.08", "per clip, Medium (own GPUs)", C.violet], ["$0.03", "per clip, Advanced (reserved)", C.green]];
  k.forEach(([b, l, col], i) => stat(s, b, l, MX + i * 4.1, 5.4, 3.9, col));
}

// ---------- 11 ADAPTERS
{
  const s = slide("Per-network publishing adapters", "ARCHITECTURE", "The adapter interface keeps the rest of the system network-agnostic: publish(post, account), getStatus(id), fetchInsights(id), refreshToken(account).");
  const cols = [
    ["Facebook", C.fb, ["Page access token per Page", "Text, link, photo, video, Reels, Stories", "Resumable upload for large video", "Webhooks for feed and comments", "Free API, App Review required"]],
    ["Instagram", C.ig, ["Business/Creator account linked to a Page", "Feed, Reels, carousels, Stories", "Two-step: create container, then publish", "Needs a publicly reachable media URL", "Daily API publishing cap applies"]],
    ["X (Twitter)", "6B7587", ["OAuth 2.0 user context (PKCE)", "Posts with up to 4 images or 1 video", "Chunked media upload, poll processing", "Paid tiers set monthly post caps", "Tightest rate limits of the three"]],
  ];
  cols.forEach(([t, col, items], i) => {
    const x = MX + i * 4.1;
    card(s, x, 1.55, 3.9, 5.2);
    s.addShape(pres.ShapeType.roundRect, { x: x + 0.25, y: 1.8, w: 3.4, h: 0.55, rectRadius: 0.1, fill: { color: col }, line: { color: col, width: 0 } });
    s.addText(t, { x: x + 0.25, y: 1.8, w: 3.4, h: 0.55, fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true });
    bullets(s, items, x + 0.25, 2.55, 3.45, 4.1, 14);
  });
}

// ---------- 12 DATA MODEL
{
  const s = slide("Data model and storage", "ARCHITECTURE  |  DATA", "Core tables are small; object storage dominates cost. Tokens are encrypted with a KMS-managed key and never logged.");
  table(s, [
    ["Entity", "Key fields", "Store"],
    ["User / Workspace", "id, plan tier, quotas, billing ref", "Postgres"],
    ["ConnectedAccount", "network, external id, encrypted token, scopes, expiry", "Postgres (encrypted)"],
    ["Post", "id, workspace, kind (text/video/p2v/upload), status, schedule", "Postgres"],
    ["PostTarget", "post id, network, account, idempotency key, platform post id, state", "Postgres"],
    ["MediaAsset", "id, source key, renditions[], duration, moderation state", "Postgres + object storage"],
    ["Job", "type, payload, attempts, cost units, result", "Queue + Postgres"],
    ["InsightSnapshot", "post target id, metrics, captured at", "Postgres / warehouse"],
  ], MX, 1.5, 7.6, [1.9, 3.9, 1.8], { fs: 12, rowH: 0.55 });
  card(s, 8.5, 1.5, 4.23, 4.9);
  s.addText("Retention rules", { x: 8.75, y: 1.62, w: 3.8, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, ["Source uploads: keep 30 days after publish, then archive", "Renditions: keep while post is live", "AI inputs and outputs: 90 days unless saved", "Tokens: delete on disconnect, revoke at the platform", "Audit log: 13 months"], 8.7, 2.1, 3.9, 4.2, 14);
}

// ---------- 13 DIVIDER B
divider("B", "Facebook integration", "Login, permissions, Page and Reels publishing, Instagram through the same Graph API, plus X for completeness.", ["Auth", "Publish", "Review"]);

// ---------- 14 FB AUTH
{
  const s = slide("Facebook Login and permissions", "FACEBOOK  |  AUTH", "Flow: user clicks Connect, Facebook Login dialog, authorization code, server exchanges for a user token, then a long-lived token, then fetch the user's Pages and their Page access tokens. Store only what is needed, encrypted.");
  const steps = [["1", "Connect", "Redirect to Facebook Login with scopes"], ["2", "Consent", "User picks Pages and Instagram accounts"], ["3", "Exchange", "Server swaps code for user token, then long-lived token"], ["4", "Pages", "GET /me/accounts returns Page tokens"], ["5", "Store", "Encrypt with KMS, record scopes and expiry"]];
  steps.forEach(([k, t, d], i) => {
    const x = MX + i * 2.46;
    card(s, x, 1.55, 2.32, 1.9);
    icon(s, k, x + 0.15, 1.7, C.fb, 0.5);
    s.addText(t, { x: x + 0.75, y: 1.72, w: 1.5, h: 0.4, fontSize: 16, bold: true, color: C.text, margin: 0, isTextBox: true });
    s.addText(d, { x: x + 0.15, y: 2.3, w: 2.05, h: 1.05, fontSize: 12, color: C.sub, margin: 0, isTextBox: true, valign: "top" });
  });
  table(s, [
    ["Permission", "Why we need it"],
    ["pages_show_list", "List the Pages the user manages"],
    ["pages_manage_posts", "Create, edit, delete Page posts"],
    ["pages_read_engagement", "Read Page content and engagement for insights"],
    ["publish_video", "Publish video and Reels to Pages"],
    ["instagram_basic", "Read the linked Instagram professional account"],
    ["instagram_content_publish", "Publish photos, video, Reels to Instagram"],
    ["instagram_manage_insights", "Read Instagram analytics"],
    ["business_management", "Work with Business Manager owned assets"],
  ], MX, 3.7, 12.13, [3.6, 8.53], { fs: 12, rowH: 0.34 });
}

// ---------- 15 FB PUBLISH FLOWS + CODE
{
  const s = slide("Publishing to a Facebook Page", "FACEBOOK  |  PUBLISH", "Text and photo posts use /feed and /photos. Reels use a three-phase flow: start, upload bytes to the returned upload_url, finish. Always poll the video status before telling the user it is live. See src/facebook/publish.js in this folder for a runnable reference.");
  table(s, [
    ["Content", "Endpoint", "Key parameters"],
    ["Text / link", "POST /{page-id}/feed", "message, link"],
    ["Photo", "POST /{page-id}/photos", "url or source, caption"],
    ["Video", "POST /{page-id}/videos", "file_url or resumable upload, description"],
    ["Reel", "POST /{page-id}/video_reels", "upload_phase: start, then finish with video_state"],
  ], MX, 1.5, 6.2, [1.3, 2.5, 2.4], { fs: 12, rowH: 0.5 });
  card(s, 7.0, 1.5, 5.73, 5.2, "0A1030");
  const code = [
    "// 1. start",
    "const { video_id, upload_url } = await post(",
    "  `/${pageId}/video_reels`,",
    "  { upload_phase: 'start' });",
    "// 2. upload bytes",
    "await fetch(upload_url, { method: 'POST',",
    "  headers: { Authorization: `OAuth ${tok}`,",
    "    offset: '0', file_size: String(size) },",
    "  body: stream });",
    "// 3. finish and publish",
    "await post(`/${pageId}/video_reels`, {",
    "  upload_phase: 'finish', video_id,",
    "  video_state: 'PUBLISHED',",
    "  description: caption });",
  ].join("\n");
  s.addText(code, { x: 7.2, y: 1.65, w: 5.35, h: 4.9, fontFace: "Courier New", fontSize: 12, color: "9BE7FF", margin: 0.05, isTextBox: true, valign: "top" });
  card(s, MX, 4.25, 6.2, 2.45);
  bullets(s, [
    "Use Page access tokens, not the user token, for Page publishing",
    "Poll the video status until it is ready before reporting success",
    "Send a client idempotency key and store the returned id",
    "Respect the app-level and Page-level rate limit headers",
  ], MX + 0.25, 4.4, 5.8, 2.2, 14);
}

// ---------- 16 INSTAGRAM
{
  const s = slide("Instagram through the Facebook Graph API", "FACEBOOK  |  INSTAGRAM", "Instagram publishing requires a professional account linked to a Facebook Page, the instagram_content_publish permission, and media at a public HTTPS URL. Create a container, poll its status_code until FINISHED, then call media_publish.");
  const steps = [["Container", "POST /{ig-user-id}/media with media_type REELS and video_url or image_url + caption"], ["Poll", "GET /{container-id}?fields=status_code until FINISHED (or ERROR)"], ["Publish", "POST /{ig-user-id}/media_publish with creation_id"], ["Verify", "GET /{media-id} for permalink; store id"]];
  steps.forEach(([t, d], i) => {
    const x = MX + i * 3.05;
    card(s, x, 1.55, 2.9, 2.4);
    icon(s, String(i + 1), x + 0.2, 1.7, C.ig, 0.55);
    s.addText(t, { x: x + 0.9, y: 1.78, w: 1.9, h: 0.4, fontSize: 18, bold: true, color: C.text, margin: 0, isTextBox: true });
    s.addText(d, { x: x + 0.2, y: 2.4, w: 2.55, h: 1.5, fontSize: 12, color: C.sub, margin: 0, isTextBox: true, valign: "top" });
  });
  card(s, MX, 4.2, 6.0, 2.55);
  s.addText("Requirements checklist", { x: MX + 0.25, y: 4.3, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, ["Instagram Business or Creator account", "Linked to a Facebook Page the user manages", "Public, fetchable HTTPS media URL (signed CDN URL works)", "Daily API publishing limit applies"], MX + 0.2, 4.75, 5.6, 2.0, 14);
  card(s, 6.85, 4.2, 5.88, 2.55);
  s.addText("Photo-to-video fit", { x: 7.1, y: 4.3, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, ["AI clip is rendered 9:16 H.264/AAC MP4", "Stored on CDN with a short-lived signed URL", "Container creation points at that URL", "Add AI-generated disclosure label where required"], 7.05, 4.75, 5.5, 2.0, 14);
}

// ---------- 17 X
{
  const s = slide("X (Twitter) publishing", "FACEBOOK  |  X API", "X API v2 uses OAuth 2.0 with PKCE for user context. Posting is POST /2/tweets. Media goes through the chunked media upload flow and must finish processing before it is attached.");
  table(s, [
    ["Step", "Call", "Detail"],
    ["Authorize", "OAuth 2.0 PKCE", "Scopes: tweet.read, tweet.write, users.read, offline.access"],
    ["Upload init", "Media upload (initialize)", "Declare media type, total bytes, category (video)"],
    ["Upload append", "Media upload (append)", "Send 1-5 MB segments with segment index"],
    ["Finalize", "Media upload (finalize)", "Poll processing_info until succeeded"],
    ["Post", "POST /2/tweets", "{ text, media: { media_ids: [id] } }"],
  ], MX, 1.55, 12.13, [2.0, 3.5, 6.63], { fs: 13, rowH: 0.5 });
  card(s, MX, 4.8, 12.13, 1.95);
  bullets(s, [
    ["Budget impact:", "X API is the only one of the three networks with a paid access fee; it is the largest single API cost line at every tier."],
    ["Plan for change:", "X has revised access tiers and pricing repeatedly; keep the adapter behind a feature flag and re-check pricing each quarter."],
  ], MX + 0.3, 4.95, 11.5, 1.7, 14);
}

// ---------- 18 WEBHOOKS / REVIEW
{
  const s = slide("Webhooks, limits and App Review", "FACEBOOK  |  OPERATIONS", "App Review is the schedule risk: plan a screencast per permission and test with real Pages. Webhook verification uses the app secret signature header; verify every delivery.");
  card(s, MX, 1.55, 5.95, 5.2);
  s.addText("Run-time", { x: MX + 0.25, y: 1.65, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, [
    ["Webhooks:", "subscribe to Page feed and Instagram comments/mentions; verify X-Hub-Signature-256."],
    ["Rate limits:", "read usage headers; back off before the cap, not after."],
    ["Tokens:", "refresh long-lived tokens ahead of expiry; handle error 190 by prompting re-connect."],
    ["Idempotency:", "store platform post ids; never re-send on ambiguous timeouts without checking."],
  ], MX + 0.2, 2.1, 5.6, 4.6, 14);
  card(s, 6.78, 1.55, 5.95, 5.2);
  s.addText("Go-live checklist", { x: 7.03, y: 1.65, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, [
    "Business Verification complete for the Meta Business",
    "Privacy policy and data deletion callback URLs live",
    "App Review approved for each requested permission",
    "Screencasts and test users prepared",
    "Switch app from Development to Live mode",
    "Annual data-use certification tracked on the calendar",
  ], 7.0, 2.1, 5.6, 4.6, 14);
}

// ---------- 19 DIVIDER C
divider("C", "Tiers and operations cost", "Basic, Medium and Advanced: the same architecture at three scales, costed line by line in USD per month.", ["Basic", "Medium", "Advanced"]);

// ---------- 20 TIERS
{
  const s = slide("Three tiers, one architecture", "TIERS", "Tier assumptions: " + ["basic", "medium", "advanced"].map((k) => `${TIERS[k].name}: ${TIERS[k].mau.toLocaleString()} MAU, ${TIERS[k].videos.toLocaleString()} videos/mo, ${TIERS[k].p2v.toLocaleString()} photo-to-video clips/mo`).join("; ") + ".");
  s.addImage({ path: A("iso-tiers.png"), x: 0.4, y: 1.45, w: 5.6, h: 3.36 });
  table(s, [
    ["", "Basic", "Medium", "Advanced"],
    ["Stage", "Launch / MVP", "Growth", "Scale / Enterprise"],
    ["Monthly active users", "10,000", "250,000", "3,000,000"],
    ["Videos per month", "3,000", "60,000", "1,200,000"],
    ["Photo-to-video clips", "1,500", "40,000", "1,000,000"],
    ["Text posts per month", "60,000", "2.5 M", "60 M"],
    ["Egress per month", "2 TB", "90 TB", "900 TB"],
    ["Availability target", "99.5%", "99.9%", "99.99%"],
    ["Team", "1-3 engineers", "8-15", "40+"],
  ], 6.2, 1.5, 6.53, [2.2, 1.45, 1.45, 1.43], { fs: 12, rowH: 0.42 });
  const t = ["basic", "medium", "advanced"];
  t.forEach((k, i) => stat(s, fmt(R[k].total), TIERS[k].name + " total / month", MX + i * 4.1, 5.35, 3.9, [C.fb, C.violet, C.ig][i]));
}

// ---------- 21-23 COST per tier
function costSlide(key, color, notes) {
  const r = R[key], t = TIERS[key];
  const s = slide(`${t.name} tier: monthly operations cost`, `COSTS  |  ${t.tag.toUpperCase()}`, notes);
  const rows = [["Cost line", "USD / month"]];
  Object.entries(r.lines).forEach(([k, v]) => rows.push([k, fmt(v)]));
  t.fixed.forEach(([k, v]) => rows.push([k, fmt(v)]));
  t.api.forEach(([k, v]) => rows.push([k, fmt(v)]));
  t.humanOps.forEach(([k, v]) => rows.push([k, fmt(v)]));
  rows.push(["TOTAL", fmt(r.total)]);
  table(s, rows, MX, 1.45, 7.3, [5.6, 1.7], { fs: 11, rowH: 0.27, head: color === C.fb ? "1B3F8F" : "1D2C6B" });
  // chart
  const cats = ["Media (variable)", "Fixed infra", "Platform APIs", "People"];
  const vals = [r.variable, r.fixed, r.api, r.human];
  s.addChart(pres.charts.DOUGHNUT, [{ name: "Cost", labels: cats, values: vals }], {
    x: 8.1, y: 1.4, w: 4.7, h: 3.2, holeSize: 55, chartColors: [C.ig, C.violet, C.cyan, C.amber],
    showLegend: true, legendPos: "b", legendColor: "C3CFFF", legendFontSize: 11, legendFontFace: "Calibri",
    showPercent: true, showValue: false, dataLabelColor: "FFFFFF", dataLabelFontSize: 11, dataBorder: { pt: 1, color: C.bg },
    showTitle: true, title: "Cost mix", titleColor: "FFFFFF", titleFontSize: 14,
  });
  stat(s, fmt(r.total), "total per month", 8.1, 4.8, 2.25, color);
  stat(s, "$" + r.perMAU.toFixed(2), "per MAU per month", 10.5, 4.8, 2.25, C.cyan);
  s.addText(`Per video (media only): $${r.perVideo.toFixed(3)}   |   Per photo-to-video clip: $${r.perP2V.toFixed(2)}`, { x: 8.1, y: 6.2, w: 4.7, h: 0.5, fontSize: 12, color: C.sub, margin: 0, isTextBox: true, valign: "top" });
  return s;
}
costSlide("basic", C.fb, "Basic tier: managed services, vendor AI, part-time ops. People are the dominant line even at this size, which is typical; if the founders do ops themselves, the cash cost falls to roughly the infra plus API lines. X API access is the largest non-people line. Assumptions are in costmodel.js.");
costSlide("medium", C.violet, "Medium tier: Kubernetes, HA database, a small self-hosted GPU pool for photo-to-video, and a real SRE and trust and safety function. X Pro-class access dominates API spend; verify current X pricing before committing.");
costSlide("advanced", C.ig, "Advanced tier: multi-region, reserved GPUs, Kafka-class streaming, and sizeable people cost. The X line is a placeholder for a negotiated enterprise contract. Per-unit media costs are lowest here thanks to committed-use discounts and spot capacity.");

// ---------- 24 COMPARISON CHART
{
  const s = slide("Tier comparison: where the money goes", "COSTS  |  COMPARISON", "Stacked bar of the four cost groups for each tier. Basic looks tiny next to Advanced because the scale difference is 300x in users; per-user cost actually falls with scale.");
  const k = ["basic", "medium", "advanced"];
  s.addChart(pres.charts.BAR, [
    { name: "Media (variable)", labels: k.map((x) => TIERS[x].name), values: k.map((x) => Math.round(R[x].variable)) },
    { name: "Fixed infra", labels: k.map((x) => TIERS[x].name), values: k.map((x) => Math.round(R[x].fixed)) },
    { name: "Platform APIs", labels: k.map((x) => TIERS[x].name), values: k.map((x) => Math.round(R[x].api)) },
    { name: "People", labels: k.map((x) => TIERS[x].name), values: k.map((x) => Math.round(R[x].human)) },
  ], {
    x: MX, y: 1.45, w: 7.4, h: 5.3, barDir: "col", barGrouping: "stacked", chartColors: [C.ig, C.violet, C.cyan, C.amber],
    showLegend: true, legendPos: "b", legendColor: "C3CFFF", legendFontSize: 12, legendFontFace: "Calibri",
    catAxisLabelColor: "C3CFFF", valAxisLabelColor: "C3CFFF", catAxisLabelFontSize: 13, valAxisLabelFontSize: 11, valAxisLabelFormatCode: "$#,##0",
    valGridLine: { color: "2A3A7A", size: 0.5 }, catGridLine: { style: "none" },
    showValue: false, showTitle: true, title: "Monthly cost by group (USD)", titleColor: "FFFFFF", titleFontSize: 14, valAxisLineShow: false,
  });
  table(s, [
    ["Metric", "Basic", "Medium", "Advanced"],
    ["Total / month", fmt(R.basic.total), fmt(R.medium.total), fmt(R.advanced.total)],
    ["Annual run-rate", fmt(R.basic.total * 12), fmt(R.medium.total * 12), fmt(R.advanced.total * 12)],
    ["Infra + APIs only", fmt(R.basic.infra + R.basic.api), fmt(R.medium.infra + R.medium.api), fmt(R.advanced.infra + R.advanced.api)],
    ["Per MAU", "$" + R.basic.perMAU.toFixed(2), "$" + R.medium.perMAU.toFixed(2), "$" + R.advanced.perMAU.toFixed(2)],
    ["People share", Math.round((R.basic.human / R.basic.total) * 100) + "%", Math.round((R.medium.human / R.medium.total) * 100) + "%", Math.round((R.advanced.human / R.advanced.total) * 100) + "%"],
  ], 8.2, 1.6, 4.53, [1.6, 0.95, 0.99, 0.99], { fs: 11, rowH: 0.5 });
  s.addText("People cost can be zero cash in a founder-run Basic tier; use the infra + APIs row for a lean-cash view.", { x: 8.2, y: 4.8, w: 4.5, h: 0.9, fontSize: 12, italic: true, color: C.mute, margin: 0, isTextBox: true, valign: "top" });
}

// ---------- 25 PER PLATFORM
{
  const s = slide("Cost by platform: Facebook, Instagram, X", "COSTS  |  PER NETWORK", "API fees: Facebook and Instagram Graph APIs are free; X is paid. Engineering overhead is an estimate of adapter maintenance in engineer-months per year (API version upgrades, review renewals, bug fixes) and is the real recurring cost of the free APIs.");
  table(s, [
    ["", "Facebook", "Instagram", "X (Twitter)"],
    ["API access fee, Basic", "$0", "$0", fmt(TIERS.basic.api[0][1])],
    ["API access fee, Medium", "$0", "$0", fmt(TIERS.medium.api[0][1])],
    ["API access fee, Advanced", "$0", "$0", fmt(TIERS.advanced.api[0][1]) + " (placeholder)"],
    ["Adapter upkeep (eng-months/yr) Basic", "1", "1", "0.5"],
    ["Adapter upkeep Medium", "2", "2", "1.5"],
    ["Adapter upkeep Advanced", "6", "5", "4"],
    ["Approval burden", "App Review + Business Verification", "App Review, linked Page", "Developer account tier"],
    ["Main risk", "Permission rejection delays launch", "Public media URL + daily cap", "Pricing and tier changes"],
  ], MX, 1.55, 12.13, [3.6, 2.8, 2.8, 2.93], { fs: 12, rowH: 0.5 });
  s.addText("Adapter upkeep numbers are planning estimates, not benchmarks.", { x: MX, y: 6.4, w: 12, h: 0.35, fontSize: 12, italic: true, color: C.mute, margin: 0, isTextBox: true });
}

// ---------- 26 UNIT ECONOMICS
{
  const s = slide("Unit economics", "COSTS  |  PER UNIT", "Unit costs fall with scale because of committed-use discounts, spot capacity and cheaper egress. Use these to price plans: for example a creator plan including 20 photo-to-video clips costs about $4 at Basic and under $1 at Advanced in generation alone.");
  const k = ["basic", "medium", "advanced"];
  s.addChart(pres.charts.BAR, [{ name: "Photo-to-video $/clip", labels: k.map((x) => TIERS[x].name), values: k.map((x) => R[x].u.p2vClip) }], {
    x: MX, y: 1.5, w: 4.0, h: 3.2, barDir: "col", chartColors: [C.ig], showValue: true, dataLabelPosition: "outEnd", dataLabelColor: "FFFFFF", dataLabelFontSize: 12, dataLabelFormatCode: "$0.00",
    catAxisLabelColor: "C3CFFF", valAxisLabelColor: "C3CFFF", valGridLine: { color: "2A3A7A", size: 0.5 }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "Photo-to-video, $ per clip", titleColor: "FFFFFF", titleFontSize: 13, valAxisLabelFormatCode: "$0.00",
  });
  s.addChart(pres.charts.BAR, [{ name: "$/MAU", labels: k.map((x) => TIERS[x].name), values: k.map((x) => +R[x].perMAU.toFixed(2)) }], {
    x: 4.75, y: 1.5, w: 4.0, h: 3.2, barDir: "col", chartColors: [C.violet], showValue: true, dataLabelPosition: "outEnd", dataLabelColor: "FFFFFF", dataLabelFontSize: 12, dataLabelFormatCode: "$0.00",
    catAxisLabelColor: "C3CFFF", valAxisLabelColor: "C3CFFF", valGridLine: { color: "2A3A7A", size: 0.5 }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "Total cost, $ per MAU per month", titleColor: "FFFFFF", titleFontSize: 13, valAxisLabelFormatCode: "$0.00",
  });
  s.addChart(pres.charts.BAR, [{ name: "$/video", labels: k.map((x) => TIERS[x].name), values: k.map((x) => +R[x].perVideo.toFixed(3)) }], {
    x: 8.9, y: 1.5, w: 3.85, h: 3.2, barDir: "col", chartColors: [C.cyan], showValue: true, dataLabelPosition: "outEnd", dataLabelColor: "FFFFFF", dataLabelFontSize: 12, dataLabelFormatCode: "$0.000",
    catAxisLabelColor: "C3CFFF", valAxisLabelColor: "C3CFFF", valGridLine: { color: "2A3A7A", size: 0.5 }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "Media cost, $ per video", titleColor: "FFFFFF", titleFontSize: 13, valAxisLabelFormatCode: "$0.00",
  });
  card(s, MX, 4.95, 12.13, 1.8);
  bullets(s, [
    ["Biggest lever at Basic:", "photo-to-video vendor price and the X API fee."],
    ["Biggest lever at Medium:", "GPU utilization; queue batching can halve per-clip cost."],
    ["Biggest lever at Advanced:", "committed egress, spot transcoding and people productivity."],
  ], MX + 0.3, 5.1, 11.5, 1.6, 14);
}

// ---------- 27 OPS
{
  const s = slide("Operations: staffing, reliability and security", "OPERATIONS", "Operations cost is not only cloud bills. Staffing, on-call, compliance and trust and safety grow with scale. The table summarizes what each tier needs.");
  table(s, [
    ["Area", "Basic", "Medium", "Advanced"],
    ["On-call", "Founders, business hours + alerts", "Rotation of 4-6", "Follow-the-sun, incident commander"],
    ["Observability", "Managed logs + uptime checks", "Metrics, traces, SLO dashboards", "Full tracing, anomaly detection, error budgets"],
    ["Security", "Secrets manager, dependency scans", "WAF, SAST/DAST, pen test yearly", "SOC 2 program, bug bounty, DDoS, key rotation"],
    ["Backups / DR", "Daily snapshots", "PITR, cross-AZ", "Multi-region active-active, quarterly DR drills"],
    ["Trust and safety", "Automated + manual spot check", "Review queue, appeals", "24/7 review, specialist policy team"],
    ["Compliance", "Privacy policy, deletion flow", "GDPR / CCPA processes", "Audits, DPA, regional data residency"],
    ["Release process", "CI + staging", "Canary + feature flags", "Progressive delivery, per-region rollouts"],
  ], MX, 1.5, 12.13, [2.0, 3.2, 3.4, 3.53], { fs: 12, rowH: 0.6 });
}

// ---------- 28 ROADMAP
{
  const s = slide("12-month roadmap", "ROADMAP", "Quarter-by-quarter plan. Quarter 1 is gated by Facebook App Review; start the review process in week 2 with working test builds.");
  const q = [
    ["Q1", "Foundation", ["Auth, composer, text posts", "Facebook Page + Instagram photo publishing", "Submit App Review", "Basic infra live"], C.fb],
    ["Q2", "Video", ["Resumable upload, transcode", "Reels to Facebook and Instagram", "X adapter", "Moderation v1"], C.violet],
    ["Q3", "Photo to video", ["Vendor-based clips", "Presets, music, captions", "Scheduler + insights", "Move to Medium tier"], C.ig],
    ["Q4", "Scale", ["Self-hosted GPU pool", "Multi-AZ, SLOs", "Team plans + billing", "Evaluate Advanced"], C.green],
  ];
  q.forEach(([a, b, items, col], i) => {
    const x = MX + i * 3.05;
    card(s, x, 1.6, 2.9, 5.1);
    pill(s, a, x + 0.25, 1.8, 0.8, col);
    s.addText(b, { x: x + 0.25, y: 2.25, w: 2.5, h: 0.45, fontSize: 20, bold: true, color: C.text, margin: 0, isTextBox: true });
    bullets(s, items, x + 0.2, 2.85, 2.55, 3.7, 14);
  });
}

// ---------- 29 RISKS
{
  const s = slide("Risks and mitigations", "RISKS", "Risks ranked by likelihood times impact. The platform policy risks are the most likely to bite.");
  table(s, [
    ["Risk", "Impact", "Mitigation"],
    ["Facebook App Review delay or rejection", "Launch slips", "Early submission, tight permission scope, screencasts, test Pages"],
    ["X API pricing or tier change", "Cost spike", "Feature flag, quarterly review, price pass-through option"],
    ["Platform API version deprecation", "Publishing breaks", "Version pinning, contract tests, upgrade runway in roadmap"],
    ["AI-generated content policy or misuse", "Account strikes, brand harm", "Input/output moderation, disclosure labels, per-user quotas"],
    ["Cost overrun on photo-to-video", "Margin loss", "Per-plan quotas, queue batching, vendor fallback"],
    ["Token expiry / revocation", "Failed posts", "Proactive refresh, health checks, clear reconnect UX"],
    ["Egress and storage growth", "Bill growth", "Lifecycle rules, rendition limits, committed-use CDN"],
  ], MX, 1.5, 12.13, [3.9, 2.3, 5.93], { fs: 12, rowH: 0.58 });
}

// ---------- 30 ASSUMPTIONS
{
  const s = slide("Assumptions and next steps", "NOTES", "This slide documents what the numbers rest on. Replace unit prices with your own vendor quotes and rerun build/costmodel.js to regenerate every figure in the deck, the HTML explorer and COSTS.md.");
  card(s, MX, 1.55, 6.0, 5.2);
  s.addText("Cost model assumptions", { x: MX + 0.25, y: 1.65, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, [
    "Figures are USD per month planning estimates, not quotes",
    "Cloud unit prices are illustrative list-price assumptions",
    "Transcoding assumes 3 renditions per source minute",
    "X API fee uses last-known public tiers; Advanced is a placeholder",
    "Facebook and Instagram Graph API access has no fee",
    "People cost uses blended loaded monthly rates",
  ], MX + 0.2, 2.1, 5.6, 4.6, 14);
  card(s, 6.85, 1.55, 5.88, 5.2);
  s.addText("Next steps", { x: 7.1, y: 1.65, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.cyan, margin: 0, isTextBox: true });
  bullets(s, [
    "Create the Meta app and Business Manager, start verification",
    "Open an X developer account and confirm current tier pricing",
    "Pick a photo-to-video vendor and negotiate volume pricing",
    "Run the reference Facebook publisher against a test Page",
    "Open index.html to explore tiers and simulate the studio",
  ], 7.05, 2.1, 5.5, 4.6, 14);
}

// ---------- 31 CLOSING
{
  const s = pres.addSlide(); n++;
  s.background = { path: A("bg-cinematic.png") };
  s.addImage({ path: A("hero-command-center-2560.jpg"), x: 0, y: 0, w: W, h: H, transparency: 86, sizing: { type: "cover", w: W, h: H } });
  s.addText("Ship the studio, scale the tiers", { x: 1.0, y: 2.3, w: 11.3, h: 1.2, fontSize: 48, bold: true, color: C.text, align: "center", margin: 0, isTextBox: true, fit: "shrink" });
  s.addText("Compose once. Publish to Facebook, Instagram and X. Grow from Basic to Advanced without a rewrite.", { x: 1.5, y: 3.6, w: 10.3, h: 0.9, fontSize: 20, color: C.sub, align: "center", margin: 0, isTextBox: true });
  s.addText("Back to menu", { x: 5.4, y: 5.0, w: 2.5, h: 0.55, fontSize: 16, bold: true, color: "FFFFFF", fill: { color: C.fb }, align: "center", valign: "middle", hyperlink: { slide: 2 }, margin: 0, isTextBox: true });
  s.addNotes("Closing slide.");
}

pres.writeFile({ fileName: path.join(__dirname, "..", "Social-Studio-3D-Cinematic-Deck.pptx") }).then((f) => console.log("wrote", f, "slides", n));
