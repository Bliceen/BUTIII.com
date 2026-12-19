import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: { formats: ["image/avif", "image/webp"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    // Frames, fonts and brand crops are content-addressed by build; cache hard.
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    // Baseline hardening for every response. No script/style CSP: Next streams inline scripts and
    // the page carries JSON-LD, so a nonce-free CSP would either break hydration or be "unsafe-inline"
    // anyway. These directives are the ones that cost nothing and still close real doors.
    const security = [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      {
        key: "Content-Security-Policy",
        value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
      },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
      },
    ];
    // Only the real domain may be indexed: preview and *.vercel.app copies say noindex, so search
    // engines never list a duplicate of butiii.com (or a half-finished preview).
    return [
      { source: "/:path*", headers: security },
      {
        source: "/:path*",
        missing: [{ type: "host", value: "(www\\.)?butiii\\.com" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      { source: "/sequences/:path*", headers: immutable },
      { source: "/fonts/:path*", headers: immutable },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
    ];
  },
};

export default withNextIntl(nextConfig);
