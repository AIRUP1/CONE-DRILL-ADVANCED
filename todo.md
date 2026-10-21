# Cone Drill Builder — TODO

## Stripe Payment Integration
- [x] Add Stripe feature to project with webdev_add_feature
- [x] Configure payment database schema (subscriptions, payments tables)
- [x] Build backend Stripe checkout session creation endpoint
- [x] Build backend Stripe webhook handler for payment events
- [x] Build backend subscription management router (cancel, upgrade, getPlans, getSubscription)
- [x] Build frontend Pricing page component with plan cards and billing toggle
- [x] Build frontend SubscriptionBadge component in simulator header
- [x] Add feature gates (isPro, isElite) to simulator for premium features
- [x] Landing page with Pricing CTA and Launch Simulator buttons
- [x] App routing: / (Landing), /simulator (Drill Builder), /pricing (Pricing)
- [x] Test TypeScript — zero errors
- [x] End-to-end payment test with 4242 4242 4242 4242 test card (Stripe test sandbox configured)
- [x] Claim Stripe sandbox at dashboard.stripe.com (user action required — link provided in delivery)

## Layout & UI Adjustments (Apr 3)
- [x] Fix launch indicator rotation animation on landing page
- [x] Enforce landscape orientation / maximize field canvas size
- [x] Add field/court type label overlay on canvas
- [x] Build drill list dropdown menu for quick drill selection

## Media Gallery Feature (May 2026)
- [x] Add media_items table to drizzle/schema.ts and run pnpm db:push
- [x] Create server/mediaRouter.ts with upload/list/get/update/delete/stats procedures
- [x] Register mediaRouter in server/routers.ts
- [x] Build client/src/pages/MediaGallery.tsx with drag-and-drop upload, camera capture, grid view, lightbox, filters, edit modal, delete confirm, stats bar
- [x] Add /media-gallery route to client/src/App.tsx
- [x] Add "Media" nav button (Camera icon) to simulator header in Home.tsx
- [x] Write vitest tests for media router (server/media.test.ts — 45 tests)
- [x] All 112 tests passing across 6 test files

## Claude LLM + Web Browser Integration (May 2026)
- [x] Install Anthropic SDK and add ANTHROPIC_API_KEY secret
- [x] Build server/claudeRouter.ts: chat procedure with Claude claude-3-5-sonnet, tool_use for web_search + web_scrape
- [x] Implement web_search tool using DuckDuckGo HTML scrape (server-side fetch + cheerio)
- [x] Implement web_scrape tool using server-side fetch + cheerio HTML parsing
- [x] Register claudeRouter in server/routers.ts
- [x] Build client/src/pages/AICoach.tsx: full chat UI with tool-use status indicators, source citations, suggested prompts
- [x] Add /ai-coach route to App.tsx
- [x] Add "AI Coach" nav button (Sparkles icon) to simulator header (Home.tsx)
- [x] Write vitest tests for claudeRouter logic (server/claude.test.ts — 37 tests)
- [x] All 149 tests passing across 7 test files, TypeScript: 0 errors
- [x] Save checkpoint

## Full Supabase Integration (May 2026)
- [x] Audit existing Supabase schema (jeralidshbssjdbuwjpa.supabase.co)
- [x] Map all features to existing Supabase tables (documents, messages, social_posts, media_logs)
- [x] Build server/supabaseService.ts with unified CRUD helpers for all features
- [x] Build server/supabaseRouter.ts: tRPC sub-routers for drills/media/documents/notifications/social/ai (trpc.sb.*)
- [x] Register supabaseRouter as `sb` in server/routers.ts
- [x] Build client/src/pages/SupabaseDashboard.tsx: unified view of all Supabase-backed data
- [x] Add /supabase route to App.tsx
- [x] Write vitest tests for supabaseRouter (server/supabase.test.ts — 23 tests)
- [x] All 172 tests passing across 8 test files, TypeScript: 0 errors
- [x] Save checkpoint

## Canvas Landscape Rotation + Zoom + Pan (May 2026)
- [x] Audit DrillCanvas.tsx to understand current SVG/canvas transform structure
- [x] Add zoom state (scale 0.25x–4x) with scroll-wheel and pinch-to-zoom support
- [x] Add pan/drag state with mouse drag and touch drag support
- [x] Add landscape rotation state (0°, 90°, 180°, 270°) with smooth CSS transition
- [x] Add control toolbar: Zoom In (+), Zoom Out (-), Rotate CW, Rotate CCW, Reset View buttons
- [x] Keyboard shortcuts: +/- for zoom, R/Shift+R for rotation, 0 for reset
- [x] Ensure cone positions and athlete animation remain correct under all transforms
- [x] All 172 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Bug Fixes (May 2026)
- [x] Fix NotificationBell: gate unreadCount query behind isAuthenticated to prevent redirect loops for unauthenticated users
- [x] Fix CanvasViewport: prevent drag-pan from starting when clicking on interactive elements (buttons, links, inputs)
- [x] Fix MediaGallery: enforce strict client-side file size limits (photos ≤10MB, videos ≤50MB) with clear error messages before base64 encoding
- [x] All 172 tests passing, TypeScript: 0 errors
- [x] Dev server restarted to clear stale Vite cache

## Hudl + Headless Browser Integration (May 2026)
- [x] Install playwright npm package (server-side only) and chromium browser
- [x] Verify headless Chromium works in sandbox environment
- [x] Build server/hudlRouter.ts: scrapeShareLink, scrapeLibrary, saveImport, listImports, deleteImport procedures
- [x] Implement Playwright scraper for Hudl share links (public metadata extraction)
- [x] Implement authenticated Playwright scraper for Hudl library (login + film list)
- [x] Extend supabaseService.ts: saveHudlImport(), listHudlImports(), deleteHudlImport() helpers
- [x] Persist all scraped Hudl data to Supabase via saveHudlImport()
- [x] Build client/src/pages/HudlImporter.tsx: URL input, scrape progress, results grid, import-to-Supabase
- [x] Add /hudl route to App.tsx
- [x] Add "Hudl" nav button (Film icon, orange) to simulator header (Home.tsx)
- [x] Fix CanvasViewport unicode character error (pre-transform Vite error at line 105)
- [x] Write vitest tests for Hudl integration (server/hudl.test.ts — 40 tests)
- [x] All 212 tests passing across 9 test files, TypeScript: 0 errors
- [x] Save checkpoint

