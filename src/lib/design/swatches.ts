/**
 * Semantic swatches rendered on the internal design page.
 * `chip` classes only reference design tokens — no raw color values.
 */
export const paletteSwatches = [
  { key: "background", chip: "bg-background" },
  { key: "card", chip: "bg-card" },
  { key: "foreground", chip: "bg-foreground" },
  { key: "muted", chip: "bg-muted" },
  { key: "primary", chip: "bg-primary" },
  { key: "accent", chip: "bg-accent" },
  { key: "gold", chip: "bg-gold" },
  { key: "border", chip: "bg-border" },
  { key: "input", chip: "bg-input" },
  { key: "ring", chip: "bg-ring" },
  { key: "destructive", chip: "bg-destructive" },
] as const;

export type PaletteSwatchKey = (typeof paletteSwatches)[number]["key"];
