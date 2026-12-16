# Waha — GTM, Pricing & Business Plan
> v2.1 · December 2026 · US + Middle East
> **Founder document. Not for the coding agent.** Product specs are in `PRD.md`; binding rules in `AGENTS.md`.
> Everything marked *(assumption)* is a hypothesis to test, not a forecast. Everything marked *(verified Dec 2026)* was checked against a source listed in §10.

---

## 1. Markets & sequencing

One product, one codebase, English + Arabic, two go-to-market tracks.

| Track | Role | Notes |
|-------|------|-------|
| **US** | English content engine, highest price point | Build-in-public in English; Product Hunt / Show HN; SEO |
| **GCC** (KSA, UAE, Qatar, Kuwait, Bahrain, Oman) | Monetization alongside the US | Higher purchasing power; iOS-heavy audiences; Arabic + English both used |
| **Egypt + wider Arab world** | Community, volume, feedback | Price-sensitive; Android-dominant; regional pricing; exam-season hooks |

**Sequencing recommendation (assumption):** build once, launch both languages together, but *run one acquisition experiment per track at a time* (a solo founder cannot sustain 3 content engines). Suggested order: Arabic + English build-in-public from week 1; double down on whichever track shows better activation and D7 by the end of Phase 1.

**Why "Waha" works in the region:** the name is native Arabic (واحة, "oasis"), memorable, and carries the product metaphor. For the US it needs a pronunciation cue on the landing page. Trademark and domain clearance is still open (§9).

---

## 2. Category insights (anonymized; verify before any pitch)

- A leading focus app's shift from one-time purchase to subscription plus a redesign triggered a wave of 1-star reviews: extra taps to start, lost daily totals, lost data, paywalled basics. **Opening: simplicity as a contract + data ownership.**
- Incumbent real-tree programs cap trees per account and offer little per-tree verification. **Opening: transparent, partner-verified tree data (site-level, not overpromised).**
- Hard-blocking apps are bypassable; **opening: meaning + social commitment, not a prison.**
- 1:1 video coworking suffers no-shows, camera anxiety, mandatory booking. **Opening: persistent rooms, no camera, no booking.**
- Gamified task apps punish the whole party when one member slips. **Opening: cooperative, never punitive.**
- Public leaderboards demotivate the majority. **Opening: personal milestones, threshold-based celebration.**
- A popular learning platform's badge system (many badges, rarity tiers, progress counters) is proven engagement architecture. **Steal the structure, keep the mercy.**
- Region note *(assumption, not yet researched)*: Arabic-first focus/study tools with a calm, premium feel appear underserved; validate with 10–15 user interviews per track before heavy investment.

> These are directional snapshots. Re-verify before pitches or pricing decisions.

---

## 3. Beachheads

- **US primary:** remote knowledge workers + graduate students who want deep work without shame. **Secondary:** ADHD-adjacent focus seekers (body-doubling without a camera), bootcamps/universities, study-with-me communities.
- **GCC primary:** university students and young professionals who work/study in English and Arabic. **Secondary:** remote workers, corporate learning teams.
- **Egypt/Arab world primary:** university and exam-prep students (exam seasons are a recurring demand spike), freelancers. **Secondary:** study communities.
- **Psychographic (all):** people who tried timers and quit because they felt punished; people who hate camera-on coworking; people who pay for craft and calm.

---

## 4. Offer & pricing

### 4.1 Plans

| Plan | Tier A price | What's included |
|------|--------------|-----------------|
| **Free** | $0 | One-tap sessions, free pauses, core dashboard, export/import, **cloud backup and basic cross-device sync**, public rooms, team up to 5, 12→20 badges, living world core, seasons (cooperative, free for all), real choice of themes/species |
| **Plus** | **$8/mo or $60/yr** (annual default) | Advanced analytics/reports, unlimited species, Plus cosmetics, real-tree funding (when live), AI themes (limited, when live) |
| **Teams** | **$10/seat/mo** | Private rooms, team challenges, aggregate dashboard (k≥5), unified billing, admin |
| **Founding Lifetime** | **$149** *(cap and timing: founder decision; default 200 seats, sold only after Build Gate 2)* | All Plus forever (except funded real trees), Founding Member badge, exclusive biome, price lock |