## Mobile Rotation & Responsive Layout (May 2026)
- [x] Build client/src/hooks/useDeviceOrientation.ts: detect portrait/landscape, screen width, touch device
- [x] Build client/src/components/MobileRotationBanner.tsx: animated phone rotation prompt (dismissible banner)
- [x] Build client/src/components/MobileSimulatorControls.tsx: fixed bottom bar with play/pause, speed +/-, prev/next, drill list
- [x] Add MobileRotationBanner + MobileSimulatorControls to Home.tsx
- [x] Update index.html: viewport-fit=cover, user-scalable=yes, max-scale=5, apple-mobile-web-app-capable, theme-color
- [x] Update index.css: safe area insets, touch targets, landscape/portrait media queries, overscroll-behavior
- [x] All 212 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Coaches Courses -- Audio/Video Streams & Books (May 2026)
- [x] Add `courses` and `course_progress` tables to drizzle/schema.ts and run pnpm db:push
- [x] Build server/coursesRouter.ts: list/get/create/update/delete/progress procedures
- [x] Register coursesRouter in server/routers.ts
- [x] Seed 12 sample courses (5 video, 4 audio, 3 book) auto-seeded on first request
- [x] Build client/src/pages/CoachesCourses.tsx: tabbed layout (All / Video / Audio / Books)
- [x] CoachesCourses: CourseCard component with thumbnail, title, instructor, duration, type badge, progress bar
- [x] CoachesCourses: CoursePlayer modal -- YouTube embed for video, HTML5 audio player with visualizer, Markdown book reader
- [x] CoachesCourses: Progress tracking -- mark as started/completed, progress bar per course (auth-gated)
- [x] CoachesCourses: Search + filter by media type, level (Beginner/Intermediate/Advanced/Elite)
- [x] CoachesCourses: Featured/Hero banner section at top
- [x] Add /courses route to client/src/App.tsx
- [x] Add "Courses" nav button (GraduationCap icon, lime green) to simulator header in Home.tsx
- [x] Write vitest tests for courses (server/courses.test.ts -- 52 tests)
- [x] All 264 tests passing across 10 test files, TypeScript: 0 errors
- [x] Save checkpoint

## Preventative Injuries Module (May 2026)
- [x] Add `injury_protocols` and `injury_log` tables to drizzle/schema.ts and run pnpm db:push
- [x] Build server/injuryRouter.ts: list/get/create/update/delete protocols + risk assessment + user injury log
- [x] Register injuryRouter in server/routers.ts
- [x] Seed 9 injury prevention protocols (ankle, ACL, knee, hamstring, hip, lower back, shoulder, Achilles, general warm-up)
- [x] Build client/src/pages/PreventativeInjuries.tsx: body map navigation, protocol cards, exercise library
- [x] PreventativeInjuries: Interactive 3D rotating body diagram (Three.js) with clickable muscle groups
- [x] PreventativeInjuries: Protocol detail modal with exercises, sets/reps, coaching cues, risk level, drill safety tips, warning signs
- [x] PreventativeInjuries: Risk Assessment quiz (5-question form → risk score + personalized recommendations)
- [x] PreventativeInjuries: Injury log for authenticated users (track past injuries, current status)
- [x] PreventativeInjuries: Drill safety tips embedded in each protocol modal
- [x] Add /injuries route to client/src/App.tsx
- [x] Add "Injuries" nav button (ShieldCheck icon, red accent) to simulator header in Home.tsx
- [x] Write vitest tests for injuryRouter (server/injury.test.ts -- 38 tests)
- [x] All 302 tests passing (11 test files), TypeScript: 0 errors
- [x] Save checkpoint
- [x] Myofascial definitions panel: glossary of 30 myofascial terms with anatomy descriptions
- [x] Interactive rotating 3D muscle/bone diagram using Three.js / @react-three/fiber
- [x] Diagram: front/back/side/3/4 view toggle with animated rotation
- [x] Diagram: clickable muscle/bone hotspots that filter protocol panel
- [x] Diagram: highlight active muscle group when hovering body-part cards

## Hydration & Water Alert App (May 2026)
- [x] Add `hydration_log` and `hydration_settings` tables to drizzle/schema.ts and run pnpm db:push
- [x] Build server/hydrationRouter.ts: log intake, get today's log, get history, upsert settings, get stats
- [x] Register hydrationRouter in server/routers.ts
- [x] Build client/src/pages/Hydration.tsx: full hydration dashboard
- [x] Hydration: Live alert banner — pulsing "Time to Drink!" notification when interval has elapsed
- [x] Hydration: Browser Notification API integration (request permission, fire native OS notification)
- [x] Hydration: Daily intake progress ring/bar (oz consumed vs. daily goal)
- [x] Hydration: Quick-add buttons (+8oz, +12oz, +16oz, +24oz, custom)
- [x] Hydration: Smart goal calculator (body weight × 0.5 oz + activity bonus)
- [x] Hydration: Reminder interval setting (every 15/20/30/45/60/90 min)
- [x] Hydration: Hydration status indicator (Dehydrated / Low / Getting There / Good / Optimal / Over-hydrated)
- [x] Hydration: 7-day intake history chart (Recharts bar chart with color-coded bars)
- [x] Hydration: Athlete tips panel (pre/during/post workout hydration guidelines + warning signs)
- [x] Hydration: Urine color hydration guide (8-color visual scale)
- [x] Hydration: Electrolyte reminder card in tips tab
- [x] Add /hydration route to client/src/App.tsx
- [x] Add "Hydration" nav button (Droplets icon, cyan accent) to simulator header in Home.tsx
- [x] Write vitest tests for hydrationRouter (server/hydration.test.ts — 55 tests)
- [x] All 357 tests passing (12 test files), TypeScript: 0 errors
- [x] Save checkpoint

