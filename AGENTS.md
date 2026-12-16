# Waha — AGENTS.md
> v2.1 · December 2026 · Binding rules for the AI coding agent.
> Read this file first, every session. Build specs live in `PRD.md`. Do **not** read `GTM.md` unless asked (it is business strategy, not build instructions).

---

## 1. Product in one line

**"The focus app that rewards you for showing up — never punishes you for slipping."**

Waha is a premium, web-first focus sanctuary. Sessions grow a persistent oasis. English (LTR) and Arabic (RTL) are both first-class at launch. Markets: US + Middle East.

---

## 2. The Contract (non-negotiable)

Any feature, copy, or code that violates the Contract is rejected, even if it is in the PRD. If the PRD and the Contract conflict, stop and ask the founder.

| # | Principle | Rule |
|---|-----------|------|
| 1 | **One tap** | Start a session in one tap from home. Last goal/species/theme is sticky. Every customization has an excellent default. |
| 2 | **Your data is yours** | Cloud backup **and basic cross-device sync are free**. Export CSV/JSON anytime. Generic CSV import. Zero data loss on uninstall or re-login. |
| 3 | **Free mercy** | Pause tokens free for everyone. Nothing ever dies. Early harvest = seeds + partial points. No guilt, no red, no "failed". |
| 4 | **Social commitment** | Persistent teams & rooms. No mandatory camera. No mandatory booking. Drop in anytime. |
| 5 | **Verifiable claims only** | Never publish a claim (trees, survival rate, user counts, testimonials) that the system cannot back with real data. If unverified, do not ship the claim. |
| 6 | **Declared pricing** | Public, stable prices, including regional prices. Core never paywalled. No fake discounts, no fake scarcity. |
| 7 | **Privacy by default** | Private by default. Zero ads. Zero data selling. No admin surveillance of individuals. Religious-practice settings (e.g. prayer-aware mode) are computed and stored **on the device only**, never on the server unless the user explicitly opts in. |
| 8 | **Web-first** | Full web app + installable PWA. No native mobile until revenue proves demand. |
| 9 | **Native in both languages** | Arabic (RTL) is not a translation pass. Same design quality, same QA, same release day as English. |

**Contract test for any new mechanic:** Does it honor progress or expose absence? Is it private or surveillance? Does it motivate the 95% or only the top 5%? Does it work equally in English and Arabic? Fail any → modify or cut.

---

## 3. Hard rules

1. **No other app, platform, or product is ever named** in UI copy, marketing copy, code identifiers, comments, commit messages, or docs. Describe patterns generically ("session log", "team feed", "invite code"). Tool/infra names (Supabase, Paddle, Vercel) are allowed in code and config only, never in user-facing copy.
2. **Build in the order of PRD §9 (Phases).** Do not start a phase until the previous phase's **Build Gate** passes. Build Gates are about quality and acceptance criteria only. You do not own market metrics (users, revenue, retention). Those belong to the founder.
3. **Every feature has Acceptance Criteria (AC) in the PRD.** It is not done until all AC pass and tests exist.
4. **Ship craft or don't ship.** The session screen and the session-complete moment must be premium before anything else is polished. See PRD §7.
5. **Never invent public numbers.** No "12,000 growers", no fake testimonials, no placeholder logos, no fabricated survival rates. Use real counts or omit.
6. **Ask before** (a) enabling live payments, (b) writing legal/policy text, (c) publishing any real-tree claim, (d) adding any third-party SDK that touches user data, (e) storing any new category of personal data.
7. When something is ambiguous, pick the option that best satisfies the Contract, state the assumption in one line in the PR description, and continue.

---

## 4. Technical constraints (summary — details in PRD §8)

- **Next.js latest stable 16.x (App Router) + TypeScript + Tailwind + shadcn/ui.** As of December 2026 the latest is 16.5.x. A security release is scheduled for December 15, 2026 on the 16.5.x line: install the patched version, never an older 16.x. Re-check `next@latest` before each phase.
- **Supabase** (Postgres, Auth with anonymous sign-ins, Realtime, Storage, RLS on every table). **Paddle** as merchant of record. Vercel hosting.
- **Timers use timestamps** (`startedAt` + monotonic check), never `setInterval` counting. A session must survive tab throttling, sleep, and reload.
- **World rendering budget:** adaptive frame rate (60fps active, ≤15fps during a running session unless the user is looking at the world), pause rendering when the tab is hidden, respect `prefers-reduced-motion`, lazy-load art/audio. LCP < 2s on a mid-range Android phone.
- **Offline-first:** client-generated UUIDs, append-only session records, last-write-wins merge, idempotent sync. Anonymous account → full account merge on signup with zero data loss.
- **Points are an append-only ledger**, never a mutable balance, so delete/undo/recompute is always correct.
- **Aggregates for any group (team, room, season) are shown only when the group has ≥ 5 contributing members.** Below that, show nothing individual-identifying.
- **Accessibility:** WCAG 2.2 AA, keyboard navigation, screen-reader labels, reduced motion. Test in RTL too.

