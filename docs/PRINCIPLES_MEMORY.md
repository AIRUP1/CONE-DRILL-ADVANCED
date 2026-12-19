# Movement principles ("memory")

`shared/principlesLibrary.ts` maps training principles to the movements the app analyses
(40, 5-10-5, 3-cone, vertical, broad, Illinois, sprint start/accel/max-velocity/race, catching).

**Where it shows up**
- `/principles` page: pick a movement → matched principles, what to look for on film, how to apply, BMG templates.
- Results page: a "Principles that match this movement" panel.
- AI prompt: `runBiomechanicalAnalysis` appends the matched principles (labelled *not evidence of what the athlete did*).

**Sources (paraphrased, cited at section level)**
- NSCA *Essentials of S&C*, 4th ed. — the supplied PDF has only the TOC and chapters 1–3 (biomechanics, neuromuscular, bioenergetics). Speed/agility/plyometric chapters were **not** provided, so no principle claims them.
- NSCA 3rd-ed. instructor slide deck (zip supplied later): ch.16 plyometrics, ch.17 speed/agility, ch.19 periodization. Fills the gap left by the 4th-ed. PDF, but it is an older edition and slide text only (figures/tables not extracted). The zip also held a CSCS practice-question docx, which was not used.
- ExRx.net (read 2026-12-06): Sprint, Fitness Components, HIIT, Periodization, Training Principles pages; paraphrased, cited by URL. ExRx itself cites secondary sources (Bompa, Craig, Merlau, Dintiman).
- Workout Beast Guide workbook — coach templates (phases/%1RM, methods, speed block, sport table). Not peer-reviewed.

**Rules**
- `basis: "source"` = stated in the material; `"application"` = our mapping onto a movement (shown as "applied mapping").
- Prescriptions are templates, not individual programming. No injury diagnosis; "exposure" wording only.
- To extend: add a `Principle` to `PRINCIPLES`; tests enforce unique ids and that every drill/sprint movement resolves.
- Open item: the BMG power row is transcribed as written (95–100 % 1RM); a coach should sanity-check it.
