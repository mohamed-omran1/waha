"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitWaitlist } from "@/features/waitlist/action";
import { INITIAL_WAITLIST_STATE } from "@/features/waitlist/schema";
import type { AppLocale } from "@/i18n/routing";

export function WaitlistForm() {
  const t = useTranslations("waitlist");
  const locale = useLocale() as AppLocale;
  const [state, formAction, isPending] = useActionState(submitWaitlist, INITIAL_WAITLIST_STATE);
  // React resets uncontrolled form fields after a form action completes. Keep
  // the email and consent controlled so validation errors never wipe input.
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);

  const error = state.status === "error" ? state.error : null;
  const emailError = error === "invalid_email";
  const consentError = error === "consent_required";
  const formError = error === "rate_limited" || error === "generic" ? error : null;

  return (
    <form
      action={formAction}
      noValidate
      aria-label={t("form.ariaLabel")}
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="locale" value={locale} />

      <div className="hidden" aria-hidden="true">
        <Label htmlFor="waitlist-website">{t("form.honeypot")}</Label>
        <Input
          id="waitlist-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="waitlist-email">{t("form.emailLabel")}</Label>
        <Input
          id="waitlist-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t("form.emailPlaceholder")}
          maxLength={254}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={emailError || undefined}
          aria-describedby={
            emailError ? "waitlist-email-hint waitlist-email-error" : "waitlist-email-hint"
          }
          className="h-11 bg-background px-3 text-[length:var(--text-body)]"
        />
        <p id="waitlist-email-hint" className="text-caption text-muted-foreground">
          {t("form.emailHint")}
        </p>
        {emailError ? (
          <p
            id="waitlist-email-error"
            role="alert"
            className="text-caption font-medium text-destructive"
          >
            {t("errors.invalid_email")}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="waitlist-consent" className="flex items-start gap-3 text-caption">
          <input
            id="waitlist-consent"
            name="consent"
            type="checkbox"
            value="true"
            required
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            aria-invalid={consentError || undefined}
            aria-describedby={consentError ? "waitlist-consent-error" : undefined}
            className="mt-1 size-4 shrink-0 accent-primary"
          />
          <span>{t("form.consentLabel")}</span>
        </label>
        {consentError ? (
          <p
            id="waitlist-consent-error"
            role="alert"
            className="text-caption font-medium text-destructive"
          >
            {t("errors.consent_required")}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-border bg-muted px-4 py-3 text-caption text-foreground"
        >
          {t(`errors.${formError}`)}
        </p>
      ) : null}

      {state.status === "success" ? (
        <p
          role="status"
          className="rounded-lg border border-border bg-accent px-4 py-3 text-caption text-accent-foreground"
        >
          {t("success")}
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-11 w-full px-5 text-[length:var(--text-body)] sm:w-auto sm:self-start"
        >
          {isPending ? t("form.submitting") : t("form.submit")}
        </Button>
        <p className="text-caption text-muted-foreground">{t("privacyNote")}</p>
      </div>
    </form>
  );
}
