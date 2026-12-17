import localFont from "next/font/local";

/*
 * Self-hosted fonts (interim pair pending founder sign-off — see docs/fonts.md).
 * Files live in public/fonts/ and are bundled by next/font/local; no remote
 * font requests are made at build or runtime.
 *
 * Preload policy: only the critical text faces are preloaded (Manrope for
 * Latin, Noto Sans Arabic is bundled without preload so English pages do not
 * fetch Arabic glyphs). Display faces load on demand with display: "swap".
 */

export const fraunces = localFont({
  src: [
    {
      path: "../../public/fonts/fraunces-latin-wght-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
});

export const manrope = localFont({
  src: [
    {
      path: "../../public/fonts/manrope-latin-wght-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
  ],
  variable: "--font-manrope",
  display: "swap",
  preload: true,
  fallback: ["ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const notoNaskhArabic = localFont({
  src: [
    {
      path: "../../public/fonts/noto-naskh-arabic-arabic-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/noto-naskh-arabic-arabic-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-noto-naskh-arabic",
  display: "swap",
  preload: false,
  fallback: ["Noto Naskh Arabic", "serif"],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF",
    },
  ],
});

export const notoSansArabic = localFont({
  src: [
    {
      path: "../../public/fonts/noto-sans-arabic-arabic-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/noto-sans-arabic-arabic-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-noto-sans-arabic",
  display: "swap",
  preload: false,
  fallback: ["Noto Sans Arabic", "ui-sans-serif", "sans-serif"],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF",
    },
  ],
});

export const fontVariables = [
  fraunces.variable,
  manrope.variable,
  notoNaskhArabic.variable,
  notoSansArabic.variable,
].join(" ");
