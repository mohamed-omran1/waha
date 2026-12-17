import type { Metadata } from "next";
import { Clock, Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ReducedMotionToggle } from "@/components/design/reduced-motion-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { paletteSwatches } from "@/lib/design/swatches";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("design.meta");

  return {
    title: t("title"),
    robots: { index: false, follow: false },
  };
}

function BackChevron() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 rtl:-scale-x-100"
    >
      <path d="M10 3.5 5.5 8 10 12.5" />
    </svg>
  );
}

function PalettePanel({
  theme,
  title,
  labels,
}: {
  theme: "light" | "dark";
  title: string;
  labels: Record<string, string>;
}) {
  return (
    <div
      className={`rounded-xl border border-border bg-background p-4 text-foreground shadow-e1 ${
        theme === "dark" ? "dark" : ""
      }`}
    >
      <h3 className="mb-4 text-subheading">{title}</h3>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {paletteSwatches.map((swatch) => (
          <li key={swatch.key} className="rounded-lg border border-border bg-card p-2">
            <span
              aria-hidden="true"
              className={`block h-10 w-full rounded-md border border-border ${swatch.chip}`}
            />
            <span className="mt-2 block text-caption text-muted-foreground">
              {labels[swatch.key]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function DesignPage() {
  const t = await getTranslations("design");

  const swatchLabels: Record<string, string> = {};
  for (const swatch of paletteSwatches) {
    swatchLabels[swatch.key] = t(`palette.swatches.${swatch.key}`);
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-12 px-6 py-10">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <p className="text-caption text-muted-foreground">{t("subtitle")}</p>
          <LanguageSwitcher />
        </div>
        <h1 className="font-display text-display text-foreground">{t("title")}</h1>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-title">{t("palette.title")}</h2>
        <p className="max-w-2xl text-body text-muted-foreground">{t("palette.description")}</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <PalettePanel theme="light" title={t("palette.light")} labels={swatchLabels} />
          <PalettePanel theme="dark" title={t("palette.dark")} labels={swatchLabels} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-title">{t("typography.title")}</h2>
        <p className="max-w-2xl text-body text-muted-foreground">{t("typography.description")}</p>
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-e1">
          <p className="font-display text-display-xl">{t("typography.display")}</p>
          <p className="font-display text-title">{t("typography.heading")}</p>
          <p className="text-body-lg">{t("typography.body")}</p>
          <p className="text-caption text-muted-foreground">{t("typography.caption")}</p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-title">{t("chrome.title")}</h2>
        <p className="max-w-2xl text-body text-muted-foreground">{t("chrome.description")}</p>
        <div className="grid gap-6 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-e1 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <p className="text-caption font-semibold">{t("chrome.progress")}</p>
            <div
              role="progressbar"
              aria-label={t("chrome.progressSample")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={66}
              className="h-2 w-full overflow-hidden rounded-pill bg-muted"
            >
              <div className="h-full w-2/3 rounded-pill bg-primary" />
            </div>
          </div>

          <div className="flex flex-col items-start gap-2">
            <p className="text-caption font-semibold">{t("chrome.back")}</p>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-caption text-foreground"
            >
              <BackChevron />
              {t("chrome.back")}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="chrome-slider">{t("chrome.slider")}</Label>
            <input
              id="chrome-slider"
              type="range"
              min={0}
              max={100}
              defaultValue={66}
              className="w-full accent-primary"
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-caption font-semibold">{t("chrome.notMirrored")}</p>
            <div className="flex items-center gap-4 text-caption">
              <span className="inline-flex items-center gap-1.5">
                <Play aria-hidden="true" className="size-4" />
                {t("chrome.play")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="size-4" />
                {t("chrome.clock")}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-title">{t("direction.title")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-e1">
            <h3 className="text-subheading">{t("direction.mirrorTitle")}</h3>
            <p className="mt-2 text-body text-muted-foreground">{t("direction.mirror")}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-e1">
            <h3 className="text-subheading">{t("direction.noMirrorTitle")}</h3>
            <p className="mt-2 text-body text-muted-foreground">{t("direction.noMirror")}</p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-title">{t("motion.title")}</h2>
        <p className="max-w-2xl text-body text-muted-foreground">{t("motion.description")}</p>
        <div className="flex flex-wrap items-center gap-6 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-e1">
          <ReducedMotionToggle />
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="block size-10 animate-breathe rounded-pill bg-gold"
            />
            <span className="text-caption text-muted-foreground">{t("motion.sample")}</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-title">{t("elevation.title")}</h2>
        <p className="max-w-2xl text-body text-muted-foreground">{t("elevation.description")}</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4 text-caption text-card-foreground shadow-e1">
            {t("elevation.level1")}
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-caption text-card-foreground shadow-e2">
            {t("elevation.level2")}
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-caption text-card-foreground shadow-e3">
            {t("elevation.level3")}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-title">{t("primitives.title")}</h2>
        <p className="max-w-2xl text-body text-muted-foreground">{t("primitives.description")}</p>
        <div className="flex flex-wrap items-end gap-6 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-e1">
          <Button>{t("primitives.button")}</Button>
          <Button variant="outline">{t("primitives.outline")}</Button>
          <div className="flex min-w-52 flex-col gap-2">
            <Label htmlFor="design-primitive-input">{t("primitives.inputLabel")}</Label>
            <Input
              id="design-primitive-input"
              name="design-primitive-input"
              placeholder={t("primitives.inputPlaceholder")}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
