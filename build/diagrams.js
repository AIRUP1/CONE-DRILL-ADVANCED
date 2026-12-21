// Renders 3D-looking (isometric / perspective) visuals as PNGs with sharp + SVG.
const sharp = require("sharp");
const path = require("path");
const OUT = path.join(__dirname, "..", "assets");

const FONT = "Carlito, Liberation Sans, DejaVu Sans, sans-serif";

function shade(hex, f) {
  const n = parseInt(hex, 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.min(255, Math.round(r * f)); g = Math.min(255, Math.round(g * f)); b = Math.min(255, Math.round(b * f));
  return [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

// isometric box: center-bottom-ish origin (x,y) = top-face center; w,d footprint; h height
function isoBox(x, y, w, d, h, color, opts = {}) {
  const a = 0.5; // iso y-scale
  const top = [[x, y - d * a], [x + w, y], [x, y + d * a], [x - w, y]];
  const left = [[x - w, y], [x, y + d * a], [x, y + d * a + h], [x - w, y + h]];
  const right = [[x + w, y], [x, y + d * a], [x, y + d * a + h], [x + w, y + h]];
  const p = (pts) => pts.map((q) => q.join(",")).join(" ");
  const glow = opts.glow ? `filter="url(#glow)"` : "";
  return `<g ${glow}>
    <polygon points="${p(left)}" fill="#${shade(color, 0.55)}" stroke="#${shade(color, 1.25)}" stroke-opacity="0.35"/>
    <polygon points="${p(right)}" fill="#${shade(color, 0.78)}" stroke="#${shade(color, 1.25)}" stroke-opacity="0.35"/>
    <polygon points="${p(top)}" fill="#${shade(color, 1.1)}" stroke="#${shade(color, 1.4)}" stroke-opacity="0.6"/>
  </g>`;
}

const defs = `<defs>
  <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <radialGradient id="bgA" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#16265e"/><stop offset="0.55" stop-color="#0a1030"/><stop offset="1" stop-color="#050816"/></radialGradient>
  <radialGradient id="glowB" cx="85%" cy="15%" r="45%"><stop offset="0" stop-color="#e1306c" stop-opacity="0.35"/><stop offset="1" stop-color="#e1306c" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowC" cx="10%" cy="90%" r="50%"><stop offset="0" stop-color="#1877f2" stop-opacity="0.45"/><stop offset="1" stop-color="#1877f2" stop-opacity="0"/></radialGradient>
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.55"/></linearGradient>
</defs>`;

async function bg(name, w = 1920, h = 1080, variant = "dark") {
  // perspective grid floor + glows
  let lines = "";
  const horizon = h * 0.62, cx = w / 2;
  for (let i = -24; i <= 24; i++) {
    lines += `<line x1="${cx + i * 40}" y1="${horizon}" x2="${cx + i * 340}" y2="${h}" stroke="#3d6bff" stroke-opacity="0.14"/>`;
  }
  for (let j = 0; j < 14; j++) {
    const t = Math.pow(j / 13, 2.2);
    const y = horizon + t * (h - horizon);
    lines += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#3d6bff" stroke-opacity="${0.05 + t * 0.14}"/>`;
  }
  let stars = "";
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) stars += `<circle cx="${rnd() * w}" cy="${rnd() * horizon}" r="${0.6 + rnd() * 1.4}" fill="#9fb7ff" fill-opacity="${0.15 + rnd() * 0.5}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${defs}
    <rect width="${w}" height="${h}" fill="url(#bgA)"/><rect width="${w}" height="${h}" fill="url(#glowB)"/><rect width="${w}" height="${h}" fill="url(#glowC)"/>
    ${stars}${lines}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(OUT, name));
}

async function arch() {
  const W = 1500, H = 1000;
  const layers = [
    ["CLIENTS", "Web  |  iOS  |  Android  |  Creator Studio", "2D6BFF"],
    ["EDGE", "CDN  |  WAF  |  API Gateway  |  Auth (OAuth 2.0)", "22A6D9"],
    ["SERVICES", "Compose  |  Upload  |  Scheduler  |  Social Adapters", "7C4DFF"],
    ["MEDIA PIPELINE", "Transcode  |  Photo-to-Video  |  Moderation", "E1306C"],
    ["DATA", "Postgres  |  Redis  |  Object Storage  |  Search", "F59E0B"],
    ["PLATFORM APIs", "Facebook Graph  |  Instagram Graph  |  X API v2", "10B981"],
  ];
  let g = "";
  const cx = 560, baseY = 130, step = 140;
  layers.forEach(([t, s, c], i) => {
    const y = baseY + i * step;
    g += isoBox(cx, y, 430, 170, 38, c, { glow: i === 3 });
    // label on top face
    g += `<g transform="translate(${cx},${y + 8}) scale(1,0.5) skewX(-0)"><text x="0" y="0" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="34" fill="#fff" fill-opacity="0.96" transform="translate(0,0)">${t}</text></g>`;
    // leader line + description to the right
    g += `<line x1="${cx + 430}" y1="${y}" x2="1010" y2="${y}" stroke="#${c}" stroke-opacity="0.8" stroke-dasharray="6 6"/><circle cx="${cx + 430}" cy="${y}" r="6" fill="#${c}"/>`;
    g += `<text x="1030" y="${y - 6}" font-family="${FONT}" font-weight="700" font-size="30" fill="#${shade(c, 1.35)}">${t}</text>`;
    g += `<text x="1030" y="${y + 28}" font-family="${FONT}" font-size="22" fill="#c9d4ff">${s}</text>`;
  });
  // data beams
  g += `<path d="M ${cx} ${baseY + 20} L ${cx} ${baseY + 5 * step - 10}" stroke="#7fb0ff" stroke-width="3" stroke-opacity="0.35" stroke-dasharray="2 10"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs}${g}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(OUT, "iso-architecture.png"));
}

