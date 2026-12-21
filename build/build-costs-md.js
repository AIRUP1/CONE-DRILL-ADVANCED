const fs=require('fs');const {R,TIERS,fmt}=require('./costmodel');
let o=`# Operations cost model: Basic, Medium, Advanced

> Planning estimates in USD per month, not quotes. Unit prices are illustrative cloud list-price assumptions. X API pricing reflects last-known public tiers and changes often; Advanced is a placeholder for a negotiated contract. Facebook and Instagram Graph API access has no fee. Regenerate with \`node build/build-costs-md.js\` after editing \`build/costmodel.js\`.

## Summary

| | Basic | Medium | Advanced |
|---|---|---|---|
| Stage | Launch / MVP | Growth | Scale / Enterprise |
| MAU | ${TIERS.basic.mau.toLocaleString()} | ${TIERS.medium.mau.toLocaleString()} | ${TIERS.advanced.mau.toLocaleString()} |
| Videos / month | ${TIERS.basic.videos.toLocaleString()} | ${TIERS.medium.videos.toLocaleString()} | ${TIERS.advanced.videos.toLocaleString()} |
| Photo-to-video clips / month | ${TIERS.basic.p2v.toLocaleString()} | ${TIERS.medium.p2v.toLocaleString()} | ${TIERS.advanced.p2v.toLocaleString()} |
| Media (variable) | ${fmt(R.basic.variable)} | ${fmt(R.medium.variable)} | ${fmt(R.advanced.variable)} |
| Fixed infrastructure | ${fmt(R.basic.fixed)} | ${fmt(R.medium.fixed)} | ${fmt(R.advanced.fixed)} |
| Platform APIs | ${fmt(R.basic.api)} | ${fmt(R.medium.api)} | ${fmt(R.advanced.api)} |
| People | ${fmt(R.basic.human)} | ${fmt(R.medium.human)} | ${fmt(R.advanced.human)} |
| **Total / month** | **${fmt(R.basic.total)}** | **${fmt(R.medium.total)}** | **${fmt(R.advanced.total)}** |
| Annual run-rate | ${fmt(R.basic.total*12)} | ${fmt(R.medium.total*12)} | ${fmt(R.advanced.total*12)} |
| Per MAU / month | $${R.basic.perMAU.toFixed(2)} | $${R.medium.perMAU.toFixed(2)} | $${R.advanced.perMAU.toFixed(2)} |
| Availability target | ${TIERS.basic.slo} | ${TIERS.medium.slo} | ${TIERS.advanced.slo} |

Lean-cash view (infra + APIs, no people): Basic ${fmt(R.basic.infra+R.basic.api)}, Medium ${fmt(R.medium.infra+R.medium.api)}, Advanced ${fmt(R.advanced.infra+R.advanced.api)}.

`;
for(const k of Object.keys(R)){const r=R[k],t=TIERS[k],u=r.u;
o+=`## ${t.name} tier (${t.tag})\n\nTeam: ${t.team}. Unit prices: transcode $${u.transcodePerMin}/source-min x3 renditions, storage $${u.storageGBmo}/GB-mo, egress $${u.egressGB}/GB, photo-to-video $${u.p2vClip}/clip.\n\n| Cost line | USD / month |\n|---|---|\n`;
for(const [a,b] of Object.entries(r.lines))o+=`| ${a} | ${fmt(b)} |\n`;
for(const [a,b] of [...t.fixed,...t.api,...t.humanOps])o+=`| ${a} | ${fmt(b)} |\n`;
o+=`| **Total** | **${fmt(r.total)}** |\n\n`;}
o+=`## Per-platform notes

| | Facebook | Instagram | X |
|---|---|---|---|
| API fee | $0 | $0 | ${fmt(TIERS.basic.api[0][1])} / ${fmt(TIERS.medium.api[0][1])} / ${fmt(TIERS.advanced.api[0][1])} (Basic / Medium / Advanced, last-known) |
| Adapter upkeep (eng-months/yr) | 1 / 2 / 6 | 1 / 2 / 5 | 0.5 / 1.5 / 4 |
| Approval gate | App Review + Business Verification | App Review, linked Page | Developer account tier |

Adapter upkeep values are planning estimates.

## How to change the numbers

Edit \`UNIT\` and \`TIERS\` in \`build/costmodel.js\`, then run \`node build/build-deck.js && node build/build-html.js && node build/build-costs-md.js\`.
`;
fs.writeFileSync('../COSTS.md',o);console.log('COSTS.md');
