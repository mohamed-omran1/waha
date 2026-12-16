# Waha — PRD (Build Spec)
> v2.1 · December 2026 · US + Middle East · English LTR + Arabic RTL at launch
> Binding rules are in `AGENTS.md` (Contract, anti-features, Definition of Done). This file says **what to build**.
> Business strategy, pricing and legal live in `GTM.md`.

---

## 1. Product

**One line:** "The focus app that rewards you for showing up — never punishes you for slipping."
**Tagline:** *Do your deepest work. Watch your world grow.* / Arabic tagline to be written by a human copywriter (see §5.6).

Waha is a living world that grows with your deep work. Plant sessions into real goals, grow a persistent oasis, collect species, join a team without cameras or bookings, and get celebrated weekly, without shame, surveillance, or ads.

**Name note:** "Waha" (واحة, "oasis") is native in Arabic and needs a pronunciation cue for English speakers. Trademark and domain checks are a founder decision (GTM §9).

---

## 2. Audience & markets

| Track | Who | Role in the business |
|-------|-----|----------------------|
| **US** | Remote knowledge workers, graduate students, ADHD-adjacent focus seekers | Highest willingness to pay; English-language content engine |
| **GCC** (KSA, UAE, Qatar, Kuwait, others) | University students, professionals, remote workers; high purchasing power | Monetization track alongside the US |
| **Egypt + wider Arab world** | Students (exam seasons), freelancers, remote workers; price-sensitive | Community, volume, feedback; regional pricing |

**Psychographic:** people who tried timers and quit because they felt punished; people who hate camera-on coworking; people who pay for craft and calm.

**Design consequence:** one product, one codebase, two languages, regional pricing. No separate "Arabic edition".

---

## 3. Living World & Delight System

All delight is **additive and positive-sum**: no ranking, no shame, no death.

### 3.1 Persistent World
- Living scene: day/night cycle, weather, water level rising with focused minutes, ambient creatures (fireflies, birds, koi) appearing as you grow.
- The world remembers: every completed session leaves a permanent plant. Returning after a break shows gentle regrowth, never decay.

### 3.2 Discovery & Variable Rewards
- **Mystery seeds:** occasional random species after a session (common → rare → legendary).
  - **Rules:** published odds, a **pity timer** (guaranteed uncommon-or-better within N sessions), never purchasable, never gated behind payment.
- **Ambient events:** aurora, meteor shower, rain bloom during focus.
- **Species catalog:** collectible encyclopedia with rarity tiers; silhouettes for unearned ones.
- **Hidden easter eggs:** small discoverable moments (a lantern lights at 100 sessions, a bridge appears at 10 goals).

### 3.3 Biomes & Regions
- Unlock new regions via milestones/seasons. Each biome = theme + species + soundscape + decorations.
- **Launch biome (Phase 1): Date-Palm Oasis (the "Waha").** Phase 2 adds 2 more.
- Candidate biome list (art budget permitting; founder picks, see GTM §9): Date-Palm Oasis, Nile Delta Green, Coastal Mangrove Grove, Najd Desert Dunes, Mountain Terrace, Night Market, Cloud Garden.
- Regional biomes should feel authentic, not decorative stereotype: commission or review with people from the region.

### 3.4 Gentle Quests (Phase 2)
- Optional daily/weekly soft quests ("Plant 3 sessions before noon", "Try a new species", "Focus with a teammate"). Bonus water points. Skipping costs nothing and is never surfaced.

### 3.5 Seasons & Cooperative Goals (Phase 2)
- 6–8 week narrative seasons with a **global cooperative goal**. Everyone contributes; everyone who contributes unlocks the seasonal biome. No leaderboard.
- **The goal target must be dynamic:** `target = active_contributors_last_7d × per_user_baseline × season_weeks × factor`, so it is never an empty-looking bar with few users. Show progress only when ≥ 100 contributors, otherwise show the user's own contribution.
- Seasons are **free for everyone** (cooperative inclusion). Seasonal cosmetic extras can be Plus.
- **Season 1 candidate: Ramadan 2027** (expected to begin around Monday, February 8, 2027, subject to moon sighting). Only ship it if the Phase 1 gate has passed by late January 2027; otherwise use Ramadan 2027 as a waitlist/content moment and build the season for 2028 (founder decision).

