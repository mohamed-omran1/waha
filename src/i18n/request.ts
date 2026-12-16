import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type AppLocale } from "./routing";

const loadMessages: Record<AppLocale, () => Promise<Record<string, unknown>>> = {
  en: () => import("../../messages/en.json").then((module) => module.default),
  ar: () => import("../../messages/ar.json").then((module) => module.default),
};

export default getRequestConfig(async () => {
  const requestedLocale = await rootParams.locale();

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound();
  }

  return {
    locale: requestedLocale,
    messages: await loadMessages[requestedLocale](),
  };
});
