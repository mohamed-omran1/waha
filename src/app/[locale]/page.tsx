import { getLocale, getTranslations } from "next-intl/server";
import { AnonymousAuthProvider } from "@/components/auth/anonymous-auth-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import type { AppLocale } from "@/i18n/routing";

export default async function HomePage() {
  const t = await getTranslations("home");
  const locale = (await getLocale()) as AppLocale;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <AnonymousAuthProvider locale={locale} />
      <h1 className="text-2xl font-semibold">{t("heading")}</h1>
      <p className="text-center">{t("tagline")}</p>
      <LanguageSwitcher />
    </main>
  );
}
