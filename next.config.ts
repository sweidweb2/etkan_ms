import type { NextConfig } from "next";

/** ISR marketing HTML — align with `app/(public)/layout` revalidate=600. */
const PUBLIC_MARKETING_CACHE_CONTROL =
  "public, s-maxage=600, stale-while-revalidate=86400";

const nextConfig: NextConfig = {
  output: "standalone",
  // jsdom (via isomorphic-dompurify) must stay external for server sanitization.
  serverExternalPackages: ["isomorphic-dompurify", "jsdom"],
  // Project guidance lives in `.cursor/rules` — skip Next's auto AGENTS.md.
  agentRules: false,
  // Playwright / Docker often hit http://127.0.0.1:3000 while `next dev`
  // advertises localhost — without this, Next blocks /_next/* and client
  // components never hydrate (login E2E hangs on data-hydrated).
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  images: {
    // Next 16 refuses to optimize remote images whose host resolves to a
    // private IP. On the VPS, compose maps api.etkan.org / prod-api.etkan.org
    // to host-gateway (private), and local dev uses 127.0.0.1:54321, so every
    // Supabase Storage image (projects, gallery, blogs) 400'd in /_next/image
    // and cards fell back to the placeholder. Safe here because remotePatterns
    // below only allow our own Storage hosts/paths.
    dangerouslyAllowLocalIP: true,
    // Default is [75] only; PublicCoverImage requests q=70 for priority images.
    qualities: [70, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "media.istockphoto.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "api.etkan.org",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "prod-api.etkan.org",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "54321",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "54321",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    const marketingPaths = [
      "/",
      "/about",
      "/blogs",
      "/blogs/:path*",
      "/careers",
      "/careers/:path*",
      "/gallery",
      "/projects",
      "/register",
      "/maintenance",
    ];

    return [
      {
        // Clickjacking: block embedding in foreign iframes app-wide.
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ],
      },
      ...marketingPaths.map((source) => ({
        source,
        headers: [
          {
            key: "Cache-Control",
            value: PUBLIC_MARKETING_CACHE_CONTROL,
          },
        ],
      })),
    ];
  },
  experimental: {
    agentUpgrade: "security",
    staleTimes: {
      dynamic: 0,
      static: 300,
    },
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
};

export default nextConfig;
