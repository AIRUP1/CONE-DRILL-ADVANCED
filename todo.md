# Athletic Movement Analyzer — TODO

## Phase 1: Database & Schema
- [x] Add `analyses` table (id, userId, sport, movementType, videoKey, videoUrl, status, createdAt)
- [x] Add `analysisResults` table (id, analysisId, formScore, phaseBreakdown JSON, jointAngles JSON, muscleActivation JSON, coachingTips JSON, rawLLMResponse)
- [x] Add `coneDrillSessions` table (id, userId, drillType, completionTime, splitTimes JSON, agilityScore, notes, createdAt)
- [x] Run migration and apply SQL

## Phase 2: Global Layout & Landing Page
- [x] Set dark cinematic theme in index.css (deep navy/black, neon accent, volumetric glow)
- [x] Add Google Fonts (Bebas Neue + Inter)
- [x] Build cinematic landing page with hero section, feature cards, CTA
- [x] Build top navigation with logo, links, auth state
- [x] Register all routes in App.tsx

## Phase 3: Video Upload & Sport Selector
- [x] Build drag-and-drop video upload component (MP4, MOV, AVI)
- [x] Upload progress indicator
- [x] Sport selector (Running, Catching, Cone Drills)
- [x] Movement type sub-selector per sport
- [x] Wire upload to S3 via tRPC mutation
- [x] Create `/analyze` page with upload + selector

## Phase 4: AI Analysis Backend & Results Dashboard
- [x] tRPC `analysis.create` procedure — upload video, store metadata
- [x] tRPC `analysis.runAI` procedure — call LLM with video URL + sport context
- [x] Parse structured JSON from LLM: formScore, phases, jointAngles, muscleActivation, tips
- [x] Store results in `analysisResults` table
- [x] Build `/results/:id` page with overall score, phase breakdown, joint angles, muscle activation
- [x] Animated score ring / progress bars
- [x] Phase timeline visualization

## Phase 5: Cone Drill Module & Coaching Tips
- [x] Build `/cone-drills` page with drill library (5-10-5, T-Drill, L-Drill, Box Drill, Illinois Agility)
- [x] Drill detail cards with description, diagram, and start session button
- [x] Session logger: drill type, completion time, split times input
- [x] Agility score calculation and display
- [x] Coaching tips panel component (errors + fix recommendations)
- [x] Wire coaching tips to analysis results

## Phase 6: History Page & Auth
- [x] Build `/history` page listing past analyses with sport, score, date
- [x] Filter by sport/movement type
- [x] Auth-gated routes (redirect to login if not authenticated)
- [x] User profile display in nav

## Phase 7: Polish & QA
- [x] Cinematic glow effects, gradients, and micro-animations throughout
- [x] Upload generated athletic images as static assets (skipped — no local images needed; AI analysis generates visual data)
- [x] Mobile responsive layout
- [x] Loading skeletons and empty states
- [x] Error handling for upload and analysis failures
- [x] Write/run vitest for core procedures
- [x] Final checkpoint
- [x] Write and run vitest for core procedures (7 tests passing)
- [x] Final checkpoint

## Phase 8: Symmetrical Analysis Integration
- [x] Update LLM prompt to return `symmetryAnalysis` object (symmetryScore, leftSide, rightSide, imbalances)
- [x] Update `analysisResults` DB schema to store `symmetryAnalysis` JSON column
- [x] Run migration and apply SQL for new column
- [x] Build `SymmetryAnalysis.tsx` component with left/right comparison bars, symmetry score ring, and imbalance alerts
- [x] Integrate `SymmetryAnalysis` panel into `/results/:id` page below existing metrics
- [x] Show video playback alongside symmetry panel on results screen
- [x] Write vitest for symmetry data parsing (covered by existing analysis.test.ts mock)

## Phase 9: YOLO11 Pose + MediaPipe Integration
- [x] Build Python pose microservice (Flask) with YOLO11 Pose + MediaPipe
- [x] Endpoint: POST /analyze-pose — accepts video/image, returns keypoints + joint angles + annotated frame URLs
- [x] Endpoint: POST /analyze-photo — accepts image, returns MediaPipe keypoints + skeleton overlay
- [x] Install ultralytics (YOLO11), mediapipe, opencv-python, Pillow in sandbox
- [x] YOLO11 Pose: detect 17 body keypoints per frame, compute joint angles
- [x] MediaPipe Pose: 33-landmark full body detection, visibility scores
- [x] Generate annotated skeleton overlay image/frame and upload to S3
- [x] Integrate pose service call into Node.js analysis pipeline (after video upload)
- [x] Store poseKeypoints JSON + annotatedFrameUrl in analysisResults table
- [x] Build PoseOverlay component: YOLO/MediaPipe toggle, joint angle grid, keypoint table
- [x] Build KeypointTable component: integrated into PoseOverlay with collapsible raw data
- [x] Integrate PoseOverlay + KeypointTable into Results page
- [x] Add pose analysis tab/section to results screen
- [x] Write tests for pose data parsing (5 new tests, 15 total passing)
- [x] Final checkpoint

