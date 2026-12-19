# Build Gate 0 — evidence pack (T11)

_Phase 0 · branch `phase0/11-gate-0` · last updated 2026-12-19_

- **Gate source:** `PRD.md` §9 (Phase 0 — Build Gate 0), plus the
  `AGENTS.md` §7 Definition of Done.
- **Baseline commit under test:** `c363371` on `main` (T10 merge, PR #9).
  The T11 branch adds only the verification chain, evidence report, T9
  override report, screenshots, and tests that guard those artifacts; no
  product code changes.
- **Verdict:** Gate 0 evidence is complete **with the founder-approved T9
  override recorded below**. The iOS real-device spike is explicitly
  open/deferred, not passed.

## Gate 0 clause → evidence map

| Gate clause (PRD §9) | Status | Evidence |
| --- | --- | --- |
| Landing page passes Lighthouse budgets in both locales | **Passed in CI** | `lighthouserc.json` enforces performance ≥ 0.9, accessibility = 1.0, LCP ≤ 2s, CLS ≤ 0.1, TBT ≤ 200ms on `/en` and `/ar`. CI run [`50481931180`](https://github.com/mohamed-omran1/waha/actions/runs/50481931180) — `lighthouse` job [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708344). Unit guard: `tests/unit/lighthouse-config.test.ts`. |
| Demo works without signup | **Passed in CI** | `e2e/demo.spec.ts` (paused clock, 20s stages, zero post-load network, `localStorage` flag, reduced-motion jump) and `e2e/demo-rtl.spec.ts`; `docs/demo.md`; CI run [`50481931180`](https://github.com/mohamed-omran1/waha/actions/runs/50481931180) — `e2e` job [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708416). |
| iOS PWA spike report written | **Overridden / deferred** | `docs/spikes/ios-pwa-spike.md` — founder override 2026-12-19 (no iOS devices available). Report written; real-device matrix not run and recorded as an accepted open risk for Phase 1 week 1 (PRD §8.4). |
| RLS tests pass | **Passed in CI** | pgTAP suite `supabase/tests/01`–`07` (`supabase test db`) plus `tests/integration/*`; CI run [`50481931180`](https://github.com/mohamed-omran1/waha/actions/runs/50481931180) — `db` job [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708208). |
| axe AA in `en` + `ar` (AGENTS.md §7 / DoD) | **Passed in CI** | `e2e/landing.spec.ts`, `e2e/design.spec.ts`, `e2e/i18n.spec.ts` run axe (`wcag2a`, `wcag2aa`, `wcag22aa`); `e2e` job [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708416). |
| DoD checklist | **Recorded** | `.github/pull_request_template.md` carries every AGENTS.md §7 checkbox and the Contract-test line; completed in the T11 PR. |

### Full baseline CI run (all required jobs)

Run [`50481931180`](https://github.com/mohamed-omran1/waha/actions/runs/50481931180)
on `main` at `c363371`:

| Job | Result |
| --- | --- |
| `lint` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708445) |
| `typecheck` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708449) |
| `unit` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708412) |
| `db` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708208) |
| `build` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708394) |
| `e2e` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708416) |
| `lighthouse` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50481931180/job/155765708344) |

