// Reference Facebook/Instagram publisher using the Graph API (Node 18+, no dependencies).
// For learning and integration testing against a test Page. Not production code:
// add retries, logging, token encryption and error mapping before shipping.
//
// Env: FB_PAGE_ID, FB_PAGE_TOKEN, optional IG_USER_ID, GRAPH_VERSION (default v21.0; use the current version)
// Usage:
//   node publish.js text "Hello from the studio"
//   node publish.js reel ./clip.mp4 "Caption"
//   node publish.js ig-reel https://cdn.example.com/clip.mp4 "Caption"

const fs = require("fs");
const { randomUUID } = require("crypto");

const V = process.env.GRAPH_VERSION || "v21.0";
const GRAPH = `https://graph.facebook.com/${V}`;
const PAGE = process.env.FB_PAGE_ID;
const TOKEN = process.env.FB_PAGE_TOKEN;
const IG = process.env.IG_USER_ID;

async function graph(path, params = {}, method = "POST") {
  const qs = new URLSearchParams({ access_token: TOKEN, ...params });
  const r = method === "GET" ? await fetch(`${GRAPH}${path}?${qs}`) : await fetch(`${GRAPH}${path}`, { method, body: qs });
  const json = await r.json();
  if (json.error) {
    const e = new Error(`${json.error.message} (code ${json.error.code})`);
    e.code = json.error.code; // 190 = token invalid/expired, 4/17/32 = rate limit
    throw e;
  }
  return json;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- Facebook Page: text
async function postText(message) {
  return graph(`/${PAGE}/feed`, { message });
}

// ---- Facebook Page: Reel (start -> upload -> finish)
async function postReel(filePath, description) {
  const size = fs.statSync(filePath).size;
  const start = await graph(`/${PAGE}/video_reels`, { upload_phase: "start" });
  const { video_id, upload_url } = start;

  const up = await fetch(upload_url, {
    method: "POST",
    headers: { Authorization: `OAuth ${TOKEN}`, offset: "0", file_size: String(size) },
    body: fs.readFileSync(filePath), // for large files stream/chunk instead
  });
  const upJson = await up.json();
  if (!upJson.success) throw new Error("Upload failed: " + JSON.stringify(upJson));

  await graph(`/${PAGE}/video_reels`, {
    upload_phase: "finish",
    video_id,
    video_state: "PUBLISHED",
    description,
  });

  // Poll processing status
  for (let i = 0; i < 40; i++) {
    const st = await graph(`/${video_id}`, { fields: "status" }, "GET");
    const phase = st.status && st.status.video_status;
    if (phase === "ready") return { video_id, status: "ready" };
    if (phase === "error") throw new Error("Processing error: " + JSON.stringify(st.status));
    await sleep(3000);
  }
  return { video_id, status: "processing" };
}

// ---- Instagram: Reel from a public HTTPS video URL
async function postInstagramReel(videoUrl, caption) {
  if (!IG) throw new Error("IG_USER_ID not set");
  const container = await graph(`/${IG}/media`, { media_type: "REELS", video_url: videoUrl, caption });
  for (let i = 0; i < 60; i++) {
    const st = await graph(`/${container.id}`, { fields: "status_code" }, "GET");
    if (st.status_code === "FINISHED") break;
    if (st.status_code === "ERROR" || st.status_code === "EXPIRED") throw new Error("Container " + st.status_code);
    await sleep(5000);
  }
  return graph(`/${IG}/media_publish`, { creation_id: container.id });
}

module.exports = { postText, postReel, postInstagramReel, idempotencyKey: () => randomUUID() };

if (require.main === module) {
  (async () => {
    if (!TOKEN || !PAGE) throw new Error("Set FB_PAGE_ID and FB_PAGE_TOKEN");
    const [cmd, a, b] = process.argv.slice(2);
    if (cmd === "text") console.log(await postText(a));
    else if (cmd === "reel") console.log(await postReel(a, b || ""));
    else if (cmd === "ig-reel") console.log(await postInstagramReel(a, b || ""));
    else console.log("Usage: node publish.js text|reel|ig-reel ...");
  })().catch((e) => { console.error("Error:", e.message); process.exit(1); });
}