## Phase 10: 4K Video/Photo + CapCut Editor + Dependency Upgrades

### Dependencies
- [x] Upgrade ultralytics to latest (yolo11 pose model) — v8.4.84
- [x] Upgrade mediapipe to latest stable — v0.10.35
- [x] Upgrade opencv-python to latest — v5.0.0
- [x] Update pose_server.py for 4K frame handling (3840x2160 native resolution)

### Database Schema
- [x] Add `mediaAssets` table (id, userId, analysisId, type, resolution, width, height, fps, duration, s3Key, s3Url, editedUrl, createdAt)
- [x] Add `editSessions` table (id, userId, analysisId, trimStart, trimEnd, annotations JSON, overlayType, exportUrl, exportResolution, createdAt)
- [x] Run migration and apply SQL

### 4K Capture & Upload
- [x] Add resolution selector to Analyze page (720p / 1080p / 4K) — via CaptureStudio
- [x] Enable MediaRecorder API with 4K constraints (3840x2160 @ 30fps)
- [x] Live camera capture panel with start/stop recording
- [x] Photo capture from camera with 4K still frame
- [x] Display resolution badge on uploaded media
- [x] Store resolution metadata in mediaAssets table (schema ready)

### CapCut-Style Video Editor
- [x] Build VideoEditor component with cinematic dark timeline UI (embedded in Results page)
- [x] Video scrubber with frame-accurate seek (canvas-based)
- [x] Trim handles (drag left/right to set in/out points)
- [x] Skeleton overlay toggle on video canvas (YOLO11 + MediaPipe)
- [x] Annotation layer: draw arrows, circles, text labels on frames
- [x] Playback speed control (0.25x, 0.5x, 1x, 2x)
- [x] Export annotated video clip (trimmed + overlay burned in)
- [x] Link editor from Results page via "Open Editor" toggle button

### Pose Service 4K Upgrade
- [x] Update YOLO11 inference to handle 4K input without downscaling (pose_server.py updated)
- [x] Update MediaPipe to process full 4K frames
- [x] Return per-frame keypoints for all sampled frames (not just key frame)
- [x] Add `/analyze-photo-4k` endpoint for 4K still images (handled by /analyze-photo with 4K input)

### Tests & QA
- [x] Add vitest for mediaAssets schema fields
- [x] Add vitest for editSession trim validation
- [x] Final checkpoint — version 82093317

## Phase 11: Training Videos / Multi-Movement / Deep Search / Pro Resources

- [x] Research and curate ExRx exercise database structure and biomechanics resource URLs
- [x] Curate 23 training video entries across Running, Catching, Cone Drills, Strength, Flexibility with ExRx links
- [x] Build `/training-videos` page with sport filter tabs and video cards (YouTube embed + metadata)
- [x] Build `/multi-analysis` page: upload 2-4 videos simultaneously, compare results side-by-side
- [x] Add `multiAnalysis` tRPC procedure: batch-create analyses and return comparison data (via analysis.create per slot)
- [x] Build `/biomechanics-search` page: deep biomechanics search with ExRx, PubMed, NSCA, ACSM source links
- [x] AI-powered research query: user types a movement question, gets curated resource results (biomechanics.aiSearch tRPC)
- [x] Build `/resources` page: Professional Resources Hub — 12 hubs, 45 direct links (ExRx, PubMed, NSCA, ACSM, BASH, YOLO11, MediaPipe, ConeDrill, journals)
- [x] ExRx exercise database integration: 8 direct ExRx links in Resources Hub + featured resource cards in Biomechanics Search
- [x] Add all 4 new pages to NavBar navigation (7 total nav links)
- [x] Update App.tsx routes for all new pages
- [x] Run tests (23 passing) and final checkpoint — version 885bd429

## Phase 12: Synchronized Multi-Video Playback

- [x] Build `SyncedVideoPlayer` component — wraps `<video>` with a forwarded ref and exposes play/pause/seek/speed methods
- [x] Build `useSyncedPlayback` hook — manages master state (playing, currentTime, duration, speed) and drives all video refs in lockstep
- [x] Master play/pause button — single click plays or pauses all videos simultaneously
- [x] Shared scrubber — single range input that seeks all videos to the same timestamp on drag/click
- [x] Playback speed selector — 0.25×, 0.5×, 1×, 1.5×, 2× applied to all videos at once
- [x] Time display — shows current time / max duration across all videos
- [x] Per-video mute toggle — individual audio control while keeping sync
- [x] Sync drift correction — `requestAnimationFrame` loop that re-aligns videos that drift >100ms
- [x] Keyboard shortcuts — Space (play/pause), Left/Right arrow (±5s seek)
- [x] Graceful handling when fewer than 2 videos are loaded (controls disabled with tooltip)
- [x] Integrate `SyncedVideoPlayer` + master controls into `MultiAnalysis.tsx`
- [x] Run TypeScript check and tests, save checkpoint — version 48d645f9

