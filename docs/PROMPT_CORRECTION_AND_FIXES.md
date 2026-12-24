# Prompt correction + what needed fixing

## 1. The request, corrected

**As received**

> Prompt/task corrector. Intergrate upscale locate videos of movements - example _ Usain Bolt Maureen Green the track athletes Straight line _ providing output from the video of the athlete film. Intergrate the NFL COMBINE VIDEOS DRILLS COD Direction vertical. Broad , suggest what's need to fix correction

**What was unclear**

| Phrase | Problem | Resolved as |
|---|---|---|
| "Maureen Green" | Not a sprinter. | **Maurice Greene** (100 m, 9.79 WR, 1999). |
| "locate videos" | Locate *and* embed? Download? Rights differ. | Locate + **link/embed from the rights-holder only**. No downloading/re-hosting broadcast footage. |
| "upscale" | Of what — the source video, the overlay, the analysis? | Low-res **input** upscaled before pose detection (auto), plus an explicit `/upscale-video` endpoint. Documented limit: upscaling does not add timing information. |
| "providing output from the video of the athlete film" | What output? | **Measured numbers** (splits, step frequency, cuts, flight time, jump distance, joint angles) + the existing AI coaching report, each with an explicit "not measurable because…" list. |
| "NFL COMBINE VIDEOS DRILLS COD Direction vertical. Broad" | Which drills? | The five Combine measurements: **40-yd dash, 20-yd (5-10-5) shuttle, 3-cone, vertical jump, broad jump**. "COD / direction" = shuttle + 3-cone. |
| "suggest what's need to fix correction" | Fix what? | Audit of the uploaded app (section 3) + fixes applied (section 2). |

**Corrected task (reusable prompt)**

```
Extend the Apex Motion athletic movement analyzer:

1. Reference library — straight-line sprint:
   link (do not download) official/broadcast footage of Usain Bolt and Maurice Greene
   100 m races, with start timestamps, and flag that panning broadcast footage supports
   joint angles / step frequency / phase timing but not speed or distance.
2. Reference library — NFL Combine: 40-yard dash, 20-yard shuttle (5-10-5), 3-cone,
   vertical jump, broad jump. For each: protocol, approximate benchmark range, camera
   placement, minimum fps, calibration method, metrics, common faults.
3. Analysis: for uploaded athlete film of those movements return, from the video,
   splits / step frequency / cut count & plant speed / flight-time jump height /
   broad-jump distance / joint angles. Report units only when a pixel→metre calibration
   and a static camera are supplied; otherwise state "not measurable" and why.
4. Upscaling: auto-upscale input whose short side < 720 px before pose detection and
   expose an explicit upscale endpoint; state that frame rate/timing precision is unchanged.
5. Quality bar: track the same athlete across frames (multi-lane footage), process frames
   densely (not 30 samples), keep evidence labels observed/derived/inferred, add tests,
   no invented video IDs, channels, timestamps or benchmarks.
6. Deliver an audit listing anything else that is broken, with severity.
```

## 2. Applied in this branch

| Area | Change |
|---|---|
| `shared/referenceLibrary.ts` | Single source for Combine drills (protocol, benchmarks, camera, calibration, metrics, faults) and reference videos with a `verified` status. |
| `pose_service/movement_metrics.py` | New pure-numpy engine: sprint splits/peak speed/step frequency, COD cut detection, flight-time vertical jump, broad-jump distance, with a `limits[]` list instead of guesses. **10 synthetic tests pass.** |
| `pose_service/upscale.py` | Frame upscaler (dnn_superres if configured, else Lanczos4 + unsharp) and ffmpeg video upscaler. Smoke-tested. |
| `pose_service/pose_server.py` | New `POST /analyze-movement` (dense frames, athlete tracking, calibration, auto-upscale) and `POST /upscale-video`. MediaPipe landmarker is now created once instead of per frame. |
| `server/routers.ts` | New sports `sprint` and `combine`, sprint/Combine coaching prompts, optional `pxPerM` / `cameraStatic`, dense metrics fed into the evidence sent to the LLM and stored inside `poseKeypoints` (no new column). |
| `drizzle/schema.ts` | `analyses.sport` enum gains `sprint`, `combine`. **Run `pnpm db:push`.** |
| UI | Analyze (Sprint + Combine, calibration inputs), History filters/badges, Results label, Multi-Analysis, Training Videos (verified reference footage; unlinked topics no longer embed a wrong video). |

