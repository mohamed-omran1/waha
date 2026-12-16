import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The repo root AGENTS.md is the project spec; do not let the CLI edit it.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
