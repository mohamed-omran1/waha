# Waha design tokens

_Phase 0 · T4 · last reviewed 2026-12-17_

Tokens live in one place: [src/app/globals.css](../src/app/globals.css) (Tailwind v4
`@theme static` + `.dark` override block). Components consume tokens through Tailwind
utilities or `var(--...)` only — **no raw hex values outside `globals.css`**.

Every semantic pair below is asserted by
[tests/unit/contrast.test.ts](../tests/unit/contrast.test.ts), which also fails if a
tested hex value disappears from `globals.css`.

## 1. Palette primitives

The palette follows PRD §7.1: deep night greens/teals, warm gold, sand neutrals.

| Scale | 50        | 100       | 200       | 300       | 400       | 500       | 600       | 700       | 800       | 900       | 950       |
| ----- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| Night | `#eaf4f1` | `#cbe2dc` | `#93c4b8` | `#57a192` | `#2f7f6f` | `#1f6154` | `#16483e` | `#10352e` | `#0b2621` | `#071a17` | `#04100e` |
| Gold  | —         | `#f8edd3` | `#f0d9a0` | `#e0bc63` | `#c79a2e` | `#a87e1f` | `#8a6516` | `#6e5010` | —         | —         | —         |
| Sand  | `#fbf8f2` | `#f5efe4` | `#eae1d1` | `#d8cbb5` | `#b9a98d` | `#8f8067` | `#6b5f4c` | `#4a4135` | —         | —         | —         |

(Gold uses steps 100–700; it has no 50 or 800+ steps.)

## 2. Semantic tokens

| Token                        | Light               | Dark                | Use                                                             |
| ---------------------------- | ------------------- | ------------------- | --------------------------------------------------------------- |
| `--color-background`         | `#fbf8f2` sand-50   | `#04100e` night-950 | Page canvas                                                     |
| `--color-foreground`         | `#071a17` night-900 | `#fbf8f2` sand-50   | Body ink                                                        |
| `--color-card`               | `#fffdf8`           | `#071a17` night-900 | Surfaces, cards                                                 |
| `--color-card-foreground`    | `#071a17`           | `#fbf8f2`           | Ink on cards                                                    |
| `--color-primary`            | `#10352e` night-700 | `#57a192` night-300 | Primary actions, progress fill                                  |
| `--color-primary-foreground` | `#fbf8f2`           | `#04100e`           | Text on primary                                                 |
| `--color-secondary`          | `#eae1d1` sand-200  | `#10352e` night-700 | Secondary surfaces                                              |
| `--color-muted`              | `#eae1d1` sand-200  | `#0b2621` night-800 | Muted fills, progress tracks                                    |
| `--color-muted-foreground`   | `#4a4135` sand-700  | `#d8cbb5` sand-300  | Secondary text                                                  |
| `--color-accent`             | `#f0d9a0` gold-200  | `#10352e` night-700 | Selection, soft highlight                                       |
| `--color-gold`               | `#8a6516` gold-600  | `#e0bc63` gold-300  | Warm gold text / accents                                        |
| `--color-destructive`        | `#8a3b2e`           | `#e8a08e`           | Form validation only — never progress, absence, or failure copy |
| `--color-border`             | `#d8cbb5` sand-300  | `#10352e` night-700 | Decorative hairlines and dividers only                          |
| `--color-input`              | `#8f8067` sand-500  | `#2f7f6f` night-400 | Interactive control boundaries (≥ 3:1)                          |
| `--color-ring`               | `#8a6516` gold-600  | `#e0bc63` gold-300  | Focus ring (≥ 3:1)                                              |

Dark mode is opt-in through the `.dark` class on `<html>` (or a subtree). It sets
`color-scheme: dark` and overrides every semantic token above.

## 3. Verified contrast (WCAG 2.2 AA)

Minimums: body text ≥ 4.5:1, large text ≥ 3:1, UI borders and focus rings ≥ 3:1.
Ratios are computed from the palette values in `globals.css`.