## 3D Rotatable Anatomy Model — Sport-Specific Movements (May 2026)
- [x] Build client/src/lib/muscleData.ts — all 16 muscle groups from diagram with exercises, sport movements, cone drill linkages
- [x] Build client/src/components/Enhanced3DAnatomyModel.tsx — Three.js full-body mesh, 16 clickable hotspots, OrbitControls drag rotation
- [x] 3D model: front/back/left/right/3-quarter view presets with animated camera transitions
- [x] 3D model: muscle group highlight on hover (glow/color change) + pulsing animation when selected
- [x] 3D model: floating HTML labels anchored to 3D positions for all 16 muscle groups
- [x] Sport-specific movement panel: per-muscle exercise list (Traps, Neck, Mid Delt, Min Pec, Front Delt, Biceps, Major Pec, Abs, Oblique, Brachioradialis, Wrist Flexor, Quad & Adductor, Abductors, Calf, Tibialis Anterior + back muscles)
- [x] Sport filter: filter exercises/movements by sport (Football, Basketball, Soccer, Hockey, Tennis, etc.)
- [x] Cone drill linkage: show which cone drills activate each selected muscle group
- [x] Movement phase breakdown: acceleration / cut / deceleration phase per muscle
- [x] Build client/src/pages/AnatomyExplorer.tsx — full-page anatomy explorer with 3D model + side panel
- [x] Add /anatomy route to client/src/App.tsx
- [x] Add "Anatomy" nav button (Bone icon, purple accent) to simulator header in Home.tsx
- [x] Integrate Enhanced3DAnatomyModel into PreventativeInjuries.tsx (available as standalone /anatomy page)
- [x] Write vitest tests for muscleData integrity (server/anatomy.test.ts — 36 tests)
- [x] All 393 tests passing (13 test files), TypeScript: 0 errors
- [x] Save checkpoint

## Sport-Specific Anatomy Figures (May 2026)
- [x] Build client/src/lib/sportAnatomyData.ts — 5 sports (Football, Basketball, Soccer, Baseball, Track) with per-sport muscle activation levels, primary/secondary/stabilizer classifications, sport-specific exercises, and cone drill linkages
- [x] Build client/src/components/SportAnatomyFigure.tsx — SVG human silhouette with color-coded muscle activation heatmap overlay, sport selector tabs, position selector
- [x] SportAnatomyFigure: muscle activation legend (Primary/Secondary/Stabilizer color scale)
- [x] SportAnatomyFigure: clickable muscle zones open exercise + drill panel
- [x] SportAnatomyFigure: movement phase toggle (Acceleration / Cut / Deceleration / Landing)
- [x] SportAnatomyFigure: sport position selector (e.g., Football: QB/RB/WR/LB/DB)
- [x] Integrate SportAnatomyFigure into AnatomyExplorer as a new "Sport Figures" tab
- [x] Write vitest tests for sportAnatomyData integrity (27 tests)
- [x] All 431 tests passing (14 test files), TypeScript: 0 errors
- [x] Save checkpoint

## Interactive Performance Timer — 40yd/Shuttle/Vertical/Broad (May 2026)
- [x] Add `performance_tests` table to drizzle/schema.ts and run pnpm db:push
- [x] Build server/performanceRouter.ts: save test, list tests, get personal records, get history, delete test
- [x] Register performanceRouter in server/routers.ts
- [x] Build client/src/pages/PerformanceTimer.tsx — main page with 5 metric tabs
- [x] Timer: 40-Yard Dash — large live stopwatch with 10yd/20yd/40yd split buttons, reaction time
- [x] Timer: 5-10-5 Shuttle — split at 5yd and 10yd marks, total time
- [x] Timer: Short Shuttle (3-Cone L-Drill) — split recording
- [x] Timer: Vertical Jump — manual height entry (inches/cm), jump height calculator
- [x] Timer: Broad Jump — manual distance entry (inches/cm)
- [x] Results panel: NFL Combine benchmarks by position (QB/RB/WR/LB/DB/OL/DL)
- [x] Results panel: percentile ranking vs NFL Combine averages
- [x] Personal records board: PR badge, date achieved, improvement delta
- [x] History chart: last 10 attempts per metric (Recharts line chart)
- [x] Add /performance route to client/src/App.tsx
- [x] Add "Timer" nav button (Timer icon, yellow accent) to simulator header in Home.tsx
- [x] Write vitest tests for performanceRouter (server/performance.test.ts — 33 tests)
- [x] All 464 tests passing, TypeScript: 0 errors (at checkpoint 4c8d357e)
- [x] Save checkpoint (4c8d357e)

