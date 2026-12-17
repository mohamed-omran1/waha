/*
 * Single source of truth for the contrast-tested token pairs.
 * Hex values mirror src/app/globals.css; tests/unit/contrast.test.ts fails if
 * a value here is missing from globals.css or if a pair drops below its
 * WCAG 2.2 AA threshold.
 */

export type ContrastRole = "body" | "large" | "ui";

export type ContrastPair = {
  /** Documented pair name, prefixed with the theme (`light:` / `dark:`). */
  name: string;
  foreground: string;
  background: string;
  role: ContrastRole;
};

export const WCAG_AA_MINIMUM: Record<ContrastRole, number> = {
  body: 4.5,
  large: 3,
  ui: 3,
};

export const contrastPairs: readonly ContrastPair[] = [
  // ---- Light theme ----
  {
    name: "light: body ink on canvas",
    foreground: "#071a17",
    background: "#fbf8f2",
    role: "body",
  },
  {
    name: "light: body ink on surface",
    foreground: "#071a17",
    background: "#fffdf8",
    role: "body",
  },
  {
    name: "light: muted ink on canvas",
    foreground: "#4a4135",
    background: "#fbf8f2",
    role: "body",
  },
  {
    name: "light: muted ink on surface",
    foreground: "#4a4135",
    background: "#fffdf8",
    role: "body",
  },
  {
    name: "light: muted ink on muted",
    foreground: "#4a4135",
    background: "#eae1d1",
    role: "body",
  },
  {
    name: "light: primary foreground on primary",
    foreground: "#fbf8f2",
    background: "#10352e",
    role: "body",
  },
  {
    name: "light: secondary foreground on secondary",
    foreground: "#071a17",
    background: "#eae1d1",
    role: "body",
  },
  {
    name: "light: accent foreground on accent",
    foreground: "#071a17",
    background: "#f0d9a0",
    role: "body",
  },
  {
    name: "light: gold text on canvas",
    foreground: "#8a6516",
    background: "#fbf8f2",
    role: "body",
  },
  {
    name: "light: gold text on surface",
    foreground: "#8a6516",
    background: "#fffdf8",
    role: "body",
  },
  {
    name: "light: validation on surface",
    foreground: "#8a3b2e",
    background: "#fffdf8",
    role: "body",
  },
  {
    name: "light: large gold-500 on canvas",
    foreground: "#a87e1f",
    background: "#fbf8f2",
    role: "large",
  },
  {
    name: "light: control border on canvas",
    foreground: "#8f8067",
    background: "#fbf8f2",
    role: "ui",
  },
  {
    name: "light: control border on surface",
    foreground: "#8f8067",
    background: "#fffdf8",
    role: "ui",
  },
  {
    name: "light: focus ring on canvas",
    foreground: "#8a6516",
    background: "#fbf8f2",
    role: "ui",
  },

  // ---- Dark theme ----
  {
    name: "dark: body ink on canvas",
    foreground: "#fbf8f2",
    background: "#04100e",
    role: "body",
  },
  {
    name: "dark: body ink on surface",
    foreground: "#fbf8f2",
    background: "#071a17",
    role: "body",
  },
  {
    name: "dark: muted ink on canvas",
    foreground: "#d8cbb5",
    background: "#04100e",
    role: "body",
  },
  {
    name: "dark: muted ink on surface",
    foreground: "#d8cbb5",
    background: "#071a17",
    role: "body",
  },
  {
    name: "dark: muted ink on muted",
    foreground: "#d8cbb5",
    background: "#0b2621",
    role: "body",
  },
  {
    name: "dark: primary foreground on primary",
    foreground: "#04100e",
    background: "#57a192",
    role: "body",
  },
  {
    name: "dark: secondary foreground on secondary",
    foreground: "#fbf8f2",
    background: "#10352e",
    role: "body",
  },
  {
    name: "dark: accent foreground on accent",
    foreground: "#fbf8f2",
    background: "#10352e",
    role: "body",
  },
  {
    name: "dark: gold text on canvas",
    foreground: "#e0bc63",
    background: "#04100e",
    role: "body",
  },
  {
    name: "dark: gold text on surface",
    foreground: "#e0bc63",
    background: "#071a17",
    role: "body",
  },
  {
    name: "dark: validation on surface",
    foreground: "#e8a08e",
    background: "#071a17",
    role: "body",
  },
  {
    name: "dark: large gold-400 on canvas",
    foreground: "#c79a2e",
    background: "#04100e",
    role: "large",
  },
  {
    name: "dark: control border on canvas",
    foreground: "#2f7f6f",
    background: "#04100e",
    role: "ui",
  },
  {
    name: "dark: control border on surface",
    foreground: "#2f7f6f",
    background: "#071a17",
    role: "ui",
  },
  {
    name: "dark: focus ring on canvas",
    foreground: "#e0bc63",
    background: "#04100e",
    role: "ui",
  },
];
