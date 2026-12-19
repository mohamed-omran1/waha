# Live seed demo (T8)

The `#demo` section on the landing page includes a client-only, twenty-second
seed demo. One button starts it, with no signup, no email field, and no booking.

## Timeline

The demo state is a pure function of elapsed time, defined in
`src/features/demo/timeline.ts`. It is timestamp-driven, never a counter:

- `startedAt = Date.now()` is captured on the start (or replay) click.
- A single `setTimeout` is scheduled for the next boundary using
  `nextBoundaryIn(elapsed)`.
- Every tick recomputes `elapsed = Date.now() - startedAt`, derives the stage
  and progress, then reschedules at the next boundary.
- A `visibilitychange` listener recomputes immediately when the tab becomes
  visible, so throttling and sleep do not strand the demo.
- `requestAnimationFrame` only smooths the progress fill width. State never
  depends on animation frames, and the frame is cancelled on unmount and
  cleanup.

| t (ms) | `data-demo-state` | Scene | Live region (polite) | `aria-valuenow` |
| --- | --- | --- | --- | --- |
| idle | `idle` | empty dune; seed on the sand | (empty) | 0 |
| 0 | `planted` | seed settles into soil | Your seed is settling into the sand. | 0 |
| 5,000 | `sprout` | first leaf opens | A first leaf opens toward the light. | 25 |
| 10,000 | `grown` | young palm, trunk forming | Your palm is finding its shape. | 50 |
| 20,000 | `complete` | full palm with soft gold glow | It grew. | 100 |

`aria-valuenow` changes only at stage boundaries (0 / 25 / 50 / 100), never
per frame. The scene uses a fixed `aspect-[4/3]` box with a capped height, and
the action row reserves `min-h-11`, so state changes do not shift layout.

## No account and no network guarantee

The demo never imports Supabase or calls `ensureAnonymousSession`, and it
performs no `fetch` or `XMLHttpRequest`. `tests/unit/landing.test.ts` guards
this architecture, and `e2e/demo.spec.ts` records page requests from the start
click through completion and expects none.

The landing page's existing anonymous-auth provider still bootstraps a session
in the background on page load (T6, by design). That happens before the demo
window; the demo itself creates nothing, changes no account, and leaves the
session id unchanged. The session equality check is skipped when
`/api/auth/session` is unavailable (for example, a 401 without a local
Supabase stack).

Telemetry `demo_started` and `demo_seed_planted` are inert entries in the typed
telemetry facade. They perform no network request, touch no SDK or storage, and
carry only `{ locale }` — no identifiers, session data, or device data.
`demo_started` fires on the plant click; `demo_seed_planted` fires when the
planted stage commits. Under reduced motion both fire on the click.

## Storage

One `localStorage` key is used: `waha.demo.completed.v1`. It is written as
`"1"` on completion and read after mount (not during render, so SSR and
hydration match). If set, the demo renders the completed state with
"Plant another seed" and no timers. Replaying starts a fresh run. Storage
access is wrapped so restricted contexts still run without persistence.

## Reduced motion

The demo reads `matchMedia("(prefers-reduced-motion: reduce)")` in a mount
effect and listens for changes. When reduced motion is active, the start click
resolves straight to `complete` with no twenty-second beat. Stage nodes carry
`motion-safe:animate-rise`; in a normal run their computed `animation-name` is
`waha-rise`, while under reduced motion it is `none`. The global reduced-motion
CSS rules remain a second line of defence for transitions and animations.

## Why state is not driven by CSS animations

CSS animations can pause when a tab is hidden, restart on repaint, and cannot
be trusted as a clock after sleep or throttling. The demo's contract is that
elapsed wall time determines the stage, progress, and live announcement, so
the visuals stay correct after reload, long throttling, or reduced motion. The
CSS `motion-safe:animate-rise` classes only decorate the stage swap; they never
decide whether a stage happened.

## Accessibility and RTL

- Start and replay are real `<button>` elements; the waitlist link is a real
  anchor to `#waitlist`.
- One `aria-live="polite"` region with `aria-atomic` stays empty until the
  first stage commits and announces each stage change.
- The progress track is a labelled `role="progressbar"`.
- The inline SVG scene is `aria-hidden="true"` and is not mirrored in RTL.
- The progress fill is a block child of the track, so it grows from the inline
  start automatically in both LTR and RTL without physical direction
  utilities.

## Copy

All visible strings live under `landing.demo.*` in `messages/en.json` and
`messages/ar.json`. The Arabic strings are drafts marked pending human review
by the existing landing page marker and listed in `docs/copy-review.md`.

## Test hooks

| Attribute | Where | Values |
| --- | --- | --- |
| `data-demo-state` | demo root | `idle` \| `planted` \| `sprout` \| `grown` \| `complete` |
| `data-demo-stage` | each visible scene stage group | `planted` \| `sprout` \| `grown` |
| `data-demo-animated` | nodes carrying `motion-safe:animate-rise` | — |
| `data-demo-progress` | progress track (`role="progressbar"`) | — |
| `data-demo-progress-fill` | progress fill child | — |
