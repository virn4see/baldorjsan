import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @catbyte/kit is TypeScript source without a build step.
  transpilePackages: ["@catbyte/kit"],
  // Keeps `next dev` from writing an AGENTS.md here.
  agentRules: false,
  // Lets tooling open the dev server as 127.0.0.1 as well as localhost (dev only).
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
  // the admin panel sends each photo in two sizes, already made smaller in the browser
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
    // development only: no "navigation may not be instant" overlay on pages that did not ask for that check
    instantInsights: { validationLevel: "manual-warning" },
  },
  // nobody may show the admin panel inside another site
  headers: async () => [{ source: "/admin/:path*", headers: [{ key: "X-Frame-Options", value: "DENY" }, { key: "Referrer-Policy", value: "same-origin" }] }],
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