### 3.5.1 Streak Shield (Mercy as a Power-Up)
- Earn a Shield through consistency; it auto-protects one missed day. Framed as protection, never punishment.
- Scheduled rest days (including the user's configured weekend) never break a streak.

### 3.6 Photo Mode & Shareable Artifacts (Phase 2)
- Compose your scene → generate a premium collectible card (OG image) with your world and stats. Cards render correctly in both languages (RTL text, Arabic fonts embedded in the OG renderer).

### 3.7 Cosmetic Crafting (Phase 2–3)
- Spend water points on decorations. Core is never paywalled.

### 3.8 Sound & Motion
- Original ambient score deepening with focus; completion chime; seed-planting animation; growth timelapse on completion. **Master mute always visible.**
- Sound design must be culturally neutral by default (no instrument or vocal that implies a specific religion or region). Regional soundscapes are per-biome and optional.

**Acceptance Criteria:**
- [ ] World persists and evolves across sessions; returning after a break never shows decay.
- [ ] Mystery seeds follow published odds with a working pity timer; nothing random is purchasable.
- [ ] Streak Shield protects a missed day without breaking streak or badges; weekend rest days never break streak.
- [ ] No mechanic ranks users globally or exposes absence.
- [ ] Phase 2: seasonal cooperative goal scales with active contributors.

---

## 4. Functional Specs

### 4.1 Session Core (Phase 1)
- One-tap start; duration 5–180 min (default 25).
- Free pause tokens (default 2/session, configurable 0–3). Pause freezes growth; nothing dies.
- **Early harvest:** ends the session, plant stays at current growth, earn seeds + ~50% points. No punitive copy.
- **Interrupted session** (tab closed, device died): on next open, offer "Welcome back — keep this session (X min)?" Default is keep as a partial harvest. Never discard silently.
- Optional one-line "What did you work on?" message, non-blocking.
- Offline-first; sync on reconnect. Daily counted-minutes cap (8h) for points/badges (prevents burnout and gaming).
- Completion notification: Web Push where supported; in-app chime + title/favicon change as a fallback (see §8.4 for iOS limits).
- **AC:** one-tap start; timer survives reload/sleep/background (timestamp-based); pause never kills; early harvest logged as partial with no punitive copy; interrupted-session recovery works; offline sync idempotent.

### 4.2 Goals (Phase 1 core · Phase 2 advanced pace)
- Each session optionally links to a goal. Each goal has its own oasis, species, theme.
- Types: **dated** (project/exam) and **ongoing** (habit). End date optional, labeled "Target date", never "deadline".
- Past target → `extended` or `partially_completed`, celebrating progress. Never `failed`. No red.
- **Pace:** "18 days and 20 hours left → ~2h/day" (Phase 2).
- **AC:** two goal types; overdue never fails; per-goal oasis with trees and seeds separated; last goal sticky.

### 4.3 Dashboard & Rating
- **Phase 1:** Today / Week / Month cards (hours, sessions, trees, seeds, top goal, simple trend); per-goal breakdown; week start and weekend days configurable; export; delete session with Undo and automatic recompute.
- **Phase 2:** private personal rating, trends, weekly report, burnout nudge.
  - Rating inputs: personal target attainment (default = trailing 14-day median), consistency (active/expected days, expected days exclude the user's weekend), goal pace, optional quality.
  - Labels: **Light day / Good / Strong / Excellent / Rest earned.** Never "bad/fail/red". Over-target = "Excellent — take it easy".
  - Rating is never visible to others; team views aggregate only.
- **AC:** cards update instantly; per-goal split correct; export + undo recompute correct; rest day never penalized; rating private.

### 4.4 Theme Engine & Species (Phase 1)
- Theme = **config**: palette + layers + growth object + ambient sound + lighting. Build the engine once; add themes as data.
- **Phase 1 launch: 2 strong themes + 4–5 species** (scope reduced from v2.0; expand in Phase 2).
- Species earned via badges or Plus; the free tier has real choice. Customization never delays one-tap start.
- **AC:** a new theme = a config file, no new code; live swap mid-session; one-tap preserved; themes render correctly in RTL.

### 4.5 Badges & Progression
- 5 tiers: **Seed → Bronze → Silver → Gold → Legend.**
- **Phase 1: 12 badges** across Planting, Consistency, Goals, Mercy, Exclusive. Expand to 20 (Phase 2), 40–60 later.
- Axes (full set): Planting, Consistency, Goals, Team, Referral, Mercy, Exclusive.
- **Every locked badge shows a live progress counter + "How to earn"** (goal-gradient).
- **No "most planted" or ranking badges.** Earned, never compared.
- Consistency badges **protect scheduled rest days** (per the user's `weekendDays`).
- Mandatory mercy badges: **Comeback**, **Balanced Week**, **Rest Earned**.
- Exclusive: **Founding Member**; a first-week badge named **"First Light"** (not "Early Bird", to avoid conflicting with the no-early-bird-games pricing principle).
- Referral badges: 1 / 5 / 25 / 100 (Phase 2).
- Each badge unlocks a species or theme. Shareable badge card (Phase 2).
- Points = **Water Points** (append-only ledger). Level = **Oasis Level** (Seed → Sprout → Oasis → Forest → Legend); leveling expands the world visually.
- **AC:** live progress on every locked badge; rest never breaks consistency; badge unlock grants species/theme; zero comparative badges.

### 4.6 Weekly Harvest (Phase 2) — redesigned
- A weekly celebration ritual, **not a competition and not a selection of winners.**
- Categories are **self-relative or threshold-based**, and **everyone who meets a threshold gets it**: "You grew more than last week", "You showed up on 4 days", "First goal completed", "Comeback", "Team goal reached".
- No "Most X" categories. No single named winner anywhere.
- Optional anonymous opt-in spotlight of *anonymous achievements* ("12 people completed their first goal this week"), never of named top performers.
- Shareable achievement card: "I grew 20 trees this week". Team celebration: "Your team grew 500 trees this week."
- **AC:** auto weekly generation; no category with a single winner; opt-out is invisible; shareable card (en/ar).

### 4.7 Teams (Phase 2 light · Phase 3 seats/admin)
- Team + shared goal + progress feed. A finished session appears in the feed like a "log entry"; the goal is a milestone; the team is a group. (Do not name any code-hosting or other platform in UI or code.)
- Free up to 5 members (growth engine). Paid: more members + admin + aggregate reports + team seasons.
- Lightweight v1: team + one goal + progress bar + session feed + invite code. No complex roles.
- **Privacy:** per-member sharing control. Default share = focused minutes + goal contribution only. Tasks/notes private unless shared.
- **No admin view of individual sessions.** Aggregate only, **and only when the team has ≥ 5 contributing members** (otherwise aggregates would identify individuals).
- **No shaming:** the feed celebrates presence, never exposes absence. No "X is slacking" notifications. Rest days never break the team goal.
- Cooperative goal (sum); never a ranking.
- Notifications: daily/weekly digest + watch/mute per team. Never push per session.
- **AC:** create + invite up to 5 free; sessions appear in the feed; member controls sharing; admin aggregate only with k≥5 enforced in SQL/RLS; no absence notifications; digest + watch/mute work.

### 4.8 Rooms (Phase 2)
- Persistent focus rooms; drop in/out anytime. **No camera in any code path.**
- **Presence = avatar/plant only in v1.** Audio is out of scope until a safety review (it requires WebRTC and moderation tooling).
- No mandatory booking; no "one quits, everyone loses".
- Public rooms free; private rooms for teams.
- **Trust & safety (required before public rooms ship):** report and block, content-free presence (no free-text chat in v1), rate limits, an admin moderation queue, minimum age 16, and a published community guideline.
- **AC:** enter/exit anytime without penalty; no camera path; room persists beyond a session; report/block works; no free-text chat.

### 4.9 Data — Import / Export / Backup (Phase 1)
- Generic CSV import (maps sessions/goals/tags/dates); no other product named in the UI.
- Export CSV/JSON anytime, free. Cloud backup and basic sync are free. Zero loss on uninstall/re-login.
- Delete session + Undo + full recompute.
- **AC:** import maps correctly; export free; re-login preserves data; delete + undo recomputes dashboard/badges/points.

### 4.10 Real Trees (Phase 3) — reframed to be verifiable
- Funded through a **verified reforestation partner or API provider** that supplies site-level data (GPS/geolocation, planting date, monitoring, survival reporting). Candidates to evaluate: nonprofit programs and tree-planting API providers (founder decision, GTM §9).
- **Do not promise a photo or page for each individual tree** unless the partner actually provides it. The public page is per **planting site / batch**: location, partner, date, monitoring method, published survival rate, and how many Waha-funded trees it contains. Each user sees "your tree is part of site X".
- **Trigger (default):** a real tree is funded per **milestone of completed focus** (e.g. every 25 counted hours, capped at one per month per paying user), which keeps cost tied to activity. Alternative "one per paying month" is a founder decision because cost per tree ranges roughly from $0.43 to $1+ (see GTM §4).
- Every claim on the page links to the partner's data. If the data is missing, the page says so.
- **AC:** public site/batch page; survival rate shown as reported by the partner with date; no unverifiable claim; monthly cap enforced.

### 4.11 AI — Theme Parameters (Phase 3)
- AI generates **parameters, not pixels.** User describes ("a rainy coastal café at dawn") → AI returns palette + layer selections from our library + species + sound + theme name. Works for Arabic and English prompts.
- No free image generation. Plus only, rate-limited (Upstash). Before that: handcrafted "Theme of the Week" + community vote.
- **AC:** returns a valid engine config, not an image; applies instantly; rate limits enforced; Arabic prompt works.

---

## 5. Arabic & Middle East localization

### 5.1 Language & layout
- Launch locales: `en` (LTR), `ar` (RTL). Arabic is written in clear Modern Standard Arabic with warm tone; marketing may use regional dialect per channel (see `GTM.md`).
- Logical CSS properties; mirror chrome, not the world scene (see `AGENTS.md` §5).

### 5.2 Typography
- Latin: distinctive display serif + refined grotesk.
- Arabic: choose a display/text pair with matching weight and rhythm (candidates to test in context: IBM Plex Sans Arabic, Noto Naskh Arabic / Noto Kufi Arabic, Readex Pro, Amiri for editorial moments, Cairo). Test at small sizes on low-end Android. Self-host, subset, preload.
- **AC:** no tofu or fallback fonts in any screen or OG card; line-height tuned for Arabic; Arabic numerals option works in charts.

### 5.3 Calendar, week, weekend
- Gregorian primary; optional Hijri secondary date.
- `weekStart`: Sun / Mon / Fri / Sat. `weekendDays` user-configurable. Defaults by timezone/locale, always editable (many Middle East countries do not share the same weekend). Rest-day mercy logic uses `weekendDays`.

### 5.4 Prayer-aware mode (optional, device-local)
- A user-chosen setting: "Plan around prayer times". Computes times **on the device** from a chosen city (a calculation library such as an Adhan implementation), with calculation-method choice.
- Behavior: suggests session lengths that fit between prayer times, can schedule a gentle pause/"no-start" window, and never marks a pause as a missed or failed session (Contract #3).
- **Privacy:** this setting reveals a religious practice. Store it in local storage only; do not sync it to the server, do not include it in analytics, do not infer it from locale. If the user explicitly opts into syncing, require a separate consent screen.
- Not on by default for anyone.

### 5.5 Ramadan mode (optional, device-local)
- User-chosen. Shifts default session suggestions and reminder times (e.g. evenings/nights), softens daily targets, and offers a Ramadan season/biome when available (§3.5). Same privacy rules as §5.4.

### 5.6 Copy & voice (Arabic)
- Same voice: confident, warm, editorial; no hustle-bro, no shame.
- A native Arabic copywriter writes headlines, onboarding, notifications, and marketing. Machine translation is allowed only as a first draft; human review is required before release.
- Arabic microcopy examples to be authored by the copywriter ("Life happens. Your progress is safe." must feel natural, not literal).

### 5.7 Regional pricing & payments (display)
- Prices shown in the visitor's local currency where the payment provider supports it; regional price tiers are defined in `GTM.md` §4. The UI never hides the USD equivalent.
- Checkout methods are whatever the merchant of record supports in the region (cards including the Saudi domestic scheme, Apple Pay on Safari, Google Pay, PayPal). Do not build custom payment flows.

### 5.8 Testing
- Playwright runs every critical flow in `en` and `ar`. Visual regression for RTL. Test on a mid-range Android phone (Android dominates in Egypt) and on iOS Safari (a large share in GCC and the US).

---

## 6. Onboarding (Phase 1) — shortened

**Goals:** time-to-first-delight < 60s via the demo; first real completed session as activation.

Definitions:
- **Aha-1:** the user plants a seed in the 20-second demo (before any signup).
- **Activation:** completes a first real session (≥ 5 min) and has a named goal.

| Step | Action | Principle |
|------|--------|-----------|
| 1 | No signup wall. Plant a seed immediately (accelerated 20s demo). Create an **anonymous account** in the background. | Instant gratification, open loop |
| 2 | One question: "What are you here to do?" (Deep work / Study / Build a habit / Quit scrolling). Pre-select the goal name from the answer. | Personalization, specificity |
| 3 | One screen: minutes (default 25) + "Start". Starter water points and a "First Light" badge already granted. | Foot-in-the-door, endowed progress |
| 4 | First real session → celebration + badge + (Phase 2) shareable card. Mystery seed on completion. | Peak-end |
| 5 | **After** the first session: "Save your progress" (email/Apple/Google; merges the anonymous account without data loss). | Endowed progress |
| 6 | After activation (progressive disclosure): preferred time to plant, reminders, theme choice, weekend days, language/numerals, prayer-aware mode (optional), team/room invites. | Cognitive load |
| 7 | Gift a Streak Shield: "Life happens. Your progress is safe." | Mercy |
| 8 | Founder-signed welcome email, one CTA (plant tomorrow). | Commitment |

Rules:
- Never show a user count unless it is real and current.
- Language is detected from the browser and always switchable on the first screen.
- **AC:** no signup before the first win; anonymous → account merge preserves data; at most 2 questions before the first session; shield gifted; welcome email triggered.

---

## 7. Ultra-Premium Packaging

The product must feel expensive, crafted, and worth paying for. **Prioritize craft where it is felt most:** (1) the session screen, (2) the session-complete moment, (3) the world. Everything else must be clean and good, not necessarily bespoke.

### 7.1 Design language
- Typography: see §5.2. Generous hierarchy.
- Palette: deep night greens/teals + warm gold + sand neutrals. Grain/texture, glass depth, layered light. Never flat generic SaaS.
- Materials: badges as enamel/metal pins; shareable cards as foil-stamped collectibles; receipts as elegant invoices.
- Editorial spacing, not cramped dashboards. Dark and light modes.

### 7.2 Motion & sound
- Spring physics, staggered reveals, reduced-motion respected. Loading = growth timelapse, not spinners. Empty states = crafted invitations. Master mute always visible.

### 7.3 Copy & voice
- Confident, warm, editorial. Microcopy that respects the user.

### 7.4 Premium moments
- Upgrade = unboxing (value recap, guarantee, founding badge). Founder-signed welcome email. Designed changelog and roadmap. On-brand 404/offline/error pages. Receipts are tax-compliant (merchant of record).

### 7.5 Craft as proof
- LCP < 2s, CLS < 0.1, instant interactions, offline-first. Battery-aware rendering (see `AGENTS.md` §4).
- WCAG 2.2 AA in both locales.
- Custom favicon, OG images, PWA splash, app icons, status page.

**AC:** design tokens documented; motion/sound system implemented; premium moments exist; Lighthouse budgets met; axe passes AA in `en` and `ar`.

---

## 8. Technical architecture

### 8.1 Stack
- **Core:** Next.js (latest stable 16.x, patched) App Router + TypeScript + Tailwind + shadcn/ui + Radix; Supabase (Postgres, Auth with anonymous sign-ins, Realtime, Storage, Edge Functions, RLS); **Paddle** as merchant of record (Lemon Squeezy is the fallback; decision in `GTM.md` §9); Vercel + `@vercel/og`.
- **World:** Framer Motion + canvas 2D / PixiJS with the adaptive render budget in `AGENTS.md` §4.
- **App:** Zustand + TanStack Query; React Hook Form + Zod; `next-intl`; date-fns with time zones; Recharts/visx; Howler/Web Audio; Web Push + service worker.
- **Services:** Resend + React Email; PostHog (privacy-first) + Sentry; Upstash Redis (rate limits, AI caps); AI provider via Edge Function (theme parameters only).
- **Quality:** Playwright + Vitest + Testing Library; axe; DB-driven feature flags.

### 8.2 Offline-first & sync
- Client-generated UUIDs for sessions, trees, ledger entries. Sessions are append-only; edits create new records.
- Merge: last-write-wins by `updatedAt` for mutable settings; append-only union for sessions/ledger.
- Anonymous → account merge reassigns records server-side in one transaction.
- Day bucketing uses the user's `timezone` and `weekendDays`; handle timezone changes without breaking streaks.

### 8.3 Timers
- Persist `startedAt`, `plannedMinutes`, `pausedIntervals[]`. Derive remaining time from `Date.now()`. A watchdog recomputes on `visibilitychange`.

### 8.4 PWA reality check (iOS vs Android)
- Android (dominant in Egypt): installable PWA with Web Push works well.
- iOS (a large share in GCC and the US): Web Push requires the PWA to be added to the home screen; background timers and audio are limited. **Spike in Phase 1, week 1:** test completion alerts, background audio, and timer accuracy on iOS Safari and installed PWA. Document findings in the repo. If the spike fails, raise it to the founder before building further (it may change the "no native" decision).

### 8.5 Data model (revised)
```
User: id, email?, isAnonymous, name, avatar, locale(en|ar), timezone,
      weekStart(sun|mon|fri|sat), weekendDays[], calendarDisplay(gregorian|hijri_secondary),
      numeralStyle(western|arabic_indic), regionTier(a|b),
      plan(free|plus|team|lifetime), isFoundingMember, privacyDefaults, createdAt
      // NO religion field. Prayer/Ramadan settings live on the device only.
Goal: id, userId, title, type(dated|ongoing), targetDate?, targetHours?,
      speciesId, themeId, status(active|extended|partially_completed|completed|archived), createdAt
Session: id(clientUuid), userId, goalId?, startedAt, endedAt, plannedMinutes, focusedMinutes,
         status(completed|early_harvest|interrupted_kept), pausesUsed, pausedIntervals[],
         message?, quality(1-5)?, taskDone?, countedMinutes(capped), deviceCreatedAt, syncedAt
Tree: id, sessionId, goalId?, speciesId, growthStage(full|seed), plantedAt
World: userId, biomeId, waterLevel, decorations[], shieldCount, oasisLevel
PointsLedger: id, userId, delta, reason, refId?, createdAt   // append-only; balance = SUM(delta)
Team: id, name, ownerId, inviteCode, memberLimit, plan
TeamMember: teamId, userId, role(owner|member), shareLevel(minutes_only|goal_contribution|custom), joinedAt
TeamGoal: id, teamId, title, targetValue, targetDate?, progressMode(sum)
Room: id, name, kind(public|team), teamId?, createdAt
Report: id, reporterId, targetType, targetId, reason, status, createdAt     // moderation
Badge: code, tier(seed|bronze|silver|gold|legend), axis, criteria(json), rewardSpeciesId?, rewardThemeId?
UserBadge: userId, badgeCode, earnedAt?, progressCurrent, progressTarget
Quest / UserQuest: (Phase 2)
Referral: id, referrerId, referredId, status, createdAt                      // Phase 2
Entitlement: id, userId?, teamId?, source(paddle|founding|team), status, currentPeriodEnd, regionTier
PlantingSite: id, partner, location(geo), plantedAtRange, monitoringMethod, survivalRate?, survivalReportedAt?, sourceUrl
RealTreeAllocation: id, userId, plantingSiteId, count, fundedAt, trigger
ThemeConfig: id, name, palette, layers[], speciesId, ambientSound, lighting
Season: id, name, startsAt, endsAt, globalGoalFormula, rewardBiomeId
NotificationPrefs: userId, digestFrequency, watchTeams[], muteTeams[], pushOptIn
```
Every table has RLS. Aggregates over `TeamMember`/`Room` are exposed only through views that enforce k ≥ 5.

### 8.6 Analytics (PostHog, no PII in properties)
- Events: `landing_view`, `demo_started`, `demo_seed_planted`, `anon_created`, `session_started`, `session_completed`, `session_early_harvest`, `signup_completed`, `goal_named`, `d1/d7/d30_return`, `upgrade_viewed`, `upgrade_completed`, `locale_changed`, `team_created`, `room_joined`.
- Properties: `locale`, `region_tier`, `platform` (android/ios/desktop), `acquisition_channel`. Never record prayer/Ramadan settings.

### 8.7 Security & privacy
- Supabase RLS; rate limiting; encrypted backups; no PII in logs; delete/export endpoints; processor list maintained (needed for MENA data-protection laws, see `GTM.md` §7).
- Cross-border consent text is shown at signup in the user's language (legal text is founder/lawyer-owned).

---

## 9. Phases & Build Gates

Build Gates measure **quality and acceptance**, not market results. (Market gates are in `GTM.md` §8 and are owned by the founder.)

### Phase 0 — Foundations (weeks 1–2)
- Repo, CI, design tokens, `en`/`ar` i18n scaffolding, RTL layout primitives, font decision, Supabase + RLS baseline, anonymous auth, Paddle sandbox, **iOS PWA spike (§8.4)**, bilingual landing page with live demo + waitlist (no charging).
- **Build Gate 0:** landing page passes Lighthouse budgets in both locales; demo works without signup; iOS spike report written; RLS tests pass.

### Phase 1 — Core MVP (weeks 3–8)
- Session (4.1) + Goals core (4.2) + Dashboard core (4.3) + Theme engine: 2 themes / 4–5 species (4.4) + 12 badges + founding (4.5) + Living world core (§3.1, 3.2 mystery seeds, 3.5.1 shield) + Import/Export (4.9) + PWA + Onboarding (§6) + Arabic/RTL complete (§5.1–5.3, 5.7, 5.8).
- Free only. No charging yet. Paddle in sandbox.
- **Build Gate 1:** all Phase 1 AC pass; Playwright green in `en` + `ar`; axe AA; timer-accuracy and offline-sync tests pass; no invented numbers anywhere; RLS verified.

### Phase 2 — Retention & Revenue (weeks 9–16)
- Plus launches with **only shipped features**: advanced analytics/reports, unlimited species, Plus cosmetics. Teams light (4.7) + Rooms presence-only with safety tooling (4.8) + Weekly Harvest (4.6) + Rating (4.3) + Silver/gold + referral badges + cards (3.6) + biomes 2–3 + quests (3.4) + seasons (3.5) + prayer-aware and Ramadan modes (5.4, 5.5).
- **Build Gate 2:** all Phase 2 AC pass; k≥5 enforcement tested; moderation flow tested; payments live behind founder approval; Paddle webhooks → entitlements verified.

### Phase 3 — Scale (weeks 17+)
- Team seats/admin/aggregate reports, Lifetime (founder-timed), real trees (4.10) with a verified partner, AI theme parameters (4.11), affiliate program, competitive leagues (opt-in, small groups).
- **Build Gate 3:** all Phase 3 AC pass; every public impact claim links to partner data.

> **Timeline note:** weeks are planning estimates for a solo founder working with an AI agent, not commitments. If a phase slips, drop scope, not quality.
