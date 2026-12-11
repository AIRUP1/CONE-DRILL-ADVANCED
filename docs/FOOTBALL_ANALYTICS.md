# American football match analytics

Assumed **American football** (your NFL Combine / football-program context). Soccer is a separate profile (`soccer` in `shared/sportProfiles.ts`) and not built out here — say so if you meant that.

Same six stages as the padel article (see `MULTI_SPORT_MATCH_ANALYTICS.md`), adapted:

| Stage | Football version | Status |
|---|---|---|
| 1 Players | 22 players, per-player tracks; ID via jersey number + team colour + helmet | **not built** (needs YOLO11 + ByteTrack, jersey-number OCR) |
| 2 Ball | small, often held/occluded; less central than in racket sports | **not built** (optional first pass: skip ball, use players only) |
| 3 Field mapping | homography from yard lines × sidelines/hash marks (`field_landmarks`, NFL or college hashes) → field yards | landmark generator + `match_analytics.homography_from_points` ✔; auto line detection **not built**; broadcast cameras pan/zoom so calibrate per frame or use an all-22/tactical view |
| 4 Team/ID | team by uniform colour, side by LOS | **not built** |
| 5 Events | snap, whistle, pre-snap motion, splits, route breaks, separation | `football_analytics.py` ✔ (rule-based, synthetic tests) |
| 6 Plays | play = snap → whistle | `detect_snap`, `detect_whistle` ✔ |

## Output format
`tracking_rows` returns `x, y, s, a, dis, dir` per frame in **yards on the 0–120 × 0–53.33 field**, matching the column names/units of the public NFL Big Data Bowl tracking files (checked against the 2027 Kaggle data page: x 0–120, y 0–53.33, s yd/s, a yd/s², dis yd, o, dir, event tags like `ball_snap`, `pass_forward`, `tackle`). Our `dir` angle convention (0° = +x, CCW) is **not** verified to equal theirs; `o` (body orientation) is not produced. Check the dataset licence/terms before using it.

## Football metrics implemented
- per play: distance, max speed (yd/s and mph), time-to-max, max accel/decel
- splits to 10/20/40 yd from a start frame (combine 40 or a deep route)
- pre-snap motion (which players were moving), alignment counts (on-line, backfield, wide, QB depth, shotgun-like) — counts, **not** named formations
- route summary: depth from the line of scrimmage, lateral range, break angle/frame
- separation to the nearest defender
- hash marks: NFL 70 ft 9 in from each sideline (18 ft 6 in apart), college 60 ft (verified against Wikipedia / field guides). Field 360 × 160 ft.

## What you must supply to make it real
1. A clip with a stable camera (all-22/end-zone/tactical) and ≥30 fps; 60 fps for sprint splits.
2. Calibration points per camera (≥4 yard-line/hash/sideline intersections) — or an automatic line detector.
3. Labelled data: player boxes, jersey numbers, team colour, snap/whistle frames. Public datasets exist (NFL Big Data Bowl tracking, NFL helmet-detection Kaggle challenges) — verify availability and terms before use.
4. Player tracking stage (ByteTrack) with re-ID through pile-ups.

## Honest limits
- Tested only with synthetic tracks (11 python tests); nothing here has seen real football video or a real detector.
- Snap/whistle detection uses the median speed of all players — a cut, pre-snap shift or huddle break can fool it; confirm with the ball/QB when available.
- Route "break" is the largest heading change, not a labelled route tree. Naming routes/formations needs a trained classifier.
- Broadcast footage is copyrighted; analyse footage you own or have rights to.
