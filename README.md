# Waha

The focus app that rewards you for showing up — never punishes you for slipping.

This repository is built in the order defined by `PRD.md` §9. Phase 0 covers the scaffold, toolchain, i18n/RTL, design tokens, Supabase/RLS baseline, sandbox payment-webhook skeleton, and the bilingual landing page. Read `AGENTS.md` before contributing.

## Requirements

- Node.js `26` (pinned in `.nvmrc`; `engines.node` requires `>=20.9.0`)
- npm (bundled with Node)

## Getting started

```bash
npm ci
cp .env.example .env.local   # fill in values locally; never commit .env.local
npm run dev
```

The dev server is served at http://localhost:3000 by default.

## Scripts

| Script                     | What it does                                    |
| -------------------------- | ----------------------------------------------- |
| `npm run dev`              | Start the Next.js dev server                    |
| `npm run build`            | Production build                                |
| `npm run start`            | Serve the production build                      |
| `npm run lint`             | ESLint (flat config)                            |
| `npm run typecheck`        | `tsc --noEmit`                                  |
| `npm run test`              | Vitest unit tests                               |
| `npm run test:db`           | pgTAP RLS tests (`supabase test db`)            |
| `npm run test:integration`  | Vitest integration tests against local Supabase |
| `npm run test:e2e`          | Playwright end-to-end tests                     |
| `npm run capture:gate-evidence` | Capture Gate 0 landing screenshots          |
| `npm run lighthouse`        | Lighthouse CI audits against production build   |
| `npm run verify:static`     | `lint:logical` → `lint` → `typecheck` → `test` → `build` |
| `npm run verify`            | Full Gate 0 chain: static checks + `test:db` → `test:integration` → `test:e2e` → `lighthouse` |

## Project layout

- `src/app` — App Router routes
- `tests/` — unit (`tests/unit`) and end-to-end tests
- `messages/` — `en` / `ar` message files (added in T3)
- `docs/` — runbooks and decision notes
- `PRD.md`, `AGENTS.md` — product spec and binding project rules

`npm run verify` runs the full Gate 0 chain and needs a running local Supabase
stack (`supabase start`), its env mapped from `supabase status -o env`
(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`), and Playwright browsers installed
(`npx playwright install chromium webkit`). On machines without Docker, run
`npm run verify:static` locally and rely on CI for `db`, integration, `e2e` and
`lighthouse`. See `docs/gate-0-report.md` for the Gate 0 evidence pack.

## Environment variables

Every variable name is listed in `.env.example` with an empty value. Copy it to `.env.local` and fill in the values you need. `.env*` files are git-ignored except `.env.example`; never commit real secrets.
