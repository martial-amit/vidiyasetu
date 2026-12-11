import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

function clerkFrontendOrigin(publishableKey: string | undefined): string | undefined {
  const encoded = publishableKey?.match(/^pk_(?:test|live)_([A-Za-z0-9+/_-]+={0,2})$/)?.[1];
  if (!encoded) return undefined;

  const frontend = Buffer.from(encoded, "base64").toString("utf8");
  const hostname = frontend.match(/^((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]+)\$/i)?.[1];
  return hostname ? `https://${hostname.toLowerCase()}` : undefined;
}

const clerkOrigin = clerkFrontendOrigin(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
const clerkProtection = "https://*.protect.clerk.com";
const clerkChallenge = "https://challenges.cloudflare.com";
const clerkImages = "https://img.clerk.com";

/**
 * Content Security Policy.
 *
 * - `'unsafe-inline'` is required for Next.js streaming + Tailwind utilities
 *   that emit inline <style>. Tighten further with nonces if you ever need
 *   AAA-grade CSP.
 * - Razorpay checkout iframes need `frame-src` + `connect-src` to api.razorpay.com.
 * - AiSensy is server-side only, no CSP needed.
 */
const csp = [
  "default-src 'self'",
  ["script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://*.posthog.com https://*.sentry.io", ...(clerkOrigin ? [clerkOrigin, clerkChallenge, clerkProtection] : [])].join(" "),
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  ["img-src 'self' data: blob: https://api.dicebear.com https://images.unsplash.com https://avatar.vercel.sh https://*.googleusercontent.com", ...(clerkOrigin ? [clerkImages] : [])].join(" "),
  "font-src 'self' https://fonts.gstatic.com data:",
  ["connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://*.supabase.co https://*.posthog.com https://*.sentry.io https://api.dicebear.com", ...(clerkOrigin ? [clerkOrigin, `${clerkProtection}:*`, clerkImages, "https://clerk-telemetry.com", "https://*.clerk-telemetry.com"] : [])].join(" "),
  ["frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com", ...(clerkOrigin ? [clerkChallenge, clerkProtection] : [])].join(" "),
  ...(clerkOrigin ? ["worker-src 'self' blob:"] : []),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(self), interest-cohort=()",
  },
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Strip console.* in prod builds (keeps console.error for real bugs).
  compiler: isProd ? { removeConsole: { exclude: ["error", "warn"] } } : undefined,
  // Prisma + @react-pdf both ship native binaries that Webpack tries (and
  // fails) to bundle inside the serverless function. Marking them external
  // makes Vercel deploy them as-is — fixes "Cannot find module" + corrupt
  // PDF bytes at runtime.
  serverExternalPackages: ["@prisma/client", "@react-pdf/renderer", "razorpay"],
  // The single biggest dev-mode + bundle-size win for this codebase.
  // - lucide-react: 1000+ icon barrel; per-icon tree-shake makes route compiles much faster
  // - framer-motion: 99 callsites; pulls only the used motion features
  // - @tanstack/react-query, date-fns, recharts: same story, big barrels
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "@tanstack/react-query",
      "date-fns",
      "recharts",
      "@radix-ui/react-icons",
    ],
    // Keep dynamic Server Component results in the Router Cache for 60s, static
    // for 5 min — makes back/forward and re-navigation feel instant.
    staleTimes: { dynamic: 60, static: 300 },
  },
  // Hold compiled pages in memory longer in dev so re-visiting a route doesn't
  // recompile from scratch.
  onDemandEntries: {
    maxInactiveAge: 1000 * 60 * 5,
    pagesBufferLength: 8,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "avatar.vercel.sh" },
      { protocol: "https", hostname: "api.dicebear.com" },
    ],
    minimumCacheTTL: 60 * 60 * 24,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/api/(.*)",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
    ];
  },
  async redirects() {
    return [
      // Old flat paths from earlier iteration → role-namespaced.
      { source: "/teacher/:path*", destination: "/dashboard/teacher/:path*", permanent: true },
      { source: "/parent/:path*", destination: "/dashboard/parent/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
