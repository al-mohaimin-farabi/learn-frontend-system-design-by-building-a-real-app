import type { NextConfig } from "next";

import { securityHeaders } from "./lib/security-headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        // Every page, file and API answer.
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // The service worker file itself must never be served from an old copy,
        // or visitors would never receive a new version of it.
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
      {
        // These pictures keep the same address if they change, so they can't be kept for
        // a year. A day is reused without asking. For the following week the old one is
        // still shown at once while the browser fetches the new one in the background.
        // (Next.js already marks its own hashed files "immutable", for a year.)
        // The app icons (step 5.2) are files of the same kind, so they follow the same rule.
        source: "/:folder(images|icons)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  turbopack: {
    // This folder is the whole project, even when it sits inside another one.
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
