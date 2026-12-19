import "server-only";

import enMessages from "../../../messages/en.json";
import arMessages from "../../../messages/ar.json";
import type { AppLocale } from "@/i18n/routing";

/**
 * Optional Resend confirmation email. Delivery is disabled when
 * RESEND_API_KEY is absent; in non-production the confirmation link is
 * logged for local testing. No tracking pixels, no click redirects, no PII
 * in logs.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";

type EmailCopy = {
  subject: string;
  heading: string;
  body: string;
  button: string;
  fallback: string;
  ignore: string;
};

function copyFor(locale: AppLocale): EmailCopy {
  const messages = locale === "ar" ? arMessages : enMessages;
  return messages.waitlistEmail;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildConfirmationEmail({
  confirmUrl,
  locale,
}: {
  confirmUrl: string;
  locale: AppLocale;
}): { subject: string; html: string } {
  const selected = copyFor(locale);
  const english = copyFor("en");
  const arabic = copyFor("ar");
  const safeUrl = escapeHtml(confirmUrl);

  const html = [
    "<!doctype html>",
    '<html lang="en" dir="ltr">',
    "<body>",
    '<div style="font-family: sans-serif; line-height: 1.6; color: #071a17; background: #fbf8f2; padding: 24px;">',
    '<section lang="en" dir="ltr" style="max-width: 560px; margin: 0 auto 24px;">',
    `<h1>${escapeHtml(english.heading)}</h1>`,
    `<p>${escapeHtml(english.body)}</p>`,
    `<p><a href="${safeUrl}" style="display: inline-block; padding: 12px 18px; background: #10352e; color: #fbf8f2; border-radius: 8px; text-decoration: none;">${escapeHtml(english.button)}</a></p>`,
    `<p>${escapeHtml(english.fallback)}<br><a href="${safeUrl}">${safeUrl}</a></p>`,
    `<p>${escapeHtml(english.ignore)}</p>`,
    "</section>",
    '<section lang="ar" dir="rtl" style="max-width: 560px; margin: 0 auto;">',
    `<h1>${escapeHtml(arabic.heading)}</h1>`,
    `<p>${escapeHtml(arabic.body)}</p>`,
    `<p><a href="${safeUrl}" style="display: inline-block; padding: 12px 18px; background: #10352e; color: #fbf8f2; border-radius: 8px; text-decoration: none;">${escapeHtml(arabic.button)}</a></p>`,
    `<p>${escapeHtml(arabic.fallback)}<br><a href="${safeUrl}">${safeUrl}</a></p>`,
    `<p>${escapeHtml(arabic.ignore)}</p>`,
    "</section>",
    "</div>",
    "</body>",
    "</html>",
  ].join("");

  return { subject: selected.subject, html };
}

export async function sendWaitlistConfirmation({
  email,
  confirmUrl,
  locale,
}: {
  email: string;
  confirmUrl: string;
  locale: AppLocale;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[waitlist] Confirmation link (development only): ${confirmUrl}`);
    } else {
      console.error("[waitlist] RESEND_API_KEY is not configured; confirmation email skipped.");
    }
    return false;
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim();

  if (!from) {
    console.error("[waitlist] RESEND_FROM_EMAIL is not configured.");
    return false;
  }

  const { subject, html } = buildConfirmationEmail({ confirmUrl, locale });
  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject,
      html,
    }),
  });

  if (!response.ok) {
    console.error("[waitlist] Confirmation email request failed.");
    return false;
  }

  return true;
}
