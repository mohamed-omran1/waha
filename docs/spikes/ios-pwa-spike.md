# iOS PWA spike (T9) — overridden and deferred

_Phase 0 · last updated 2026-12-19_

## Status

**Overridden by the founder on 2026-12-19. Deferred.** T9's real-device iOS
spike could not be run because no iOS devices are available. Rather than
publish unverified capability claims (AGENTS.md §2 principle 5, §3.5), the
spike is deferred and this override report stands in its place for Build
Gate 0.

## What T9 specified

1. A minimal installable shell: `public/manifest.webmanifest`, a minimal
   `public/sw.js`, and service-worker registration guarded to production.
2. A `noindex` spike timer page at `/[locale]/spike/timer` using
   timestamp-only timing (`startedAt` + `Date.now()`, recompute on
   `visibilitychange`), never `setInterval` counting.
3. A results matrix per device, OS, and build covering: completion alert
   while locked, background audio, 25-minute accuracy, and clock/sleep
   drift, with a go/no-go recommendation.

Under the override, **none of these were built or tested on device
hardware.** The Phase 0 landing page, live demo, anonymous auth, waitlist,
design system, and Paddle sandbox skeleton do not depend on T9.

## Verified vs unverified

| Capability | Status | Notes |
| --- | --- | --- |
| Installable PWA shell (manifest, icons, service worker) | Not built | Phase 0 ships no installable shell; PWA ships in Phase 1. |
| Timestamp-driven timer logic | Verified in code/tests only | The T8 demo timeline is timestamp-driven and covered by Playwright clock tests; that does not establish iOS background behavior. |
| Background timers and locked-screen updates | **Unverified on iOS** | Requires real iOS Safari / installed-PWA device testing. |
| Completion alert while locked | **Unverified on iOS** | Web Push on iOS requires the web app to be added to the Home Screen. |
| Background audio | **Unverified on iOS** | Safari/installed-PWA behavior needs a real device. |
| Clock/sleep drift after backgrounding | **Unverified on iOS** | The timestamp design targets this risk; device proof is pending. |
| Playwright WebKit (nightly + release) | Available | Engine-level regression coverage on desktop WebKit only; not a substitute for iOS device or installed-PWA evidence. |

## Gate 0 handling

PRD §9 lists "iOS spike report written" as a Build Gate 0 clause. This
document is that report artifact, written as an explicit founder override:
the real-device evidence portion is **open, not passed**, and is recorded
as an accepted known gap for Phase 0 completion in `docs/gate-0-report.md`.

## Residual risk and required follow-up

- PRD §8.4 places the real spike in Phase 1, week 1. Run it there on at
  least one current iOS device (physical device or device cloud) before
  Phase 1 commits to any iOS-facing capability.
- Before any iOS push-notification, background-audio, or locked-screen
  completion promise appears in product or marketing copy, the spike must
  produce real device evidence.
- If a capability fails on device, escalate to the founder before building
  further; a failure may change the web-first decision (PRD §8.4,
  AGENTS.md §3 rule 8).
- No iOS PWA capability may be claimed publicly until verified with real
  device results.

## References

- PRD §8.3 (timers), §8.4 (PWA reality check), §9 (Phase 0 and Build Gate 0)
- `docs/gate-0-report.md`
