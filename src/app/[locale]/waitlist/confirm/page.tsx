import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { ConfirmForm } from "@/components/waitlist/confirm-form";
import { inspectWaitlistToken, type ConfirmInspection } from "@/features/waitlist/service";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("confirm");

  return {
    title: t("meta.title"),
    description: t("meta.description"),
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function ConfirmStatus({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const t = await getTranslations("confirm");
  const params = await searchParams;
  const rawToken = params.token;
  const token = typeof rawToken === "string" ? rawToken : "";

  let status: ConfirmInspection | "error";
  try {
    status = await inspectWaitlistToken(token);
  } catch {
    status = "error";
  }

  return (
    <div className="flex flex-col gap-6">
      {status === "valid" ? (
        <>
          <p className="text-body text-muted-foreground">{t("valid")}</p>
          <ConfirmForm token={token} />
        </>
      ) : null}
      {status === "expired" ? (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted px-4 py-3 text-body text-foreground"
        >
          {t("expired")}
        </p>
      ) : null}
      {status === "invalid" ? (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted px-4 py-3 text-body text-foreground"
        >
          {t("invalid")}
        </p>
      ) : null}
      {status === "error" ? (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted px-4 py-3 text-body text-foreground"
        >
          {t("error")}
        </p>
      ) : null}
      {status !== "valid" ? (
        <Link
          href="/"
          className="inline-flex min-h-11 w-fit items-center text-body font-semibold text-foreground underline-offset-4 hover:underline"
        >
          {t("backHome")}
        </Link>
      ) : null}
    </div>
  );
}

export default async function ConfirmPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("confirm");

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-16 sm:py-24">
      <p className="text-caption font-semibold uppercase tracking-[0.18em] text-gold">
        {t("eyebrow")}
      </p>
      <h1 className="font-display text-title text-foreground sm:text-display">{t("title")}</h1>
      <Suspense
        fallback={
          <p role="status" className="text-body text-muted-foreground">
            {t("loading")}
          </p>
        }
      >
        <ConfirmStatus searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