**Changes from v2.0 (and why):**
- Sync moved to Free. Paywalling sync recreates the exact complaint this product positions against, and the Contract promises data ownership.
- Plus launches **only with shipped features** (Phase 2). Do not charge for roadmap items. Before Phase 2: free product + waitlist.
- Seasons are free (cooperative inclusion); only extra seasonal cosmetics are Plus.
- Lifetime is deferred and capped lower: it is a long-term obligation (hosting, support) sold before product-market fit. Define "lifetime" in the Terms as the lifetime of the product, not of the user.

### 4.2 Regional pricing *(assumption — test)*

| Tier | Markets | Plus monthly | Plus annual |
|------|---------|--------------|-------------|
| **A** | US, Canada, UK, EU, GCC | $8 | $60 |
| **B** | Egypt and other lower-purchasing-power markets | ~$4 | ~$29 |

- The merchant of record supports **country-specific price overrides** *(verified Dec 2026)*, so tiers are a config change, not an engineering project.
- Prices are public and stable (Contract #6). Show the local-currency price where supported.
- Revisit tiers after the first 50–100 paying users using conversion by country.

### 4.3 Payments & merchant of record

- **Paddle** (merchant of record): sells in 200+ countries and handles tax calculation and remittance; Egypt appears in its supported-countries list *(verified Dec 2026)*.
- **Checkout methods verified:** cards (Visa, Mastercard, Amex, and the Saudi domestic scheme mada), PayPal, Apple Pay (Safari), Google Pay *(verified Dec 2026)*. **Not listed:** Egypt's Meeza/Fawry, STC Pay. Expect lower conversion for card-less users in Egypt; consider a local processor later.
- **Payouts to the founder:** wire transfer or Payoneer; some countries incur a ~$15 SWIFT fee; balance currencies are USD/EUR/GBP/AUD/CAD *(verified Dec 2026)*.
- **Not verified:** whether a seller based in Egypt (individual vs registered company) is approved without extra steps. The visible unsupported-seller list did not include Egypt, but I could not open the full policy page. **Apply for the Paddle account in Phase 0, before building billing.** Fallback: Lemon Squeezy or another merchant of record.
- Ask an Egyptian accountant about tax treatment of USD payouts and registering a business entity.

### 4.4 Unit economics *(assumption, three scenarios)*

Original v2.0 assumption was 3% of **visitors** becoming paid, which conflates visitor→paid with free→paid. Corrected funnel: visitor → signup (~10% with a no-signup demo) → paid (free→paid 2–5%).

| | Conservative | Base | Optimistic |
|---|---|---|---|
| Monthly visitors | 3,000 | 3,000 | 3,000 |
| Visitor→signup | 10% | 10% | 10% |
| Signup→paid | 2% | 3% | 5% |
| New paid / month | 6 | 9 | 15 |
| Monthly churn | 8% | 6% | 4% |
| Blended ARPU / month (annual default, regional tiers) | ~$4 | ~$5 | ~$6 |
| Paid subs after 12 months | ~47 | ~79 | ~145 |
| **MRR after 12 months** | **~$190** | **~$395** | **~$870** |

- Traffic is the real lever. To reach **$1,500 MRR** at ~$5 ARPU you need ~300 paying subscribers, which means growing traffic well beyond 3,000 visitors/month or improving conversion and retention. Plan for that explicitly (content, creators, launches, teams).
- Annual default lowers effective monthly ARPU (~$5 on a $60/yr plan).
- Fees: merchant of record ~5% + 50¢ per transaction *(from v2.0; re-verify)*. No app-store 30% cut while web-first.

### 4.5 Real-tree cost *(corrected)*

- v2.0 assumed ~$0.25/tree. A large tree-planting nonprofit publicly states a **$1 per tree** model *(verified Dec 2026)*; a tree-planting API provider lists roughly **$0.40–$1.00 per tree** and a starting price of **$0.43** with geolocated, satellite-monitored sites *(vendor claims; verify)*.
- At ~$5 ARPU, one tree per paying month costs **~9–20% of revenue**, not ~4%.
- **Default (PRD §4.10):** fund a real tree per *milestone of completed focus*, capped at one per month per paying user. Cost then scales with activity, not with every subscriber-month. Founder can choose "one per month" if the margin allows.
- Public page = per planting site/batch with partner-supplied data. No per-tree photo promise unless the partner provides it.

---

## 5. Landing page — Value Equation psychology (bilingual)

Framework: **Value = (Dream Outcome × Perceived Likelihood) ÷ (Time Delay × Effort & Sacrifice).**

The page ships in English (`/`) and Arabic (`/ar`) with equal quality (Contract #9). Arabic copy is written by a native copywriter, not translated.

1. **Hero:** dream outcome + mechanism. Options: "Focus that feels like play. Progress that feels like proof." / "The focus app that rewards showing up — never punishes slipping." Sub: "Start free. No card. First tree in 60 seconds."
2. **Live interactive demo** in the hero (plant a seed, watch it grow in 20s; no signup).
3. **Social proof — only real.** Before launch there is none. Use: founder identity and story, a public build log, real beta-user quotes with permission (FTC-compliant), real counts once they exist. **No fake logos, no invented grower counts.**
4. **Problem agitation (no names):** "Timers that kill your tree when life happens. Coworking that demands a camera and a booking. Apps that paywall your own data."
5. **Unique mechanism:** "The Mercy Loop" — show up → grow → get celebrated → come back. Nothing dies. *(Trademark ™ only after clearance, §9.)*
6. **What you get (not an inflated "value stack"):** list the real features with what the free tier already includes. Compare honestly to the *cost of alternatives you can verify*, not made-up "$X value" numbers.
7. **Bonuses (real):** Founding Member badge (permanent), exclusive founding biome, price lock, import help, founder AMA, **only if Lifetime is on sale**.
8. **Guarantee:** "30-day love-it-or-full-refund. Cancel in one click. Keep your data forever."
9. **Honest scarcity:** real Founding counter (only when Lifetime is on sale); a seasonal biome that ends on a real date.
10. **Objection FAQ:** "Is this just another timer?" / "What if I slip?" / "Is my data safe?" / "Can I cancel?" / "Do I need a camera?" / "Is it available in Arabic?" / "Does it support prayer times?" (answer: optional, on your device only).
11. **Final CTA:** "Start free — no card. Your first tree in 60 seconds."
12. **Trust footer:** privacy, terms, security, contact, "No ads. No data selling."

**AC:** both locales complete; demo works without signup; no unverifiable claim; every number on the page is real.

---

## 6. Distribution

### US
- **Build-in-public** in English from week 1 (short-form + a public build log), with real numbers.
- **Launches:** Product Hunt, Show HN, relevant communities (productivity, ADHD, getdisciplined, nosurf): value-first, not spam.
- **SEO:** English long-tail, category-led, no competitor names ("focus timer that doesn't punish you", "body doubling without camera", "pomodoro with friends no camera", "ADHD focus app no shame").
- **Creators:** study-with-me and productivity YouTube/TikTok partnerships.
- **Teams B2B2C:** bootcamps, universities, remote teams (one contract = many seats).

### Middle East *(assumptions — validate with interviews)*
- **Arabic build-in-public** short-form (TikTok, Instagram Reels, YouTube Shorts) in the channel's natural register; Arabic and English posts are separate pieces, not subtitles.
- **Arabic SEO:** category-led long-tail in Arabic (focus timer, study timer, Pomodoro, productivity). Do not name competitors.
- **Ramadan 2027 (expected to begin around Monday, February 8, 2027; Eid al-Fitr around March 9–10)** *(verified Dec 2026, subject to moon sighting)*: a natural content and community moment for rhythm, focus, and study. Realistic use: waitlist + content + beta. Ship a Ramadan season only if the Phase 1 build gate passes by late January 2027.
- **Exam seasons** (secondary and university) are recurring demand spikes in Egypt and the region.
- **Campus and study communities:** student clubs, study-with-me creators, university teams (Teams plan).
- **Eid al-Adha 2027** is expected around mid-May (UAE public holiday forecast May 15–18, 2027) *(verified)*: a secondary seasonal moment.
- Respect: never use religious imagery or sound as decoration. Prayer-aware and Ramadan modes are optional features, built with community feedback.

### Shared
- **Affiliates/referrals:** merchant-of-record affiliate center + in-app referral badges (Phase 2–3).
- **Shareable artifacts:** photo-mode and badge cards (RTL-correct) as an organic loop.
- **Community:** Discord + public roadmap + crafted changelog. Consider an Arabic channel.

---

## 7. Legal, compliance & trust (required before launch; lawyer review recommended)

> I am not a lawyer. This is a checklist of what to take to one.

### US
- **Subscriptions:** the FTC's 2024 "Click-to-Cancel" rule was **vacated by the Eighth Circuit on July 8, 2025** on procedural grounds. The FTC is restarting rulemaking (an advance notice was issued in March 2026), and it **keeps enforcing negative-option practices under ROSCA and Section 5 of the FTC Act** *(verified Dec 2026)*. Build to the stricter standard anyway: clear renewal disclosure, express consent, **cancel as easy as sign-up**. State automatic-renewal laws (e.g. California) still apply.
- **Privacy:** CCPA/CPRA (privacy policy, export/delete, "do not sell"; we don't sell).
- **Accessibility:** ADA / WCAG 2.2 AA.
- **Email:** CAN-SPAM. **Testimonials:** FTC-compliant, real, disclosed.
- **Impact claims:** substantiate tree claims with partner data (deceptive-claims exposure otherwise).
- **Age 16+** minimum.

### Middle East *(verified Dec 2026 at the headline level; get local legal advice)*
- **Saudi Arabia:** Personal Data Protection Law with specific rules for transferring personal data outside the Kingdom. If Saudi users are served from servers abroad, you need a lawful transfer mechanism.
- **UAE (federal):** Personal Data Protection Law (Federal Decree-Law 45/2021). Cross-border transfers rely on adequacy, safeguards (e.g. contractual clauses) or informed consent; no regulator authorization is needed per one law-firm summary.
- **Egypt:** Personal Data Protection Law 151/2020 with executive regulations; the transition period **ended on November 1, 2026**, so it is now fully enforceable. It introduces **licensing/permits for cross-border transfers**, consent requirements, data-protection-officer and records obligations, and breach reporting to the Personal Data Protection Centre. This matters directly because the founder is Egypt-based and the infrastructure (Supabase, Vercel) is outside Egypt.
- **Religion-related data:** prayer-aware and Ramadan modes reveal religious practice, which data-protection laws commonly treat as sensitive. Hence the Contract/PRD rule: **compute and store on-device only, never on the server or in analytics**. Lawyer to confirm.
- **To do (Phase 0–1):** privacy policy and consent text in Arabic and English; processor list and data-processing agreements for each vendor; a records-of-processing register; breach procedure; decide the data region for storage; confirm with a lawyer whether Egyptian registration/licensing is required before opening sign-ups in Egypt and the GCC.
- **Tax:** merchant of record handles consumer tax collection/remittance in supported countries; confirm per country. Founder-side tax and entity questions go to an accountant.
- **Trust signals:** real founder identity, support email with regional-hours coverage, security page, status page, terms/privacy/refund links in the footer; Arabic versions of all legal pages.

---

## 8. Plan & market gates

Build quality gates are in `PRD.md` §9. These are **market gates for the founder** *(assumptions; calibrate with real data)*. A missed market gate means *fix or change course*, not "block the agent".

Benchmarks used below are conservative planning figures for consumer productivity apps; replace them with your own data after the first cohorts.

| Phase | Window (estimate) | Market gate |
|-------|-------------------|-------------|
| **0 Validate** | Weeks 1–2 | Landing + demo live in `en`/`ar`; waitlist ≥ 150; 10 user interviews (5 US, 5 Arab world); Paddle account approved |
| **1 MVP (free)** | Weeks 3–8 | ≥ 100 weekly actives; activation ≥ 40% (first real session + named goal); D1 ≥ 30%; D7 ≥ 15%; qualitative: ≥ 5 users say they'd pay |
| **2 Retention & revenue** | Weeks 9–16 | D30 ≥ 8%; free→paid ≥ 2% among activated users; ≥ 25 paying; ≥ 3 active teams (treat as qualitative learning, not statistics) |
| **3 Scale** | Weeks 17+ | MRR $500 (stretch $1,000) with a repeatable channel; 1 team/university conversation in progress; Lifetime decision based on data |

- **Targets (analytics):** onboarding completion > 70%; time-to-aha-1 (demo seed) < 60s; activation ≥ 40%; D1 ≥ 30%; D30 ≥ 8%. *(v2.0's D30 ≥ 25% is far above typical consumer-app retention and would stall every gate.)*
- **Iron rule (revised):** if a market gate is missed, don't add features: diagnose the funnel (traffic, activation, retention, pricing) and fix the biggest leak first.

### Week-by-week focus (founder)
- **Weeks 1–2:** apply for the merchant-of-record account; set up legal basics; start Arabic + English build-in-public; user interviews; waitlist.
- **Weeks 3–8:** keep shipping weekly clips of the real product; collect beta users from both tracks.
- **Weeks 9–16:** launch Plus; Product Hunt / Show HN; first creator and campus partnerships; decide on Ramadan/Eid beats.

---

## 9. Open decisions (founder)

1. **Brand:** trademark + domain + pronunciation check for "Waha"; clearance before using ™ on "Mercy Loop". *Default: keep Waha.*
2. **Merchant of record:** Paddle (default) vs Lemon Squeezy or another; **seller-approval check for an Egypt-based founder comes first.**
3. **Pricing:** Tier A/B numbers; Lifetime price, cap (default 200) and timing (default: after Build Gate 2).
4. **Real-tree partner and model:** which partner/API; per-milestone (default) vs per-month; margin check at $0.43–$1 per tree.
5. **Beachhead order:** which track gets acquisition focus first (default: run both in Phase 0–1, then double down).
6. **Content pipeline owner:** who produces biomes, species, original audio, and Arabic copy, and with what budget. *Gap: assign.* The art/sound pipeline is the largest schedule and cost risk.
7. **Support coverage:** owner and hours (US and Middle East time zones).
8. **Legal:** engage counsel for Egypt/KSA/UAE data-protection and subscription-law review before opening sign-ups; decide the data region.
9. **Affiliate program:** default Phase 3.
10. **Community:** Discord at launch (default yes), Arabic channel yes/no.
11. **Ramadan 2027 season:** build or use as marketing only (decide by late January 2027).
12. **Android store wrapper later:** optional, subject to store billing rules; revisit only after revenue proof.

---

## 10. Verification log (December 10, 2026)

**Confirmed**
- FTC Click-to-Cancel rule vacated July 8, 2025 (Eighth Circuit); FTC advanced a new rulemaking notice in March 2026; enforcement continues via ROSCA and Section 5. Sources: law-firm client alerts (Jones Day, Gibson Dunn, BCLP, Crowell).
- Next.js 16.5 released December 2, 2026; a coordinated security release is scheduled for December 15, 2026 on the 16.5.x line. Source: nextjs.org blog.
- Paddle: sells in 200+ countries as merchant of record, Egypt in the supported-countries list; payouts by wire or Payoneer; country-specific price overrides; payment methods listed include mada cards, PayPal, Apple Pay, Google Pay. Sources: Paddle docs and help center.
- Tree cost: a large tree-planting nonprofit states $1 per tree; a tree API provider lists $0.40–$1.00 per tree and $0.43 as a starting price. Sources: One Tree Planted, GoodAPI (vendor claims).
- Egypt PDPL: transition ended November 1, 2026; cross-border licensing and consent requirements. Sources: Allen & Overy Shearman, Latham, CMS, Clyde & Co summaries. Saudi and UAE PDPL cross-border regimes confirmed at headline level (PwC, King & Spalding, Stephenson Harwood).
- Ramadan 2027 expected to begin Monday, February 8, 2027 (subject to moon sighting); Eid al-Fitr expected March 9 or 10, 2027. Sources: Gulf News, The National, Khaleej Times.
- Android dominates mobile in Egypt (~88–91% in 2026 Statcounter snapshots). Saudi mobile OS share swings widely between snapshots (roughly 20–50% iOS), so treat iOS as a significant share in the GCC. Source: Statcounter.

**Not verified / needs your action**
- Whether Paddle approves an Egypt-based seller account without extra requirements (full unsupported-seller policy page could not be opened).
- Paddle support for Egypt/GCC local methods beyond those listed (Meeza, Fawry, STC Pay appear unsupported).
- Exact legal obligations in each country for a small SaaS with Egypt-based operations (lawyer needed).
- Tree-provider pricing and per-tree/site verification details (vendor claims; request a contract quote).
- Merchant-of-record fee (~5% + 50¢) from v2.0 was not re-checked.
- All market sizing, conversion, churn and retention numbers are assumptions.
