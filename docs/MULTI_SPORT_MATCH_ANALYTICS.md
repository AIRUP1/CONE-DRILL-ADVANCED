# Multi-sport match analytics — what's needed to build it

Source: *Padel Match Analytics Using YOLO Segmentation, Pose Estimation, Court Homography & 3D Ball Tracking* (Q. A. Arshad, LinkedIn, 2026-12-07). The article is a summary with no code, repo or numbers, so the stages below are the author's; the requirements, sport table and code are **our** extension. (A commenter on the post also noted the 3D ball track looked physically off and suggested a physics prior.)

## The six stages (from the article) → what each needs

| # | Stage | Needs | In this repo |
|---|-------|-------|--------------|
| 1 | Player tracking & movement | YOLO11 person detection/segmentation + ByteTrack; court-boundary filter to drop other courts; speed, distance, coverage | `pose_service/pose_server.py` (YOLO11-pose, single athlete); `match_analytics.in_court`, `player_stats` |
| 2 | Ball detection & tracking | Ball detector (YOLO fine-tuned on the sport's ball) + colour/motion cue; gap filling | `match_analytics.fill_ball_gaps`. **Detector not built** |
| 3 | Court mapping & 3D ball | Homography from ≥4 known court points; camera parameters for 3D; height/bounce estimates | `homography_from_points`, `to_court`, `detect_bounces`, `apex_heights_from_contacts`. Full camera-parameter 3D **not built** |
| 4 | Team & player ID | Net position + shirt colour clustering; ID continuity across side switches | **Not built** |
| 5 | Shot detection & classification | Ball direction changes + pose (wrist, head, hip) + court position; classifier | `detect_hits`, rule baseline `classify_shot` (replace with a trained model) |
| 6 | Rally analysis | Ball activity + scene-cut detection → rally list, shot counts, timelines | `segment_rallies`, `detect_scene_cuts` |

## Honest limits
- A single camera has no depth. Court-plane position is exact only for things touching the floor (feet). Ball **height** here is a physics prior (`g·T²/8` between two floor contacts, ignoring drag/spin), not a measurement. Walls (padel/squash) and shuttle drag (badminton) violate it.
- Metric speed/distance depend on the court size and the landmark points. `homography_from_points` returns the reprojection error; reject a calibration with large error.
- Broadcast footage pans/zooms: homography must be recomputed per frame, or use a fixed tactical camera.
- Highlight videos have scene cuts: reset tracks at every cut.

## What to build, in order
1. **Calibration UI**: user clicks the sport's landmarks (see profile) → homography + error shown.
2. **Player stage**: YOLO11 + ByteTrack → court-plane tracks → `in_court`, `player_stats`.
3. **Ball stage**: collect/label the ball per sport (a few thousand frames), fine-tune, add colour/motion fallback.
4. **Events**: `detect_hits` fused with pose-to-ball proximity; `detect_bounces`; `segment_rallies`.
5. **Team/ID**: net side + shirt colour; re-ID after side switches.
6. **Shot classifier**: train on labelled hits per sport (start with `classify_shot` as baseline).
7. **Reports**: heatmaps, shot counts, rally timeline, per-player speed/distance.

## Data you must collect
Per sport: fixed-camera match footage (≥50 fps; ≥120 fps for table tennis), court-landmark clicks, ball boxes, hit labels with shot type, team/colour labels. Without labelled ball data stage 2 cannot be trusted.

## Sport profiles (`shared/sportProfiles.ts`)
Padel, tennis, pickleball, badminton, table tennis, squash, volleyball, basketball, soccer, American football, and track/combine sprint. Each defines the surface size, players, ball, homography landmarks, events, shot taxonomy, rally logic, known hard problems, camera and minimum fps. Dimensions are standard rule sizes — verify per venue.

## Risks / licensing
- Ultralytics YOLO11 is AGPL-3.0 (or commercial licence): check before shipping a closed product. Check ByteTrack and any dataset licences too.
- Don't download or redistribute broadcast footage; analyse footage you own or have rights to.
- Only the stub/rule-based parts here are tested (synthetic data, 10 python tests). None of the YOLO/ByteTrack/ball/team stages has been run.
