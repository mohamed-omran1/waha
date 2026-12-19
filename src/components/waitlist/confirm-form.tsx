"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { confirmWaitlistSignup } from "@/features/waitlist/confirm-action";
import { INITIAL_CONFIRM_STATE } from "@/features/waitlist/schema";

export function ConfirmForm({ token }: { token: string }) {
  const t = useTranslations("confirm");
  const [state, formAction, isPending] = useActionState(
    confirmWaitlistSignup,
    INITIAL_CONFIRM_STATE,
  );

  if (state.status === "confirmed") {
    return (
      <p
        role="status"
        className="rounded-lg border border-border bg-accent px-4 py-3 text-body text-accent-foreground"
      >
        {t("confirmed")}
      </p>
    );
  }

  if (state.status === "expired") {
    return (
      <p
        role="status"
        className="rounded-lg border border-border bg-muted px-4 py-3 text-body text-foreground"
      >
        {t("expired")}
      </p>
    );
  }

  if (state.status === "invalid") {
    return (
      <p
        role="status"
        className="rounded-lg border border-border bg-muted px-4 py-3 text-body text-foreground"
      >
        {t("invalid")}
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <p
        role="alert"
        className="rounded-lg border border-border bg-muted px-4 py-3 text-body text-foreground"
      >
        {t("error")}
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="token" value={token} />
      <Button
        type="submit"
        size="lg"
        disabled={isPending}
        className="h-11 w-full px-5 text-[length:var(--text-body)] sm:w-auto sm:self-start"
      >
        {isPending ? t("confirming") : t("button")}
      </Button>
    </form>
  );
}
