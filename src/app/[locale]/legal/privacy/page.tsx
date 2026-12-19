import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal.privacy");

  return {
    title: t("metaTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations("legal");

  // TODO(legal): replace this stub with the founder/lawyer-approved privacy notice before launch.
  return (
    <main
      data-legal-status="stub"
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-16 sm:py-24"
    >
      <h1 className="font-display text-title text-foreground sm:text-display">
        {t("privacy.title")}
      </h1>
      <p className="text-body text-muted-foreground">{t("privacy.notPublished")}</p>
      <Link
        href="/"
        className="inline-flex min-h-11 w-fit items-center text-body font-semibold text-foreground underline-offset-4 hover:underline"
      >
        {t("backHome")}
      </Link>
    </main>
  );
}
