import type { NextConfig } from "next";
import { withPostHogConfig } from "@posthog/nextjs-config";

const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com"
      }
    ]
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // PostHog reverse proxy
  async rewrites() {
    if (!posthogHost?.startsWith("http")) return [];
    const assetHost = posthogHost.replace(".i.posthog.com", "-assets.i.posthog.com");
    return [
      { source: "/ingest/static/:path*", destination: `${assetHost}/static/:path*` },
      { source: "/ingest/array/:path*", destination: `${assetHost}/array/:path*` },
      { source: "/ingest/:path*", destination: `${posthogHost}/:path*` },
    ];
  },
  // Required for PostHog's trailing-slash API requests
  skipTrailingSlashRedirect: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Uploads source maps to PostHog Error Tracking on production builds. The host and
// login come from posthog.json and hog; builds without POSTHOG_PROJECT_ID skip it.
export default withPostHogConfig(nextConfig, {
  projectId: process.env.POSTHOG_PROJECT_ID,
  sourcemaps: {
    enabled: Boolean(process.env.POSTHOG_PROJECT_ID),
  },
});