## 3. Findings (what needed fixing)

### Critical
1. **All 23 Training Videos pointed at `dQw4w9WgXcQ`** (a placeholder, not a training video), with invented channels ("ALTIS", "NFL Films", "USATF"…) and durations. *Fixed:* IDs are `null` for unverified topics, the UI offers a YouTube search, invented channel/duration hidden. **Still needed:** a curator replaces each topic with a real video and sets `verified`.
2. **Only 30 evenly spaced frames were analyzed** (15 for 4K). A 10 s clip at 60 fps is 600 frames → 5% coverage. Ground contact (~0.1 s), flight time and cuts are unmeasurable at that sampling. *Fixed for sprint/Combine* by `/analyze-movement`. **Still needed:** move the legacy `/analyze-video` aggregation (median joint angles) onto the same dense path.
3. **Wrong person tracked.** `kpts_data[0]` was always the first detection. On track or Combine footage (other lanes, coaches) that can be the wrong athlete and flips frame to frame. *Fixed* in `pick_athlete` (largest box, then nearest hip-centre). **Still needed:** a "click the athlete" selector for crowded scenes; YOLO has no re-ID.

### High
4. **MediaPipe landmarker rebuilt for every frame** (model load per frame). *Fixed* (cached, locked).
5. **Joint angles are 2-D image angles** from a single camera and are labelled as joint angles. Out-of-plane motion (cuts toward the lens) distorts them. **Still needed:** label as "2-D projected", and add a second-camera or 3-D lift (MediaPipe world landmarks / RTMPose 3D) before quoting valgus angles clinically.
6. **Knee-valgus / ACL language** appears in cone-drill prompts but there is no frontal-plane measurement. Side-on video cannot see valgus. **Still needed:** require a front/rear view for that flag, otherwise "not measurable".
7. **Broadcast race film** (Bolt/Greene) pans and zooms. Pixel speed is meaningless there. *Handled:* `camera_static=false` suppresses speed/distance; angles, step frequency, phase timing remain.
8. **Server-side upload ceiling.** The route has a 500 MB limit and the pose call has a 120 s timeout; a 4K/120 fps clip can exceed both. **Still needed:** async job + polling, or pre-transcode to 1080p/120.

### Medium
9. **Drill library overlap/errors** (`ConeDrills.tsx`): "5-10-5 Shuttle" and "Pro Agility" are the same drill listed twice; "3 Cone Drill" and "L-Drill" are the same drill; Illinois is not a Combine event. The new `COMBINE_DRILLS` list is the canonical set — **still needed:** make `ConeDrills.tsx` read from it.
10. **Benchmarks are unsourced.** Combine ranges in `referenceLibrary.ts` are approximate public ranges. **Still needed:** pull official per-position results (NFL.com/combine data) and show percentile by position.
11. **`pnpm db:push` required** for the new `sport` enum values; existing rows are unaffected.
12. **Flight-time jump height ≠ official Vertec score**; both are shown with this caveat.
13. `yolo11n-pose` (nano) is the smallest model. For fast sprinters at distance, `yolo11m/x-pose` is materially better; the upscaler helps but is not a substitute.
14. No `requirements.txt` existed for the pose service — added.
15. Manus-specific scaffolding (`__manus__/debug-collector.js`, `manusTypes`, forge storage) means the app does not run outside Manus without a storage/auth replacement. Not changed.

### Not verified here
- `pose_server.py` was exercised with **stubbed** YOLO/MediaPipe (ultralytics/mediapipe are not installed in this sandbox). Run it once with the real models on a real clip before trusting numbers.
- Reference-video links come from search results: only the World Athletics Bolt upload had its channel confirmed. Playback/embedding was not tested; each card keeps a "Watch on YouTube" fallback.
- Nothing was run against a real database (`pnpm db:push` not executed).

## 4. Running it

```bash
pip install -r pose_service/requirements.txt
python pose_service/pose_server.py          # :5001
python -m pytest pose_service -q            # metric engine tests
pnpm install && pnpm db:push && pnpm dev
pnpm check && pnpm test
```

Quick API check:

```bash
curl -F file=@sprint.mp4 -F kind=sprint -F px_per_m=85 -F camera_static=true localhost:5001/analyze-movement
curl -F file=@lowres.mp4 -F scale=2 localhost:5001/upscale-video
```
