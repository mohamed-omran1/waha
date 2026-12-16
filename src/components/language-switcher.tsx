"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";

const LOCALE_COOKIE = "NEXT_LOCALE";
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function persistLocaleCookie(locale: AppLocale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

export function LanguageSwitcher() {
  const activeLocale = useLocale();
  const t = useTranslations("languageSwitcher");
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")}>
      <ul className="flex items-center gap-2">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === activeLocale ? "true" : undefined}
              className="rounded border px-3 py-1 aria-[current=true]:font-semibold"
              onClick={() => persistLocaleCookie(locale)}
            >
              {t(`locales.${locale}` as "locales.en" | "locales.ar")}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
