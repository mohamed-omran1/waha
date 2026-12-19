import type { Metadata } from "next";
import { Heart, Lock, Users } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { AnonymousAuthProvider } from "@/components/auth/anonymous-auth-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { WaitlistForm } from "@/components/waitlist/waitlist-form";
import { buttonVariants } from "@/components/ui/button";
import { copyStatusForLocale } from "@/i18n/copy-status";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site";
import { track } from "@/lib/telemetry";
import { cn } from "cn";

const pillars = [
  { key: "mercy", Icon: Heart },
  { key: "privacy", Icon: Lock },
  { key: "social", Icon: Users },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("landing");
  const locale = (await getLocale()) as AppLocale;
  const siteUrl = getSiteUrl();
  const title = t("meta.title");
  const description = t("meta.description");
  const canonical = `${siteUrl}/${locale}`;
  const imageUrl = `${siteUrl}/api/og/${locale}`;

  const languageAlternates: Record<string, string> = {};
  for (const item of routing.locales) {
    languageAlternates[item] = `${siteUrl}/${item}`;
  }
  languageAlternates["x-default"] = `${siteUrl}/${routing.defaultLocale}`;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical,
      languages: languageAlternates,
    },
    openGraph: {
      type: "website",
      siteName: t("brand"),
      title,
      description,
      url: canonical,
      locale: locale === "ar" ? "ar_AR" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_AR"],
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: t("meta.ogAlt"),
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: imageUrl, alt: t("meta.ogAlt") }],
    },
  };
}

export default async function LandingPage() {
  const t = await getTranslations("landing");
  const waitlistT = await getTranslations("waitlist");
  const locale = (await getLocale()) as AppLocale;
  const copyStatus = copyStatusForLocale(locale);

  track("landing_view", { locale });

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-border focus:bg-card focus:px-4 focus:py-2 focus:text-body focus:text-foreground focus:shadow-e2"
      >
        {t("skipToContent")}
      </a>

      <AnonymousAuthProvider locale={locale} />

      <div className="flex flex-1 flex-col">
        <header className="border-b border-border bg-background">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-5">
            <p className="font-display text-title text-foreground">{t("brand")}</p>
            <nav aria-label={t("header.navLabel")}>
              <a
                href="#waitlist"
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-body font-semibold text-foreground underline-offset-4 hover:underline"
              >
                {t("hero.primaryCta")}
              </a>
            </nav>
          </div>
        </header>

        <main
          id="main-content"
          data-copy-status={copyStatus === "pending-review" ? copyStatus : undefined}
          className="flex flex-1 flex-col bg-background text-foreground"
        >
          <section className="relative overflow-hidden border-b border-border bg-background">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -end-24 size-72 rounded-full bg-accent/40 blur-3xl motion-safe:animate-breathe"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -start-16 size-64 rounded-full bg-secondary/60 blur-3xl"
            />

            <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-20 sm:py-28">
              <div className="flex max-w-3xl flex-col gap-5">
                <p className="text-caption font-semibold uppercase tracking-[0.18em] text-gold">
                  {t("hero.eyebrow")}
                </p>
                <h1 className="font-display text-title text-foreground sm:text-display-xl">
                  {t("hero.title")}
                </h1>
                <p className="max-w-2xl text-body-lg text-muted-foreground">
                  {t("hero.tagline")}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#waitlist"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 px-5 text-[length:var(--text-body)]",
                  )}
                >
                  {t("hero.primaryCta")}
                </a>
                <a
                  href="#demo"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 px-5 text-[length:var(--text-body)]",
                  )}
                >
                  {t("hero.secondaryCta")}
                </a>
              </div>
              <p className="text-caption text-muted-foreground">{t("hero.note")}</p>
            </div>
          </section>

          <section
            aria-labelledby="pillars-title"
            className="border-b border-border bg-card text-card-foreground"
          >
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-16 sm:py-20">
              <h2 id="pillars-title" className="font-display text-title text-card-foreground">
                {t("pillars.label")}
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {pillars.map(({ key, Icon }) => (
                  <article
                    key={key}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-6 text-foreground shadow-e1"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground"
                    >
                      <Icon className="size-5" />
                    </span>
                    <h3 className="text-subheading text-foreground">
                      {t(`pillars.${key}.title`)}
                    </h3>
                    <p className="text-body text-muted-foreground">{t(`pillars.${key}.body`)}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section
            id="demo"
            aria-labelledby="demo-title"
            data-demo-state="empty"
            className="border-b border-border bg-background"
          >
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-16 sm:py-20">
              <div className="flex max-w-2xl flex-col gap-3">
                <p className="text-caption font-semibold uppercase tracking-[0.18em] text-gold">
                  {t("demo.eyebrow")}
                </p>
                <h2 id="demo-title" className="font-display text-title text-foreground">
                  {t("demo.title")}
                </h2>
                <p className="text-body text-muted-foreground">{t("demo.body")}</p>
              </div>
              <div
                data-demo-placeholder="empty"
                className="flex min-h-56 items-center justify-center rounded-2xl border border-dashed border-input bg-card p-8 text-center shadow-e1"
              >
                <p className="text-body text-muted-foreground">{t("demo.placeholder")}</p>
              </div>
            </div>
          </section>

          <section
            id="waitlist"
            aria-labelledby="waitlist-title"
            className="border-b border-border bg-card text-card-foreground"
          >
            <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:items-start">
              <div className="flex max-w-xl flex-col gap-4">
                <p className="text-caption font-semibold uppercase tracking-[0.18em] text-gold">
                  {waitlistT("eyebrow")}
                </p>
                <h2
                  id="waitlist-title"
                  className="font-display text-title text-card-foreground"
                >
                  {waitlistT("title")}
                </h2>
                <p className="text-body text-muted-foreground">{waitlistT("description")}</p>
              </div>
              <div className="rounded-2xl border border-border bg-background p-6 text-foreground shadow-e2 sm:p-8">
                <WaitlistForm />
              </div>
            </div>
          </section>
        </main>

        <footer className="bg-background">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex max-w-sm flex-col gap-2">
                <p className="font-display text-subheading text-foreground">{t("brand")}</p>
                <p className="text-caption text-muted-foreground">{t("footer.tagline")}</p>
              </div>
              <LanguageSwitcher />
            </div>
            <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <nav aria-label={t("footer.navLabel")}>
                <ul className="flex flex-wrap items-center gap-4 text-caption">
                  <li>
                    <Link
                      href="/legal/privacy"
                      className="inline-flex min-h-11 items-center text-foreground underline-offset-4 hover:underline"
                    >
                      {t("footer.privacy")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/legal/terms"
                      className="inline-flex min-h-11 items-center text-foreground underline-offset-4 hover:underline"
                    >
                      {t("footer.terms")}
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
