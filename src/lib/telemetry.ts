import type { AppLocale } from "@/i18n/routing";

/**
 * Typed telemetry facade. Phase 0 ships no analytics SDK, no network calls,
 * and no personal data. Events only carry the active locale.
 */

export type TelemetryEvent = "landing_view" | "demo_started" | "demo_seed_planted";

export type TelemetryProperties = {
  locale: AppLocale;
};

export function track(event: TelemetryEvent, properties: TelemetryProperties): void {
  // Intentionally inert until a privacy-reviewed analytics integration exists.
  void event;
  void properties;
}
