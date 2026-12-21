import type { NextConfig } from "next";
import { withNoTransformCacheControl } from "./src/lib/cache-control";

const nextConfig: NextConfig = {
  output: "standalone",
  agentRules: false,
  skipTrailingSlashRedirect: true,
  transpilePackages: ["react-cursor-calendar"],
  serverExternalPackages: ["@resvg/resvg-js"],
  // Browser maps are generated for PostHog upload, then deleted before runtime.
  productionBrowserSourceMaps: true,
  async headers() {
    return [
      {
        // Document routes only. Hashed /_next/static assets keep their own cache headers.
        source: "/((?!_next/static|_next/image|ingest/).*)",
        headers: [
          {
            key: "Cache-Control",
            value: withNoTransformCacheControl(),
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://eu-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://eu-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://eu.i.posthog.com/:path*",
      },
    ];
  },
};

export default nextConfig;
