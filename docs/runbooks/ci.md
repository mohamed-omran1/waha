# CI runbook

## Workflows

| Workflow                | File                                     | Triggers                                                                         | Browsers              | Purpose                                    |
| ----------------------- | ---------------------------------------- | -------------------------------------------------------------------------------- | --------------------- | ------------------------------------------ |
| CI                      | `.github/workflows/ci.yml`               | `pull_request`, push to `main`, push to `spike/**`                               | `chromium` only       | Required checks for every PR               |
| E2E nightly             | `.github/workflows/e2e-nightly.yml`      | nightly `schedule` (03:00 UTC), `release: published`, manual `workflow_dispatch` | `chromium` + `webkit` | Full cross-browser sweep                   |
| Update visual snapshots | `.github/workflows/update-snapshots.yml` | manual `workflow_dispatch`                                                       | `chromium` on Linux   | Regenerate Playwright screenshot baselines |

Both workflows use Node from `.nvmrc` (`26`) and the npm cache. PR CI cancels superseded runs on the same ref (`concurrency.cancel-in-progress: true`).

## PR CI jobs (required checks)

| Check       | Command                                         | Notes                                                                                |
| ----------- | ----------------------------------------------- | ------------------------------------------------------------------------------------ |
| `lint`      | `npm run lint`                                  | ESLint flat config                                                                   |
| `typecheck` | `npm run typecheck`                             | `tsc --noEmit`                                                                       |
| `unit`      | `npm run test:coverage`                         | Vitest with v8 coverage                                                              |
| `db`        | `supabase test db` + `npm run test:integration` | pgTAP RLS tests, then auth integration tests against local Supabase                  |
| `build`     | `npm run build`                                 | Production build                                                                     |
| `e2e`       | `npx playwright test --project=chromium`        | Starts local Supabase, maps its env into the build/server; uploads report on failure |

Both `e2e` and `e2e-nightly` (and `update-snapshots`) start a local Supabase
stack and export `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
from `supabase status -o env` before building. The `db` job runs the same
mapping for Vitest integration tests after the pgTAP suite. Locally, start
Supabase and apply the same mapping before `npm run test:integration` or
`npm run test:e2e`.

## Lighthouse CI

`npm run lighthouse` runs `@lhci/cli` (`lhci autorun`) against the production server
at `http://localhost:3000/en` and `http://localhost:3000/ar` using
`lighthouserc.json`. The PR `lighthouse` job starts local Supabase, maps its env
(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
`SUPABASE_SERVICE_ROLE_KEY`), builds, and runs the audits. Budgets enforced as errors:

- performance score `>= 0.9`
- accessibility score `= 1`
- LCP `<= 2000ms`, CLS `<= 0.1`, TBT `<= 200ms`

The job stays on PRs initially. Revisit moving it to nightly / pre-release only if it
proves flaky or slow on CI runners; if it moves, keep it required before release.

## Environment mapping (T7)

All workflows set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` at the workflow level
so production builds have a canonical origin. The `db`, `e2e`, `e2e-nightly`,
`update-snapshots` and `lighthouse` jobs map local Supabase keys from
`supabase status -o env`, including `SUPABASE_SERVICE_ROLE_KEY` (used only by
server-side waitlist feature code and integration/E2E tests). The waitlist
confirmation email is skipped when `RESEND_API_KEY` is unset; non-production runs
log the confirmation URL for local testing instead. Arabic landing copy remains
pending human review as tracked in `docs/copy-review.md`.

## Local Gate 0 verification (T11)

`npm run verify` runs the complete Gate 0 chain (logical-property check, lint,
typecheck, unit, `supabase test db`, integration, e2e, Lighthouse). It needs a
running local Supabase stack with env mapped from `supabase status -o env`
and both Playwright browsers installed. On machines without Docker/WSL, run
`npm run verify:static` locally and use the PR CI jobs for `db`, integration,
`e2e`, and `lighthouse`. Evidence is recorded in `docs/gate-0-report.md`.

## Browser policy

- **Every PR:** `chromium` only. All functional, locale and RTL specs run under `chromium` — the `chromium` Playwright project runs every spec in `e2e/` with no skips, filters or `testIgnore`. RTL specs added from T3 onward (`e2e/i18n.spec.ts`, `e2e/demo-rtl.spec.ts`) therefore run in the PR `e2e` job automatically.
- **Nightly + release only:** the full suite across `chromium` and `webkit`, in `e2e-nightly.yml`. `webkit` is never installed or executed on PRs.
- Browser selection is done by `--project` in the workflow command, never by skipping tests in the spec files. Locally, `npm run test:e2e` runs both projects; use `npx playwright test --project=chromium` to match PR CI.

## Branch protection (manual, founder-owned)

`main` must require the five PR CI checks before merging. The agent does not change branch protection settings without approval.

1. Open **Settings → Branches** (or **Rules → Rulesets**) for the repository.
2. Add a branch protection rule / ruleset targeting `main`.
3. Enable **Require a pull request before merging**.
4. Enable **Require status checks to pass before merging** and add the required checks: `lint`, `typecheck`, `unit`, `build`, `e2e`.
5. Enable **Require branches to be up to date before merging** (optional, recommended).
6. Save.

With the rule in place, a PR with a failing required check shows the merge button disabled and cannot be merged until the check passes or the rule is relaxed by an owner. A deliberately red PR (for example a failing `unit` test) is the acceptance test for this configuration.

## Verification evidence (T2)

- Green PR CI run: <https://github.com/mohamed-omran1/waha/actions/runs/49837492463> — screenshot: `docs/evidence/t2/ci-green-pr1.png`
- Red PR CI run from the throwaway `spike/ci-red` branch (`expect(1).toBe(2)` sentinel): <https://github.com/mohamed-omran1/waha/actions/runs/49838024506> — screenshot: `docs/evidence/t2/ci-red-run.png`. Only `unit` failed; `lint`, `typecheck`, `build` and `e2e` passed.
- Reverted spike run (sentinel removed): <https://github.com/mohamed-omran1/waha/actions/runs/49838339061> — all jobs green. The spike branch and PR were then closed and deleted.
- Nightly command verified locally on this branch: `npx playwright test --project=chromium --project=webkit` — 2 passed (smoke spec in both browsers).
- Branch protection: not enabled at the time of writing — steps above are pending owner action.

## Visual snapshot baselines

Playwright screenshot comparisons are rendered differently on Windows/macOS than on
the Linux CI runner, so committed baselines are always generated on Linux:

1. Run the **Update visual snapshots** workflow (`workflow_dispatch`) on the branch.
2. Download the `playwright-snapshots` artifact (it contains
   `e2e/design.spec.ts-snapshots/*-chromium-linux.png`).
3. Commit the PNGs and push; the PR `e2e` job then compares against the Linux
   baseline. Locally, run the design spec with `--update-snapshots` only to inspect
   changes — never commit a `*-win32.png` or `*-darwin.png` baseline.

`e2e/design.spec.ts` uses `maxDiffPixelRatio: 0.01` for `/ar/design` at 390×844.

## Troubleshooting

- **`npm ci` fails:** run `npm install` locally and commit the updated `package-lock.json`. No dependency ranges — every version is exact-pinned.
- **e2e fails waiting for webServer:** the `webServer` command builds and starts the production server on `http://localhost:3000`; check the `playwright-report` artifact uploaded by the job.
- **Nightly-only failure:** reproduce locally with `npx playwright install --with-deps chromium webkit` then `npm run test:e2e`.
