const fs = require("fs");
const path = require("path");
const { R, TIERS } = require("./costmodel");

const data = {};
for (const k of Object.keys(R)) {
  const r = R[k], t = TIERS[k];
  const rows = [
    ...Object.entries(r.lines),
    ...t.fixed, ...t.api, ...t.humanOps,
  ];
  data[k] = {
    name: t.name, tag: t.tag, mau: t.mau, videos: t.videos, p2v: t.p2v, p2vUnit: r.u.p2vClip,
    rows, variable: r.variable, fixed: r.fixed, api: r.api, human: r.human, total: r.total, perMAU: r.perMAU,
  };
}
const tpl = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
fs.writeFileSync(path.join(__dirname, "..", "index.html"), tpl.replace("__DATA__", JSON.stringify(data)));
console.log("index.html written");