---

## 5. Internationalization rules (English LTR + Arabic RTL)

- All UI strings live in `next-intl` message files. **No hardcoded strings.** Launch locales: `en`, `ar`.
- Use **CSS logical properties** (`margin-inline-start`, `padding-inline`, `inset-inline`) everywhere. No `left`/`right` in layout code.
- Mirror UI chrome in RTL (nav, progress bars, back arrows, sliders). **Do not mirror** the world scene, icons with inherent direction (play, clocks), charts' time axis, or media.
- Fonts: the Latin display serif (e.g. Fraunces) has no Arabic glyphs. Pair it with a deliberately chosen Arabic display/text pair (decision in PRD §5). Never let Arabic fall back to a system font.
- Numerals: user setting `numeralStyle` (Western `0-9` or Arabic-Indic `٠-٩`). Default Western for `en`, user's choice for `ar`.
- Calendar: Gregorian primary. Optional Hijri date shown as a secondary label.
- Week: `weekStart` supports Sun / Mon / Fri / Sat; `weekendDays` is a user setting (default by locale/timezone, always editable). Rest-day logic uses `weekendDays`.
- Arabic copy is written in clear Modern Standard Arabic with a warm tone, not machine-translated from English. Every Arabic string gets human review before release.
- Plurals, date/time, and number formatting go through `Intl` with the active locale.
- Every new screen is checked in both locales before merge (screenshots in PR).

---

## 6. Anti-features (as binding as the specs)

- ❌ System-level hard blocker.
- ❌ Mandatory camera or booking.
- ❌ Global ranking by hours, rating, or harvest. No "winner" in any celebration; celebrate everyone who reaches a threshold.
- ❌ Admin surveillance of individuals; group aggregates below the k≥5 threshold.
- ❌ Absence/shame notifications ("X hasn't focused today").
- ❌ Death or punishment for absence or overdue goals. No red states.
- ❌ Purchasable randomness (no paid mystery seeds, no loot boxes). Random rewards use a pity timer and published odds.
- ❌ Fake scarcity, fake counters, fake testimonials, fake "value" prices.
- ❌ Tree/impact promises without a verified partner and data.
- ❌ Storing or inferring a user's religion, ethnicity, or health status. Prayer-aware mode and Ramadan mode are user-selected, device-local features.
- ❌ Ads or data selling.
- ❌ Splitting the product into separate apps; redesigns that break user habits.
- ❌ Native mobile before revenue proves demand.
- ❌ Free AI image generation for themes (parameters only).
- ❌ Competitive leagues before Phase 3; after: opt-in, small matched groups, no demotion shame.
- ❌ Naming any other app anywhere.

---

## 7. Definition of Done (every PR)

- [ ] All AC for the feature pass; tests added (Vitest unit + Playwright for critical flows).
- [ ] Works offline and syncs on reconnect where relevant.
- [ ] Checked in `en` (LTR) and `ar` (RTL); screenshots attached.
- [ ] axe passes AA; keyboard path works; reduced-motion respected.
- [ ] Lighthouse budgets met (PRD §7.5).
- [ ] No competitor/app names; no hardcoded strings; no invented numbers.
- [ ] RLS policies written and tested for any new table.
- [ ] Analytics events added per PRD §8.6 (no PII in event properties).
- [ ] Contract test run and noted in the PR description.


## Skills policy
- Skills are process helpers. The Contract, anti-features, security rules and Phase gates in this file always win over any skill.
- Never commit, push, merge, deploy, or enable live payments without asking.
- Security-critical work (RLS, auth, payments, webhooks) always uses test-first, and the diff is shown for human review.
- Do not use subagent-driven-development or dispatching-parallel-agents unless asked.

---

*Founder-owned decisions (do not decide for the founder): brand/trademark, pricing numbers, payment go-live date, legal text, real-tree partner, content/art budget, support owner. See `GTM.md` §9.*