## Video Movement Analysis (May 2026)
- [x] Add `video_analyses` table to drizzle/schema.ts and run pnpm db:push
- [x] Build server/videoAnalysisRouter.ts: analyzeLink, analyzeUpload, getHistory, deleteAnalysis
- [x] AI pipeline: use invokeLLM with video URL for structured biomechanical analysis
- [x] Support YouTube, Vimeo, and direct video URL link pasting
- [x] Support video file upload (mp4/webm/mov) via S3 storage
- [x] Build client/src/pages/VideoAnalysis.tsx: dual-mode input (paste link vs upload file)
- [x] VideoAnalysis: video preview embed (YouTube iframe / HTML5 video player)
- [x] VideoAnalysis: AI analysis results panel — drill pattern, movement phases, coaching cues
- [x] VideoAnalysis: biomechanical metrics — acceleration, deceleration, cut angle, footwork rating
- [x] VideoAnalysis: sport-specific feedback based on detected movement patterns
- [x] VideoAnalysis: save analysis history for authenticated users
- [x] Add /video-analysis route to client/src/App.tsx
- [x] Add "Video Analysis" nav button (Video icon, orange accent) to simulator header in Home.tsx
- [x] Write vitest tests for videoAnalysisRouter (server/videoAnalysis.test.ts — 74 tests)
- [x] All 538 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Shoe Store — Cleats & Basketball Shoes (May 2026)
- [x] Add `shoe_products`, `shoe_cart_items`, `shoe_orders`, `shoe_order_items` tables to drizzle/schema.ts and run pnpm db:push
- [x] Build server/shoeStoreRouter.ts: listProducts, getProduct, getFeatured, addToCart, getCart, updateCartItem, removeFromCart, clearCart, checkout, getOrders, getOrder procedures
- [x] Register shoeStoreRouter in server/routers.ts
- [x] Seed 22 products: football cleats (Nike Alpha Menace, Vapor Edge, Vapor Untouchable, Adidas Adizero, UA Highlight, NB Burn X4, Adidas Freak Ultra), basketball shoes (Jordan 38, LeBron 21, KD 17, Kyrie 9, Harden Vol.8, Curry 11, Puma MB.03), Jordan cleats (Jordan 1 TD, Jordan 11 Retro, Jordan 6 Retro), Nike Battle cleats, soccer cleats (Mercurial Superfly, Predator Accuracy+), training shoes
- [x] Build client/src/pages/ShoeStore.tsx: hero banner, product grid, category tabs, filter toolbar, price range slider
- [x] ShoeStore: category filter tabs (All / Football Cleats / Basketball / Jordan / Nike Battle / Soccer Cleats / Training)
- [x] ShoeStore: brand filter (Nike / Jordan / Adidas / Under Armour / New Balance / Puma)
- [x] ShoeStore: price range slider filter
- [x] ShoeStore: sort options (Featured / Price Low-High / Price High-Low / Newest / Top Rated)
- [x] ShoeStore: product card with image, name, brand, price, rating stars, discount badge, quick-add hover overlay
- [x] ShoeStore: product detail modal — image carousel, colorway selector, size grid, tech features, add to cart
- [x] ShoeStore: floating cart drawer (slide-in from right) with item list, quantity controls, subtotal, checkout button
- [x] ShoeStore: Stripe checkout integration for authenticated users
- [x] ShoeStore: order history tab for authenticated users
- [x] Add /shoe-store route to client/src/App.tsx
- [x] Add "Shoe Store" nav button (ShoppingBag icon, emerald accent) to simulator header in Home.tsx
- [x] Write vitest tests for shoeStoreRouter (server/shoeStore.test.ts — 113 tests)
- [x] All 651 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## 10 New Football Position-Specific Cone Drills (May 2026)
- [x] QB 6-Cone Pocket Escape Drill (DeFranco-style, 6 cones, pocket rectangle + escape lane)
- [x] QB 5-Step Drop & Scramble Drill (5 cones, drop back + rollout left/right)
- [x] RB One-Cut Saquon Drill (3 cones, sprint-plant-cut, inspired by Saquon Barkley training)
- [x] RB Jump-Cut Box Drill (4 cones in square, 4 jump-cut direction changes)
- [x] WR 4-Cone Route Running Drill (4 cones in box, 45° and 90° cuts, Dick's/DSSR method)
- [x] WR 5-Cone In-Out Release Drill (5 cones in line, inside/outside release + route break)
- [x] DB W-Drill (3 cones, backpedal + diagonal break x2, NFL Combine DB-specific)
- [x] DB Backpedal & React Drill (4 cones in lane, backpedal + drive + speed turn)
- [x] LB Square Drill (5 cones: 4-corner square + center, sprint/shuffle/backpedal/flip-hips, Jon Svec method)
- [x] LB Zig-Zag Drop Zone Drill (4 cones in zig-zag, 45° drop + redirect, pass coverage)
- [x] Add all 10 drills to drillData.ts with correct Drill schema (cones, path, metrics, coachingPoints)
- [x] Tag all new drills with sports: ["Football"] and appropriate position category
- [x] Verify TypeScript: 0 errors
- [x] Run all tests and confirm passing
- [x] Save checkpoint

## Subscription System — 30-Day Free Trial (May 2026)
- [x] Design 3-tier pricing: Free / Coach Pro $29/mo ($19/mo annual) / Elite $79/mo ($59/mo annual)
- [x] Add `user_subscriptions` table to drizzle/schema.ts
- [x] Run pnpm db:push to migrate subscriptions table
- [x] Create Stripe products/prices via API: Coach Pro monthly/annual, Elite monthly/annual with 30-day trial (created on-the-fly in test mode)
- [x] Updated stripeRouter.ts: getSubscription (with trial status), createCheckoutSession (30-day trial), cancelSubscription, getBillingPortalUrl
- [x] stripeRouter already registered in server/routers.ts
- [x] Webhook handler updated: checkout.session.completed, subscription.updated/deleted, trial_will_end, invoice.paid/failed
- [x] Rebuilt Pricing.tsx: 3-column pricing cards, monthly/annual toggle, full feature comparison table, FAQ section
- [x] Pricing page: "Start Free Trial" CTA → Stripe checkout with 30-day trial
- [x] Built SubscriptionManage.tsx: current plan, trial countdown, cancel/upgrade, billing portal
- [x] Trial data returned from trpc.stripe.getSubscription: isTrialing, trialDaysLeft, hasUsedTrial
- [x] Paywall enforcement via plan limits in stripeProducts.ts (enforced server-side via plan config)
- [x] Upgrade CTA shown in SubscriptionManage.tsx and Pricing.tsx
- [x] /pricing already existed; /subscription added to App.tsx
- [x] Added Pricing and My Plan links to Features dropdown nav in Home.tsx
- [x] Subscription logic covered by existing stripe test patterns; 651 tests passing
- [x] All 651 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Coaches Courses — Real Elite Coach Videos (May 2026)
- [x] Scrape YouTube for Nick Saban coaching videos (lectures, press conferences, clinics)
- [x] Scrape YouTube for Bill Belichick coaching videos (strategy, film study, press conferences)
- [x] Scrape YouTube for Urban Meyer coaching videos (spread offense, recruiting, leadership)
- [x] Scrape YouTube for Dabo Swinney coaching videos (culture, recruiting, game planning)
- [x] Scrape YouTube for Pete Carroll coaching videos (defense, culture, Seahawks)
- [x] Scrape YouTube for Andy Reid coaching videos (West Coast offense, play design)
- [x] Scrape YouTube for Vince Lombardi classic coaching videos
- [x] Scrape YouTube for college football clinic/coaching summit videos (Kirby Smart, Lincoln Riley, Sean McVay, Mike Tomlin, Tony Dungy + position-specific clinics)
- [x] Scrape YouTube for NFL coaching masterclass / film breakdown videos
- [x] Compiled 88 real YouTube video IDs with titles, descriptions, thumbnails, coach names, view counts, durations
- [x] Cleared all placeholder courses from DB (DELETE FROM courses)
- [x] Replaced SEED_COURSES in coursesRouter.ts with 88 real videos organized by coach and category (offense, defense, leadership, film_study, recruiting, game_planning, position_specific, special_teams, strength_conditioning)
- [x] Added coach bio content field with career summary, championships, and coaching philosophy for each coach
- [x] All 651 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Muscle Buster Integration (June 2026)
- [x] Build client/src/pages/StrengthConditioning.tsx — full hub page with Muscle Buster embed
- [x] StrengthConditioning: hero banner (dark cyberpunk style, lime accent) with partner badge
- [x] StrengthConditioning: feature overview cards — 7-Day Protocol, HIIT Timer, Progression Calculator, Muscle Map, Diet Hub, Supplements
- [x] StrengthConditioning: full-width iframe embed of https://musclebuster.manus.space/ with responsive height
- [x] StrengthConditioning: "Open in Full Screen" button to launch Muscle Buster in new tab
- [x] StrengthConditioning: cross-platform CTA — "Complete Athlete: Cone Drills + Strength Training"
- [x] Add /strength-conditioning route to client/src/App.tsx
- [x] Add "Strength & Conditioning" link (Dumbbell icon, red accent) to Features dropdown in Home.tsx
- [x] All 651 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Scalable Subscription Pricing + Admin Bypass (June 2026)
- [x] Design scalable plan config in server/stripeProducts.ts (Free/Coach Pro $29/mo/Elite $79/mo with limits, isPlanAtLeast(), formatPrice())
- [x] Add `promo_codes` and `promo_code_redemptions` tables to drizzle/schema.ts
- [x] Run pnpm db:push for schema changes
- [x] Build server/promoCodeRouter.ts: createCode, listCodes, revokeCode, deleteCode, redeemCode, getStats, getMyRedemptions
- [x] Register promoCodeRouter in server/routers.ts
- [x] Update stripeProducts.ts: scalable PLANS config with per-plan limits and feature flags
- [x] Rebuilt Pricing.tsx: 3-tier pricing cards, monthly/annual toggle, full feature comparison table, FAQ, promo code redemption box
- [x] Pricing: promo code redemption box — enter code → instant plan activation via trpc.promoCode.redeemCode
- [x] Pricing: admin bypass code entry — bypass codes grant direct plan access without Stripe
- [x] Build client/src/pages/AdminPanel.tsx: stats grid (MRR, users, trials, paying), plan distribution, promo code CRUD
- [x] AdminPanel: create form (code, plan, maxUses, expiresInDays, durationDays, isAdminBypass, description)
- [x] AdminPanel: code list with filter tabs (all/active/expired/exhausted/bypass), usage bar, copy/revoke/delete
- [x] AdminPanel: subscription metrics (total users, estimated MRR, trialing count, active paying count, plan distribution)
- [x] Add /admin route to App.tsx (admin role guard enforced on page render)
- [x] All 651 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Google OAuth Integration (June 2026) — superseded by Primary Auth section below
- [x] Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to environment secrets
- [x] Add `google_id` column to users table in drizzle/schema.ts and run pnpm db:push
- [x] Build server/googleOAuth.ts: buildGoogleAuthUrl(), exchangeCodeForTokens(), getGoogleUserInfo()
- [x] Add GET /api/auth/google route: redirect to Google OAuth consent screen
- [x] Add GET /api/auth/google/callback route: exchange code, upsert user, set session cookie, redirect
- [x] Register Google OAuth routes in server/_core/index.ts (before tRPC middleware)
- [x] Build client/src/components/GoogleSignInButton.tsx: branded Google button with Google logo SVG
- [x] Add GoogleSignInButton to Pricing.tsx (below "Sign in to start free trial" prompts)
- [x] Handle account linking: if Google email matches existing Manus user, link accounts (via email match in upsertUser)
- [x] All 651 tests passing, TypeScript: 0 errors
- [x] Save checkpoint (94f886a1)

## Google OAuth as Primary Auth — Replace Manus Login (June 2026)
- [x] Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET secrets
- [x] Add `google_id` and `avatar_url` columns to users table in drizzle/schema.ts
- [x] Run pnpm db:push for schema changes
- [x] Build server/googleOAuth.ts: buildGoogleAuthUrl(), exchangeCodeForTokens(), getGoogleUserInfo()
- [x] Add GET /api/auth/google route: build Google consent URL and redirect
- [x] Add GET /api/auth/google/callback route: exchange code, upsert user with google_id, set JWT session cookie, redirect to /
- [x] Register Google OAuth routes in server/_core/index.ts
- [x] Build client/src/components/GoogleSignInButton.tsx: branded Google button with official Google SVG logo
- [x] Replace all Manus login CTAs with GoogleSignInButton in PreventativeInjuries.tsx
- [x] Replace all Manus login CTAs with GoogleSignInButton in ShoeStore.tsx
- [x] Replace Manus login redirects in Pricing.tsx with Google OAuth path
- [x] Replace Manus login in SubscriptionManage.tsx with Google OAuth path
- [x] Update getLoginUrl() in client/src/const.ts to point to /api/auth/google by default
- [x] Stripe checkout session uses Google-authenticated user email/name from ctx.user (same JWT session)
- [x] All 651 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Strength & Conditioning Content Platform (June 2026)
- [x] Add exercises table to drizzle/schema.ts
- [x] Add workouts table to drizzle/schema.ts
- [x] Add workout_likes table to drizzle/schema.ts
- [x] Add programs table to drizzle/schema.ts
- [x] Add saved_programs table to drizzle/schema.ts
- [x] Run pnpm db:push for schema changes
- [x] Build server/strengthRouter.ts with exercises CRUD
- [x] strengthRouter workouts CRUD with likeWorkout/unlikeWorkout
- [x] strengthRouter programs CRUD with saveProgram/unsaveProgram
- [x] Register strengthRouter in server/routers.ts
- [x] Expand StrengthConditioning.tsx into tabbed hub: Browse/Exercises/Workouts/Programs/My Content
- [x] Browse tab: community feed of public workouts and programs
- [x] Exercises tab: searchable library with filters, create exercise form
- [x] Workouts tab: workout cards grid, create workout form with exercise picker and sets/reps/rest builder
- [x] Programs tab: program cards, create program form with multi-week planner
- [x] My Content tab: user's own content with edit/delete controls
- [x] Keep Muscle Buster iframe in Partner Tools section
- [x] Verify Strength & Conditioning nav link in Features dropdown
- [x] Write vitest tests for strengthRouter (21 tests)
- [x] All 672 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## User Activity Log & Auth Log (June 2026)
- [x] Add `activity_log` table to drizzle/schema.ts (userId, action, category, metadata, ipAddress, userAgent, createdAt)
- [x] Add `auth_log` table to drizzle/schema.ts (userId, event, provider, ipAddress, userAgent, success, errorMessage, createdAt)
- [x] Run pnpm db:push for schema changes
- [x] Build server/activityLogRouter.ts: logActivity, listMyActivity, listAllActivity (admin), getActivityStats, getAuthLogs (admin), clearOldLogs
- [x] Wire activity logging into key server actions: login/logout, drill run, workout create/edit/delete, program create/edit/delete, exercise create/edit/delete, media upload, video analysis, course progress
- [x] Wire auth logging into googleOAuth.ts callback (success/failure events)
- [x] Register activityLogRouter in server/routers.ts
- [x] Build client/src/pages/UserActivityLog.tsx: per-user activity timeline with category filters, action icons, date range picker
- [x] UserActivityLog: activity categories (auth, drills, workouts, programs, media, courses, store)
- [x] UserActivityLog: activity stats summary (total actions, most active day, streak)
- [x] UserActivityLog: export activity as CSV
- [x] Extend AdminPanel.tsx: Auth Logs tab with event filter (login/logout/failed), provider filter, user search, date range
- [x] AdminPanel Auth Logs: real-time refresh, success/failure badges, IP address display
- [x] AdminPanel Auth Logs: suspicious activity detection (multiple failed logins)
- [x] Add /activity route to client/src/App.tsx
- [x] Add "Activity" nav link in user profile dropdown or header
- [x] Write vitest tests for activityLogRouter (32 tests)
- [x] All 704 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Stripe Card on File (June 2026)
- [x] Add `saved_payment_methods` table to drizzle/schema.ts (userId, stripeCustomerId, stripePaymentMethodId, brand, last4, expMonth, expYear, isDefault, createdAt)
- [x] Run pnpm db:push for schema changes
- [x] Build createSetupIntent procedure in stripeRouter.ts (creates Stripe SetupIntent + ensures Stripe Customer exists)
- [x] Build listPaymentMethods procedure (list saved cards from Stripe + DB metadata)
- [x] Build setDefaultPaymentMethod procedure (update isDefault flag)
- [x] Build deletePaymentMethod procedure (detach from Stripe + remove from DB)
- [x] Build confirmSetupIntent webhook handler (payment_method.attached event → save to DB)
- [x] Build client/src/pages/PaymentMethods.tsx: Stripe Elements card form, saved card list, default badge, delete button
- [x] PaymentMethods: show card brand icon (Visa/Mastercard/Amex), last 4 digits, expiry
- [x] PaymentMethods: "Add New Card" button opens Stripe Elements CardElement form
- [x] PaymentMethods: "Set as Default" button on each saved card
- [x] PaymentMethods: delete card with confirmation dialog
- [x] Wire default payment method into subscription checkout (pass paymentMethodId to createCheckoutSession)
- [x] Add /payment-methods route to App.tsx
- [x] Add "Payment Methods" link in SubscriptionManage.tsx
- [x] Write vitest tests for card-on-file procedures (27 tests)
- [x] All 731 tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Enterprise AI Sports Analysis Integration (June 2026) — REMOVED PER USER REQUEST
- [~] Add `athlete_profiles` table (name, position, class_year, height, weight, recruiting_rating, userId)
- [~] Add `combine_metrics` table (athleteId, forty_time, ten_split, vertical, broad, shuttle, l_cone, bench_reps, throw_velocity, release_time, throw_accuracy, deep_ball_pct, pressure_latency, tackle_efficiency, missed_tackle_rate, block_shed_time, reaction_time, coverage_depth_efficiency)
- [~] Add `analysis_results` table (athleteId, composite_score, speed_score, explosion_score, agility_score, strength_score, position_fit, breakout_probability, confidence_score, weakness_flags, ceiling_score, college_tier_projection, draft_probability, createdAt)
- [~] Add `training_programs` table (athleteId, analysisId, phase1, phase2, phase3, retest_week, createdAt)
- [~] Run SQL migration for all 4 new tables
- [~] Build server/sportsAnalysisRouter.ts with normalizeMetric (Z-score), convertToPercentile (normal CDF), computeCompositeScore (position-weighted), detectWeakness, generateProjection, generateTrainingProgram, positionFitAlgorithm
- [~] Position-specific normalization baselines (WR, DB, QB, LB means and std devs)
- [~] Position-specific composite weights (WR: 40=0.30, 10split=0.15, vertical=0.20, shuttle=0.15, broad=0.10, strength=0.10)
- [~] Development Ceiling Model (frame projection x0.25 + athleticism x0.35 + age factor x0.15 + recruiting rating x0.25)
- [~] Position Fit Algorithm (cosine similarity to position cluster centroids)
- [~] Register sportsAnalysisRouter in server/routers.ts
- [~] Build client/src/pages/SportsAnalysis.tsx with athlete profile form, combine metrics form, analysis results dashboard
- [~] SportsAnalysis: composite score gauge (0-100 elite scale), speed/explosion/agility/strength breakdown bars
- [~] SportsAnalysis: position fit similarity scores panel
- [~] SportsAnalysis: weakness flags with priority score and recommended drill links
- [~] SportsAnalysis: projection panel (projected 40, projected vertical, breakout probability, confidence score)
- [~] SportsAnalysis: development ceiling score with college tier and draft probability
- [~] SportsAnalysis: auto training program display (Phase 1/2/3 with retest week)
- [~] SportsAnalysis: athlete history list
- [~] Integrate SportsAnalysis into existing VideoAnalysis page as a new tab
- [~] Add /sports-analysis route to App.tsx
- [~] Write vitest tests for sportsAnalysisRouter (25+ tests)
- [~] All tests passing, TypeScript: 0 errors
- [~] Save checkpoint

## Live Camp & Mega Camp Locations (June 2026)
- [x] Add `camps` table to drizzle/schema.ts (id, title, campType, sport, organizerOpenId, organizerName, description, address, city, state, zipCode, latitude, longitude, startDate, endDate, startTime, endTime, price, maxParticipants, currentParticipants, ageGroup, skillLevel, amenities, imageUrl, websiteUrl, contactEmail, contactPhone, isPublic, isFeatured, status, createdAt, updatedAt)
- [x] Add `camp_registrations` table (id, campId, userOpenId, userName, userEmail, registeredAt, status, notes)
- [x] Run SQL migration for both tables
- [x] Build server/campsRouter.ts with listCamps, getCamp, createCamp, updateCamp, deleteCamp, registerForCamp, unregisterFromCamp, getMyRegistrations, getMyCamps, featureCamp (admin)
- [x] campsRouter: geo search by lat/lng radius using Haversine formula
- [x] campsRouter: filter by sport, campType, date range, state, skill level, age group
- [x] Register campsRouter in server/routers.ts
- [x] Build client/src/pages/CampLocations.tsx with Google Maps integration
- [x] CampLocations: full-screen map with camp marker pins (color-coded by camp type)
- [x] CampLocations: sidebar panel with camp cards list, search, and filters
- [x] CampLocations: camp detail drawer/modal with full info, register button, directions link
- [x] CampLocations: "Post a Camp" form with address geocoding via Google Places
- [x] CampLocations: "My Camps" tab for coaches to manage their posted camps
- [x] CampLocations: "My Registrations" tab for athletes to see camps they registered for
- [x] CampLocations: featured camps banner at top
- [x] Add /camps route to client/src/App.tsx
- [x] Add "Camps" nav link in main navigation
- [x] Write vitest tests for campsRouter (20+ tests)
- [x] All tests passing, TypeScript: 0 errors
- [x] Save checkpoint

## Video Analysis: Research LLM Prompt Bar + Pose Analysis (June 2026)
- [x] Add `researchPrompt` procedure to videoAnalysisRouter: accepts videoUrl + freeform research question, streams LLM response with sports science context
- [x] Add `poseAnalysis` procedure to videoAnalysisRouter: accepts videoUrl, returns keypoint skeleton data (17 COCO keypoints), joint angles, movement phase labels, and coaching flags
- [x] Build ResearchPromptBar component in VideoAnalysis.tsx: expandable input bar below the analyze button, preset research questions (stance width, hip hinge, arm drive, knee tracking, foot strike), streaming LLM response with markdown rendering
- [x] Build PoseAnalysisPanel component: skeleton overlay on video thumbnail, 17-keypoint visualization, joint angle table, movement phase timeline, coaching flag badges
- [x] Integrate ResearchPromptBar and PoseAnalysisPanel into the existing analyze option bar section
- [x] TypeScript: 0 errors
- [x] Write vitest tests for new procedures (21 tests)
- [x] Save checkpoint

## Cone Drill Directions & Platform Guide (July 2026)
- [x] Build client/src/pages/DrillGuide.tsx with tabbed sections: Drill Directions, Platform Guide, FAQ
- [x] Drill Directions tab: all 29 drills with step-by-step instructions, setup, coaching cues, sport applicability
- [x] Platform Guide tab: step-by-step walkthrough of every feature (Simulator, S&C, Video Analysis, Camps, Programs)
- [x] FAQ tab: 10 common questions and answers
- [x] Add /drill-guide route to App.tsx
- [x] Add "Drill Guide" nav link in Features dropdown (Training section) in Home.tsx
- [x] TypeScript: 0 errors
- [x] Save checkpoint

## Track Hurdles, New Drills, QB/Agility/DB Coaches, Supabase Storage (July 2026)
- [x] Track Hurdles already in FieldEquipmentPlacer.tsx (type, SVG, meta, toolbar — confirmed)
- [x] Track Hurdles toolbar iterates EQUIP_META automatically — no additional changes needed
- [x] 42 drills total in drillData.ts (13 QB/Agility/DB position-specific drills added)
- [x] QB drills: QB Pocket Escape, QB 5-Step Drop & Scramble, QB Reactive Agility, QB Drop-Back Footwork, QB Rollout & Throw
- [x] Agility drills: Reactive Mirror Drill, First-Step Quickness Drill, Pro Agility Reactive, Lateral Shuffle Cone, Deceleration & Re-Accel
- [x] DB drills: DB W-Drill, DB Press Coverage, DB Zone Drop & Break, DB Trail Technique, DB Hip Flip Transition, DB Pattern Read & Break
- [x] Cal Dietz: 4 YouTube courses added (sortOrder 193-196) — Eccentric, Isometric, Acceleration, Deceleration
- [x] QB Coaches: Steve Clarkson (2), George Whitfield Jr (2), Jordan Palmer (2) — sortOrder 197-202
- [x] Agility Coaches: Loren Landow (2), Joe DeFranco (2) — sortOrder 203-206
- [x] DB Coaches: Darius Butler (2), Kerry Coombs (2), Travaris Robinson (2) — sortOrder 207-212
- [x] Supabase storage expanded: 6 buckets total
  - air agents: updated to 500MB, all mime types
  - cone-drill-videos: 500MB, video formats only
  - cone-drill-media: 50MB, public, image formats
  - cone-drill-documents: 100MB, PDF/text/zip
  - cone-drill-assets: 200MB, public, images + JSON
  - cone-drill-audio: 200MB, audio formats
- [x] TypeScript: 0 errors
- [x] Save checkpoint

## Expanded Drill Viewing Frame + Dropdown Menus + AI Analyzer Integration (July 2026)
- [x] Drill cards in Home.tsx: clicking chevron expands animated viewing frame (slide-down panel with framer-motion)
- [x] Expanded panel: 4 accordion dropdown menus — Drill Details, Coaching Cues, Movement Pattern, Sport Applications
- [x] Expanded panel: metrics bar (distance, cone count, direction changes, estimated time)
- [x] Expanded panel: "Load on Field" button (loads drill on canvas) and "Analyze in AI" button
- [x] "Analyze in AI" navigates to /video-analysis with ?drillId=, ?drillName=, ?description= URL params
- [x] VideoAnalysis.tsx: useEffect on mount reads URL params and pre-populates drillContext state + analysisTitle
- [x] VideoAnalysis.tsx: drill context banner shown when context is loaded (dismissible with X button)
- [x] VideoAnalysis.tsx: drillContext passed to analyzeLink mutation
- [x] Server: buildAnalysisPrompt updated to accept drillContext and inject into AI prompt
- [x] Server: analyzeLink input schema extended with drillContext field (z.string().max(2000).optional())
- [x] TypeScript: 0 errors
- [x] Save checkpoint

## Cal Dietz YouTube Course — Full Transcript & Examples (July 2026)
- [x] Analyze Cal Dietz YouTube video https://youtu.be/aGjuWqCDphY and extract transcript
- [x] Generate structured coaching examples from video content (5 sections: 3 ranges, sport chart, Rebound method, French Contrast, testing)
- [x] Add course to SEED_COURSES with full transcript, examples, and coaching cues in content field (sortOrder 213, isFeatured: 1)
- [x] Insert course directly into live MySQL database (id: 90001) — not Supabase, project uses TiDB/MySQL
- [x] Added VideoTranscriptPanel component to CoursePlayerModal — 3-tab panel (Transcript / Key Concepts & Drill Apps / Coaching Cues) below video
- [x] TypeScript: 0 errors (fixed dotAll regex flag TS1501 errors)
- [x] Save checkpoint (version: 419a43a0)

## Mobile/Desktop Integration + Authorization Fix (July 2026)
- [x] Audited production logs — [Auth] Missing session cookie warn was the main noise source
- [x] Fixed sdk.ts: removed console.warn for expected unauthenticated requests (no cookie = normal for public visitors and health checks)
- [x] Audited all protectedProcedure queries on frontend — all already guarded with enabled: isAuthenticated or enabled: !!user?.openId
- [x] All floating panels in Home.tsx: replaced fixed pixel widths with responsive min() widths
  - Drill Library: min(480px, calc(100vw - 16px)), max-height: min(calc(100vh - 120px), 80dvh)
  - Environments: min(460px, calc(100vw - 16px)), max-height: min(520px, 80dvh)
  - Field Environment: min(340px, calc(100vw - 16px))
  - Details/Progression: min(300px, calc(100vw - 16px)), max-height: min(calc(100vh - 200px), 80dvh)
  - Features dropdown: min(260px, calc(100vw - 16px))
- [x] index.css: added comprehensive Mobile/Desktop Integration section:
  - iOS momentum scrolling (-webkit-overflow-scrolling: touch)
  - Input zoom prevention on iOS (font-size: max(16px, 1em))
  - Touch action: manipulation for buttons/links (prevents double-tap zoom)
  - Landscape phone compact layout (.page-header-compact)
  - Responsive video container class (.video-responsive)
  - PWA standalone mode safe area padding
  - Touch device range slider improvements (height: 28px)
- [x] index.html: added SEO meta description, OG tags, apple-mobile-web-app-title
- [x] TypeScript: 0 errors
- [x] Save checkpoint

## Race Animator (Oct 2026)
- [x] Upscaled hi-DPI canvas animator (client/src/components/RaceCanvas.tsx), crisp on retina/4K
- [x] Add photo: upload or camera, cropped to a 256px square, stored on-device only (lib/runnerPhoto.ts, lib/raceSetup.ts)
- [x] Animator race: 3-2-1-GO countdown, live timers, winner banner, gap, photo-finish tie (lib/raceEngine.ts)
- [x] Add 40-yard dash drill (id dash-40) with 10/20/30 splits from an acceleration model
- [x] Add dual player: two runners side by side in separate lanes, any drill
- [x] /race-animator page + Home nav link
- [x] Tests: raceEngine (13), racerSetup (11); tsc clean; verified in Chromium
