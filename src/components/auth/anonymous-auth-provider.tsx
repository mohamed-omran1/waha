"use client";

import { useEffect } from "react";
import type { AppLocale } from "@/i18n/routing";
import { ensureAnonymousSession } from "@/lib/supabase/anonymous";
import { createClient } from "@/lib/supabase/client";

/**
 * Creates a cookie-backed anonymous session in the background on first visit.
 * Renders nothing so there is no signup wall or layout shift.
 */
export function AnonymousAuthProvider({ locale }: { locale: AppLocale }) {
  useEffect(() => {
    let active = true;

    try {
      const supabase = createClient();
      ensureAnonymousSession(supabase, locale).catch((error: unknown) => {
        if (active) {
          console.error("Anonymous auth bootstrap failed", error);
        }
      });
    } catch (error) {
      console.error("Anonymous auth bootstrap failed", error);
    }

    return () => {
      active = false;
    };
  }, [locale]);

  return null;
}
