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
| `npm run test`             | Vitest unit tests                               |
| `npm run test:integration` | Vitest integration tests against local Supabase |
| `npm run test:e2e`         | Playwright end-to-end tests                     |
| `npm run lighthouse`       | Lighthouse CI audits against production build   |
| `npm run verify`           | `lint` → `typecheck` → `test` → `build`         |

## Project layout

- `src/app` — App Router routes
- `tests/` — unit (`tests/unit`) and end-to-end tests
- `messages/` — `en` / `ar` message files (added in T3)
- `docs/` — runbooks and decision notes
- `PRD.md`, `AGENTS.md` — product spec and binding project rules

## Environment variables

Every variable name is listed in `.env.example` with an empty value. Copy it to `.env.local` and fill in the values you need. `.env*` files are git-ignored except `.env.example`; never commit real secrets.