### Light theme

| Pair                              | Foreground / background | Role  | Ratio   | Min |
| --------------------------------- | ----------------------- | ----- | ------- | --- |
| Body ink on canvas                | `#071a17` / `#fbf8f2`   | body  | 16.94:1 | 4.5 |
| Body ink on surface               | `#071a17` / `#fffdf8`   | body  | 17.67:1 | 4.5 |
| Muted ink on canvas               | `#4a4135` / `#fbf8f2`   | body  | 9.44:1  | 4.5 |
| Muted ink on surface              | `#4a4135` / `#fffdf8`   | body  | 9.84:1  | 4.5 |
| Muted ink on muted                | `#4a4135` / `#eae1d1`   | body  | 7.71:1  | 4.5 |
| Primary foreground on primary     | `#fbf8f2` / `#10352e`   | body  | 12.61:1 | 4.5 |
| Secondary foreground on secondary | `#071a17` / `#eae1d1`   | body  | 13.85:1 | 4.5 |
| Accent foreground on accent       | `#071a17` / `#f0d9a0`   | body  | 12.95:1 | 4.5 |
| Gold text on canvas               | `#8a6516` / `#fbf8f2`   | body  | 5.01:1  | 4.5 |
| Gold text on surface              | `#8a6516` / `#fffdf8`   | body  | 5.22:1  | 4.5 |
| Validation on surface             | `#8a3b2e` / `#fffdf8`   | body  | 7.52:1  | 4.5 |
| Large gold-500 on canvas          | `#a87e1f` / `#fbf8f2`   | large | 3.49:1  | 3   |
| Control border on canvas          | `#8f8067` / `#fbf8f2`   | ui    | 3.63:1  | 3   |
| Control border on surface         | `#8f8067` / `#fffdf8`   | ui    | 3.79:1  | 3   |
| Focus ring on canvas              | `#8a6516` / `#fbf8f2`   | ui    | 5.01:1  | 3   |

### Dark theme

| Pair                              | Foreground / background | Role  | Ratio   | Min |
| --------------------------------- | ----------------------- | ----- | ------- | --- |
| Body ink on canvas                | `#fbf8f2` / `#04100e`   | body  | 18.25:1 | 4.5 |
| Body ink on surface               | `#fbf8f2` / `#071a17`   | body  | 16.94:1 | 4.5 |
| Muted ink on canvas               | `#d8cbb5` / `#04100e`   | body  | 12.09:1 | 4.5 |
| Muted ink on surface              | `#d8cbb5` / `#071a17`   | body  | 11.23:1 | 4.5 |
| Muted ink on muted                | `#d8cbb5` / `#0b2621`   | body  | 10.00:1 | 4.5 |
| Primary foreground on primary     | `#04100e` / `#57a192`   | body  | 6.37:1  | 4.5 |
| Secondary foreground on secondary | `#fbf8f2` / `#10352e`   | body  | 12.61:1 | 4.5 |
| Accent foreground on accent       | `#fbf8f2` / `#10352e`   | body  | 12.61:1 | 4.5 |
| Gold text on canvas               | `#e0bc63` / `#04100e`   | body  | 10.63:1 | 4.5 |
| Gold text on surface              | `#e0bc63` / `#071a17`   | body  | 9.87:1  | 4.5 |
| Validation on surface             | `#e8a08e` / `#071a17`   | body  | 8.42:1  | 4.5 |
| Large gold-400 on canvas          | `#c79a2e` / `#04100e`   | large | 7.45:1  | 3   |
| Control border on canvas          | `#2f7f6f` / `#04100e`   | ui    | 4.04:1  | 3   |
| Control border on surface         | `#2f7f6f` / `#071a17`   | ui    | 3.75:1  | 3   |
| Focus ring on canvas              | `#e0bc63` / `#04100e`   | ui    | 10.63:1 | 3   |

