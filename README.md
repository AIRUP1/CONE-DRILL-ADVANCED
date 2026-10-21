# Cone Drill Advanced

Cone Drill Builder with the **Race Animator**: an upscaled drill animator for coaches and athletes.

## Race Animator (`/race-animator`)
- Hi-DPI canvas animator, crisp on retina and 4K screens
- **Photos:** upload or take a photo per player (kept on the device only)
- **Race mode:** 3-2-1-GO countdown, live timers, winner, gap and photo-finish ties
- **40-yard dash:** yard lines plus 10/20/30 splits modelled from each runner's 40 time (estimates, not hand-timed)
- **Dual player:** two runners side by side on any drill

Code: `client/src/components/RaceCanvas.tsx`, `client/src/pages/RaceAnimator.tsx`,
`client/src/lib/{raceEngine,raceSetup,runnerPhoto}.ts` (with tests).

## Develop
```bash
pnpm install
pnpm check        # TypeScript
pnpm vitest run client/src/lib
pnpm dev
```
Secrets (Stripe, Supabase, Anthropic, etc.) are environment variables and are not stored in this repo.