Related PR runs: T7 landing PR [#7](https://github.com/mohamed-omran1/waha/pull/7)
([run 50459423025](https://github.com/mohamed-omran1/waha/actions/runs/50459423025)),
T8 demo PR [#8](https://github.com/mohamed-omran1/waha/pull/8)
([run 50469778391](https://github.com/mohamed-omran1/waha/actions/runs/50469778391)),
T10 webhook PR [#9](https://github.com/mohamed-omran1/waha/pull/9)
([run 50481485358](https://github.com/mohamed-omran1/waha/actions/runs/50481485358)) — all green.

### Branch CI run (`phase0/11-gate-0`, PR #10)

Run [`50492608009`](https://github.com/mohamed-omran1/waha/actions/runs/50492608009)
on `phase0/11-gate-0` at `16428fe` (T11 PR [#10](https://github.com/mohamed-omran1/waha/pull/10)) —
**all jobs passed**:

| Job | Result |
| --- | --- |
| `lint` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50492608009/job/155798346887) |
| `typecheck` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50492608009/job/155798346939) |
| `unit` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50492608009/job/155798346917) |
| `db` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50492608009/job/155798346789) |
| `build` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50492608009/job/155798346561) |
| `e2e` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50492608009/job/155798347041) |
| `lighthouse` | [success](https://github.com/mohamed-omran1/waha/actions/runs/50492608009/job/155798346852) |

## Verification chain

`npm run verify` is now the full Gate 0 chain and runs in this order:

1. `lint:logical`
2. `lint`
3. `typecheck`
4. `test` (Vitest unit)
5. `test:db` (`supabase test db`, pgTAP)
6. `test:integration` (Vitest against local Supabase)
7. `test:e2e` (Playwright, `chromium` + `webkit` locally; PR CI runs `chromium`, nightly runs both)
8. `lighthouse` (Lighthouse CI against `/en` and `/ar`)

`npm run verify:static` keeps the Docker-free path (`lint:logical`, `lint`,
`typecheck`, `test`, `build`). `tests/unit/verify-script.test.ts` guards both
chains.

### Local run on this workstation (Windows, no Docker/WSL)

| Check | Result |
| --- | --- |
| `npm run lint:logical` | pass (45 files) |
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm run test` | pass (23 files, 209 tests) |
| `npm run build` | pass |
| `supabase test db`, `test:integration`, Supabase-backed `test:e2e` | not runnable here (no Docker/WSL); verified in CI (`db` + `e2e` jobs) |
| `npm run lighthouse` | local Windows run failed budgets (`performance` 0.84–0.85, TBT ~600ms; a11y 1.0, LCP, CLS passed). CI run `50481931180` on Linux passed the same budgets on the same code. Local result is recorded as an environment variance, not waived: the CI Lighthouse job is the gate authority. |
| `npm run capture:gate-evidence` | pass (screenshots below) |

## Committed screenshots

Captured by `scripts/capture-gate-evidence.mjs` (`npm run capture:gate-evidence`)
against a production build (`npm run build && npm run start`) with
`prefers-reduced-motion: reduce`:

| Locale | 390×844 | 1440×900 |
| --- | --- | --- |
| `en` (LTR) | `docs/evidence/gate-0/en/390x844.png` | `docs/evidence/gate-0/en/1440x900.png` |
| `ar` (RTL) | `docs/evidence/gate-0/ar/390x844.png` | `docs/evidence/gate-0/ar/1440x900.png` |

`tests/unit/gate-0-evidence.test.ts` checks all four PNGs exist with the
exact required dimensions, and that this report and the T9 override report
exist.

## T9 override (founder decision, 2026-12-19)

The founder has no iOS devices and directed that T9 be overridden so
Phase 0 can move forward. `docs/spikes/ios-pwa-spike.md` is the resulting
report:

- **Satisfied:** the Gate 0 report artifact exists and explains the gap.
- **Not satisfied / accepted open risk:** no real-device iOS PWA results
  (installable shell, locked-screen completion alert, background audio,
  25-minute accuracy, clock/sleep drift) were collected.
- **Follow-up:** run the real-device spike in Phase 1 week 1 per PRD §8.4
  before making any iOS PWA capability claim; escalate to the founder if a
  capability fails (it may affect the web-first decision).

## Open items carried past Gate 0

- **iOS PWA device spike** — deferred under the T9 override (above).
- **Nightly WebKit sweep** — the scheduled `e2e-nightly.yml` runs on `main`
  are red (runs `50264600780`, `50467969510` failed the combined
  `chromium + webkit` step). PR CI is `chromium` only per A12, so this is
  not a Gate 0 clause, but it removes WebKit regression coverage while the
  iOS device spike is deferred. Triage in Phase 1 week 1.
- **Arabic copy** — complete draft, awaits fluent human review
  (`docs/copy-review.md`); `data-copy-status="pending-review"` stays on
  `/ar` until reviewed.
- **Legal pages** — privacy and terms remain unpublished stubs
  (`TODO(legal)`); lawyer/founder-owned.
- **Fonts** — interim licensed pair, pending founder sign-off
  (`docs/fonts.md`).
- **Payments** — Paddle sandbox webhook skeleton only; live charging
  remains blocked (`docs/payments.md`).
- **Analytics** — typed no-op telemetry facade only; no SDK until approved.

## PR checklist status (T11)

- Full `npm run verify` chain defined and guarded by unit tests.
- T9 override report and Gate 0 report committed.
- `en`/`ar` screenshots committed at both viewports.
- No product copy, no invented numbers, no competitor/app names.
- Contract test: **PASS** — this task adds verification and evidence only;
  it changes no user-facing mechanic, stores no new data, and makes no
  unverifiable claim (the T9 gap is documented as unverified).
