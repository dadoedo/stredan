import type { NextConfig } from "next";
import { withNoTransformCacheControl } from "./src/lib/cache-control";

const nextConfig: NextConfig = {
  output: "standalone",
  agentRules: false,
  // PostHog /ingest/ rewrites need trailing slashes preserved. Public pages
  // are canonicalized with a 308 in middleware instead.
  skipTrailingSlashRedirect: true,
  // Keep generateMetadata output in <head> for every client with a User-Agent.
  htmlLimitedBots: /.*/,
  transpilePackages: ["react-cursor-calendar"],
  serverExternalPackages: ["@resvg/resvg-js"],
  // Browser maps are generated for PostHog upload, then deleted before runtime.
  productionBrowserSourceMaps: true,
  async headers() {
    const documentCache = [
      {
        key: "Cache-Control",
        value: withNoTransformCacheControl(),
      },
    ];
    return [
      {
        source: "/",
        headers: documentCache,
      },
      {
        // HTML documents only. Leave API, metadata, and public files on their own cache policy.
        source:
          "/:path((?!api/|_next/|ingest/)(?!.*\\.[a-zA-Z0-9]+$).*)",
        headers: documentCache,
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