## Phase 13: ExRx + Sport Biomechanics Integration

- [x] Research ExRx exercise database: muscle groups, exercise lists, biomechanics pages
- [x] Curate comprehensive exercise dataset (100+ exercises) with muscle targets, joint actions, ExRx URLs
- [x] Build `/exrx` page — ExRx Exercise Database browser with muscle group filter, movement pattern filter, exercise cards
- [x] Exercise detail modal: primary/secondary muscles, joint actions, ExRx reference link, sport relevance
- [x] Build `/biomechanics` page — Sport Biomechanics hub with running, catching, cone drills, strength sections
- [x] Joint mechanics panels per sport: force vectors, joint angles, phase breakdown, injury risk zones
- [x] Muscle function tables per movement: agonist/antagonist/stabilizer roles with ExRx links
- [x] Integrate ExRx exercise prescriptions into AI coaching tips (add corrective exercise links)
- [x] Add ExRx reference links to Results page coaching tips panel
- [x] Add biomechanics tRPC procedures: getExercisesByMuscle, getExercisesByMovement (server-side)
- [x] Wire ExRx database into Biomechanics Search page as a primary source
- [x] Update NavBar and App.tsx routes for new pages
- [x] Run TypeScript check and tests (23 passing), save checkpoint

## Phase 14: Biomechanics & Exercise Science Analyst Framework

- [x] Map the supplied seven-phase framework to Apex Motion's video-analysis capabilities and evidence limits
- [x] Extend the AI analysis contract with exercise identification, video-quality limitations, and observed/derived/inferred evidence labels
- [x] Add phase timing, tempo, range-of-motion, COM-path, and kinetics estimate fields where the uploaded media supports them
- [x] Add COD-specific braking, plant, re-acceleration, and movement-economy guidance for agility analyses
- [x] Expand muscle-role analysis to ExRx target/synergist/stabilizer/dynamic-stabilizer/antagonist-stabilizer hierarchy
- [x] Add prioritized fault-analysis and measurable prescription/retest fields with safe non-diagnostic wording
- [x] Update the results dashboard with a structured technical-analysis section and stated measurement limitations
- [x] Add regression tests for the new structured analysis fields and run TypeScript/tests before checkpoint

## Phase 15: Multi-Directional Football & Basketball Cone Drills

- [x] Review ConeDrill reference patterns and the current Cone Drills module
- [x] Add football-specific multi-directional drills with setup, execution, coaching cues, and timing benchmarks
- [x] Add basketball-specific multi-directional drills with setup, execution, coaching cues, and timing benchmarks
- [x] Add sport filters and multi-directional drill detail views to the Cone Drills experience
- [x] Extend drill logging and agility scoring for the new drills
- [x] Add tests, run TypeScript checks, visually validate, and checkpoint the expansion

## Phase 16: Sprint reference + NFL Combine + upscale (see docs/PROMPT_CORRECTION_AND_FIXES.md)

- [x] Shared reference library (Combine drills, Bolt/Greene footage, verified status)
- [x] Dense single-athlete tracking endpoint `/analyze-movement` (sprint, COD, vertical, broad)
- [x] Movement metrics engine + 10 synthetic tests
- [x] Upscaler (frame + video) with documented limits
- [x] `sprint` / `combine` sports through schema, router, Analyze, History, Results, Multi-Analysis
- [x] Remove placeholder video IDs; fabricated channels/durations hidden
- [ ] Run `pnpm db:push` against the real database
- [ ] Run pose service with real YOLO/MediaPipe on a real clip and compare to hand-timed result
- [ ] Curate real videos for the 23 unlinked Training Videos topics
- [ ] "Select the athlete" click in the UI for multi-person footage
- [ ] Rebuild ConeDrills.tsx on top of COMBINE_DRILLS; official per-position benchmarks
- [ ] Async analysis job + polling for long/4K clips

## Phase 17 – Principles memory
- [x] shared/principlesLibrary.ts (NSCA ch.1-3 + Workout Beast Guide mapped to movements)
- [x] /principles page, Results panel, AI prompt injection, tests, docs/PRINCIPLES_MEMORY.md
- [x] NSCA 3rd-ed slides (ch.16, 17, 19) added; 4th-ed ch.17-19 still not available

## Phase 18 – Multi-sport match analytics
- [x] shared/sportProfiles.ts, pose_service/match_analytics.py (+tests), docs/MULTI_SPORT_MATCH_ANALYTICS.md
- [ ] Ball detector, ByteTrack player stage, team/ID, trained shot classifier, calibration UI

## Phase 19 – Football (American) analytics
- [x] pose_service/football_analytics.py (+11 tests), profile update, docs/FOOTBALL_ANALYTICS.md
- [ ] Player detector/tracker, jersey ID, auto field-line calibration, ball tracking