async function towers() {
  const W = 1500, H = 900;
  const specs = [
    ["BASIC", "2D6BFF", 120, 330],
    ["MEDIUM", "7C4DFF", 260, 750],
    ["ADVANCED", "E1306C", 470, 1170],
  ];
  let g = "";
  // ground plate
  g += isoBox(750, 700, 700, 260, 22, "1b2a66");
  specs.forEach(([t, c, h, x]) => {
    const bx = x - 420 + 0;
    const cxp = [330, 750, 1170][specs.findIndex((s) => s[0] === t)];
    const baseY = 690;
    const w = 105, d = 105;
    // stack of slabs for 3D feel
    const n = Math.round(h / 40);
    for (let i = 0; i < n; i++) {
      const y = baseY - i * 40;
      g += isoBox(cxp, y - 40 + 40, w, d * 1.0, 34, c, { glow: i === n - 1 });
    }
    g += `<text x="${cxp}" y="${baseY - n * 40 - 70}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="40" fill="#fff">${t}</text>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs}${g}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(OUT, "iso-tiers.png"));
}

async function filmstrip() {
  const W = 1500, H = 760;
  let g = "";
  // photo card (left) tilted
  g += `<g transform="translate(140,170) skewY(-8)"><rect width="330" height="400" rx="18" fill="#f4f6ff"/><rect x="18" y="18" width="294" height="300" rx="10" fill="#2d4a9c"/>
    <circle cx="230" cy="90" r="34" fill="#ffd166"/><polygon points="18,318 120,170 190,250 240,190 312,318" fill="#162a63"/><polygon points="18,318 90,230 160,318" fill="#0e1c47"/>
    <rect x="18" y="338" width="150" height="14" rx="7" fill="#c9d1ee"/><rect x="18" y="362" width="100" height="12" rx="6" fill="#dfe4f7"/></g>`;
  // arrow
  g += `<path d="M 500 380 L 640 380" stroke="#22d3ee" stroke-width="10" stroke-linecap="round"/><polygon points="640,355 690,380 640,405" fill="#22d3ee"/>`;
  // film frames in perspective (growing)
  const frames = 6;
  for (let i = 0; i < frames; i++) {
    const x = 720 + i * 120, s = 0.55 + i * 0.1;
    const w = 190 * s, h = 250 * s, y = 380 - h / 2 - i * 6;
    g += `<g filter="url(#glow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#0d1233" stroke="#e1306c" stroke-width="3"/>
      <rect x="${x + 8}" y="${y + 14}" width="${w - 16}" height="${h - 28}" rx="6" fill="#${shade("2d4a9c", 0.7 + i * 0.1)}"/>
      <circle cx="${x + w * (0.3 + i * 0.08)}" cy="${y + h * 0.35}" r="${12 * s}" fill="#ffd166"/>
      <polygon points="${x + 8},${y + h - 14} ${x + w * 0.4},${y + h * 0.5} ${x + w - 8},${y + h - 14}" fill="#162a63"/></g>`;
    for (let k = 0; k < 6; k++) g += `<rect x="${x + 2}" y="${y + 8 + k * (h / 6)}" width="5" height="9" fill="#e1306c" fill-opacity="0.8"/>`;
  }
  g += `<polygon points="1330,355 1420,380 1330,405" fill="#e1306c"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs}${g}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(OUT, "iso-photo-to-video.png"));
}

(async () => {
  await bg("bg-cinematic.png");
  await arch();
  await towers();
  await filmstrip();
  console.log("diagrams done");
})();
