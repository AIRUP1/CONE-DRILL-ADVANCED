# Social Studio Platform: 3D cinematic deck, architecture and cost model

| File | What it is |
|---|---|
| `Social-Studio-3D-Cinematic-Deck.pptx` | 31-slide cinematic deck with clickable navigation (Home, Architecture, Facebook, Costs) and speaker notes |
| `index.html` | Interactive 3D explorer: layer stack, studio simulator (real in-browser photo-to-video), cost explorer. Open in a browser |
| `COSTS.md` | Basic / Medium / Advanced monthly cost tables with assumptions |
| `ARCHITECTURE.md` | Layers, pipelines for text, video, upload video and photo-to-video |
| `FACEBOOK_INTEGRATION.md` | Facebook Login, permissions, Page/Reels/Instagram/X publishing, App Review |
| `src/facebook/publish.js` | Dependency-free reference publisher for Page text, Page Reels and Instagram Reels |
| `assets/` | Canva AI hero image plus generated isometric 3D diagrams |
| `build/` | Generators: `costmodel.js` (single source of truth), `build-deck.js`, `build-html.js`, `build-costs-md.js`, `diagrams.js` |

Rebuild after changing assumptions: `cd build && npm install && node diagrams.js && node build-deck.js && node build-html.js && node build-costs-md.js`.

All cost figures are planning estimates, not quotes. X API pricing in particular changes often; verify before budgeting. The studio simulator never calls any social network.
