/**
 * Public site origin used for canonical URLs, sitemap, robots, Open Graph
 * metadata, and confirmation links in email.
 *
 * NEXT_PUBLIC_SITE_URL is trimmed and reduced to its origin. Local
 * development and tests may omit it; production builds and servers must set
 * it explicitly.
 */

export const LOCAL_SITE_URL = "http://localhost:3000";

export function normalizeSiteUrl(value: string): string {
  const trimmed = value.trim();

  if (!trimmed) {
    throw new Error("NEXT_PUBLIC_SITE_URL is empty.");
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid absolute URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use http or https.");
  }

  return url.origin;
}

export function getSiteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (value) {
    return normalizeSiteUrl(value);
  }

  if (process.env.NODE_ENV !== "production") {
    return LOCAL_SITE_URL;
  }

  throw new Error("NEXT_PUBLIC_SITE_URL is required in production.");
}
