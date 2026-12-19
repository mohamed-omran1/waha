import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The repo root AGENTS.md is the project spec; do not let the CLI edit it.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  // OG images read their static TTF copies from public/fonts/og at runtime.
  outputFileTracingIncludes: {
    "/api/og/[locale]": ["./public/fonts/og/**/*"],
  },
};

export default withNextIntl(nextConfig);
