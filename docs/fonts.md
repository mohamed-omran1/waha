# Waha typography & font pipeline

_Phase 0 · T4 · **interim pair — pending founder sign-off (decision Q4)**_

## Current pair (interim)

| Role          | Latin                        | Arabic                       | License     |
| ------------- | ---------------------------- | ---------------------------- | ----------- |
| Display serif | Fraunces (variable, 100–900) | Noto Naskh Arabic (400, 700) | SIL OFL 1.1 |
| Text grotesk  | Manrope (variable, 200–800)  | Noto Sans Arabic (400, 600)  | SIL OFL 1.1 |

All four families are self-hosted as `.woff2` under
[public/fonts/](../public/fonts/), with their OFL licence texts alongside the files.
`src/lib/fonts.ts` declares them with `next/font/local`:

- every family declares `display: "swap"`;
- only the critical text face **Manrope** is preloaded (`preload: true`). Arabic text
  and both display faces are bundled without preload so English pages do not fetch
  Arabic glyphs and display headings never block first paint;
- Arabic faces declare their Arabic unicode ranges and never fall back to a Latin face
  for Arabic text (`html:lang(ar)` switches `--font-display` / `--font-text`);
- no `next/font/google`, no `fonts.googleapis.com`, no remote `@import url(http...)`.
  Fonts are served from `/_next/static/media/*.woff2`.

`tests/unit/fonts.test.ts` verifies that every `next/font/local` source exists on disk,
that every local font declares `display: "swap"`, and that no source or stylesheet
references remote fonts.

## Bake-off notes

Candidates were weighed against PRD §5.2 (distinctive Latin serif + refined grotesk;
Arabic display/text pair with matching weight and rhythm) and the low-end Android
constraint.

### Latin

- **Fraunces** — high-contrast display serif with optical-size character; reads
  editorial and warm at 32–56px, distinct without being decorative. Chosen for display
  headings and the wordmark.
- **Manrope** — geometric grotesk with open apertures; stays legible at 12–14px on
  low-DPI screens and holds its rhythm at 16px body size. Chosen for UI and body.

### Arabic

- **Noto Naskh Arabic** — classical Naskh with generous counters; gives headings the
  same editorial warmth as Fraunces. Chosen for Arabic display.
- **Noto Sans Arabic** — companion text face with matched x-height/rhythm to Noto
  Naskh and clean rendering at 12–14px. Chosen for Arabic UI and body.
- Rejected for the interim pair: Cairo (friendly but overly geometric beside
  Fraunces), Amiri (beautiful editorial Naskh, too calligraphic for UI labels), IBM
  Plex Sans Arabic / Readex Pro (strong UI faces, less paired with a serif display).

### Size samples considered

Samples were reviewed at **12px** (micro labels, captions), **14px** (UI controls,
metadata), and **16px** (body copy) in both scripts:

| Size | Latin observation                                                      | Arabic observation                                                 |
| ---- | ---------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 12px | Manrope holds counters and diacritics; Fraunces is not used below 20px | Noto Sans Arabic remains legible with 1.8 leading; no clipped dots |
| 14px | Manrope labels and captions read cleanly                               | Noto Sans Arabic labels stay open at 1.55 line-height              |
| 16px | Manrope body rhythm is comfortable at 1.65                             | Noto Sans Arabic body at 1.8 leading avoids crowded descenders     |

### Low-end Android note

The interim pair keeps the total bundled payload small (≈268 KB of woff2 across six
files; only Manrope's ≈24 KB is preloaded). Arabic pages additionally request the
Noto Sans Arabic 400 face (≈49 KB) and Noto Naskh Arabic for display (≈36–53 KB,
non-blocking). Before release this must be re-checked on a mid-range/low-end Android
device in Egypt (PRD §5.2, §5.8): confirm 12/14px legibility, no tofu, no layout
shift under `display: swap`, and that the Arabic text face is cached after first
paint. Full subsetting (dropping unused weights/ranges) is a follow-up if the payload
needs trimming.

## Interim status

This pair is **interim and pending founder sign-off**. Swapping families later only
requires replacing the `.woff2` files in `public/fonts/` and the declarations in
`src/lib/fonts.ts`; tokens and components do not change.

## Verification

- `tests/unit/fonts.test.ts` — source paths exist, `display: "swap"` everywhere, no
  remote font references.
- `e2e/design.spec.ts` — design pages make no remote requests; axe passes AA.
- Built output check: `next build` emits only `_next/static/media/*.woff2` files and
  Next preloads Manrope only.

## Open Graph image fonts (`public/fonts/og/`)

The Open Graph / Twitter image route at `src/app/api/og/[locale]/route.tsx` uses
Next.js's built-in `next/og` (`ImageResponse`) and loads static, non-subsettable TTF
copies from `public/fonts/og/`:

| File                          | Source face                     | Weight | Use                         |
| ----------------------------- | ------------------------------- | ------ | --------------------------- |
| `fraunces-latin-700.ttf`      | Fraunces variable               | 700    | Latin wordmark              |
| `manrope-latin-500.ttf`       | Manrope variable                | 500    | Latin tagline and metadata  |
| `noto-naskh-arabic-700.ttf`   | Noto Naskh Arabic               | 700    | Arabic wordmark             |
| `noto-sans-arabic-400.ttf`    | Noto Sans Arabic                | 400    | Arabic tagline and metadata |

The TTF copies were derived from the self-hosted WOFF2 files with `fontTools` +
`brotli` (variable instances pinned to the weights above) solely for server-side OG
rasterization. The two Arabic copies are further adapted to `next/og`'s built-in text
engine, which does not implement every GSUB lookup: joining and required-ligature
`MultipleSubst` lookups are rewritten as `SingleSubst` entries, with multi-glyph
sequences (marks and the two-part final kaf) flattened into single glyphs using the
GPOS mark-base anchors; contextual lookups the engine rejects (`LookupType` 5 and 6
format 1) are replaced with no-op single substitutions. The Latin copies are
unmodified. These changes affect only OG image rendering, not the self-hosted WOFF2
files served to browsers. The matching SIL OFL 1.1 licence texts are copied
alongside them in `public/fonts/og/`. No extra OG package or remote font request is
added, and the client pages never load these TTF files. `next.config.ts` traces
`public/fonts/og/**/*` into the OG route's deployment bundle.
