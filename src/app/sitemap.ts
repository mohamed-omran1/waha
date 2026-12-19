import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site";

const PUBLIC_PATHS = ["", "/legal/privacy", "/legal/terms"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return routing.locales.flatMap((locale) =>
    PUBLIC_PATHS.map((publicPath) => {
      const languages: Record<string, string> = {};
      for (const alternate of routing.locales) {
        languages[alternate] = `${siteUrl}/${alternate}${publicPath}`;
      }
      languages["x-default"] = `${siteUrl}/${routing.defaultLocale}${publicPath}`;

      return {
        url: `${siteUrl}/${locale}${publicPath}`,
        alternates: { languages },
      };
    }),
  );
}