**Border rule.** `--color-border` is for decorative hairlines and dividers only
(1.5:1 in light, 1.45:1 in dark) and must never be the sole boundary of an interactive
control. Inputs, buttons, sliders, and other controls use `--color-input` or
`--color-ring`, which meet the 3:1 non-text contrast minimum.

**Validation colour.** `--color-destructive` is reserved for form validation. The
Contract forbids red states for absence, missed sessions, or overdue goals.

## 4. Typography tokens

| Token                       | Value (Latin)       | Value (Arabic, `html:lang(ar)`) |
| --------------------------- | ------------------- | ------------------------------- |
| `--font-display`            | Fraunces (variable) | Noto Naskh Arabic (400/700)     |
| `--font-text`               | Manrope (variable)  | Noto Sans Arabic (400/600)      |
| `--font-latin-display` etc. | Raw locale families | Same                            |

Type scale (`--text-*`, each with a paired `--line-height`):

| Utility           | Size     | Line-height |
| ----------------- | -------- | ----------- |
| `text-display-xl` | 3.5rem   | 1.05        |
| `text-display`    | 2.75rem  | 1.1         |
| `text-title`      | 2rem     | 1.2         |
| `text-heading`    | 1.5rem   | 1.3         |
| `text-subheading` | 1.25rem  | 1.4         |
| `text-body-lg`    | 1.125rem | 1.65        |
| `text-body`       | 1rem     | 1.65        |
| `text-caption`    | 0.875rem | 1.55        |
| `text-micro`      | 0.75rem  | 1.45        |

Arabic base leading is `1.8` for body copy (`html:lang(ar) body`) and `1.35` for
headings, so Naskh never crowds. Font loading details are in
[docs/fonts.md](fonts.md).

## 5. Spacing, radii, motion, elevation

- **Spacing:** base `--spacing: 0.25rem` plus `--spacing-section: 4.5rem` and
  `--spacing-gutter: 1.5rem`.
- **Radii:** `--radius-xs` 0.25rem, `sm` 0.375rem, `md` 0.5rem, `lg` 0.75rem,
  `xl` 1.25rem, `2xl` 1.75rem, `pill` 999px.
- **Motion:** durations `--duration-fast` 120ms, `--duration-base` 220ms,
  `--duration-slow` 420ms, `--duration-breathe` 1200ms; easings `--ease-soft-out`,
  `--ease-soft-in-out`, `--ease-spring`; animations `animate-breathe`, `animate-rise`.
  All motion is disabled under `prefers-reduced-motion: reduce` and under
  `:root[data-reduced-motion="true"]` (used by the preview toggle on `/design`).
- **Elevation:** `--shadow-e1`, `--shadow-e2`, `--shadow-e3` (light and dark variants
  defined via `.dark`).

## 6. shadcn/ui mapping

`shadcn@4.24.1` was initialised with the Radix base (`components.json`: style
`radix-nova`, `rtl: true`). Its CSS variables (`--background`, `--primary`,
`--border`, `--input`, `--ring`, `--radius-md`, …) are mapped directly onto Waha
semantic tokens in `globals.css`. Only `Button`, `Input`, and `Label` are added
(`src/components/ui/`).

## 7. Direction rules (RTL)

- Layout and chrome use **CSS logical properties only** — `ms-`/`me-`, `ps-`/`pe-`,
  `start-`/`end-`, `text-start`/`text-end`, `border-s`/`border-e`, `rounded-s`/`rounded-e`.
  `scripts/check-logical-properties.mjs` (`npm run lint:logical`) fails the build on
  physical utilities such as `ml-`, `pr-`, `left-`, `text-left`, `border-l`, `rounded-r`.
- **Mirror:** navigation, progress bars, back arrows, sliders, and directional chrome.
  Use the `rtl:` variant for icons that must flip (e.g. `rtl:-scale-x-100` on the back
  chevron).
- **Do not mirror:** the world scene, play icons, clocks, chart time axes, and media.
- `/en/design` and `/ar/design` are internal (`noindex`) reference pages that render
  the tokens, typography, and mirrored chrome in both directions.
