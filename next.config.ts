import type { NextConfig } from "next";

const supabaseHost = (() => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Public pages opt into ISR per route via `export const revalidate`.
  // Cache Components would require `"use cache"` everywhere and is not used in this phase.
  cacheComponents: false,
  experimental: {
    // Server Actions default to a 1 MB request body, which rejects normal
    // phone photos before the avatar/resume actions can validate them.
    // The largest form accepts a 10 MiB PDF; allow multipart overhead too.
    serverActions: {
      bodySizeLimit: "11mb",
    },
  },
  // Next 16 builds with Turbopack by default; Tailwind 4 needs its loader here.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/**",
          },
        ]
      : [],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
