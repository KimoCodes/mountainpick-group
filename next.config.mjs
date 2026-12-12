/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

// Production-only so development tooling (HMR, eval) is not blocked.
// 'unsafe-inline' is required for Next's inline bootstrap scripts without a nonce setup.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(isProd ? [{ key: "Content-Security-Policy", value: csp }] : []),
];

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
  experimental: {
    // Upload forms (8 images x 5 MB + 5 documents x 10 MB = 90 MB worst case;
    // lib/uploads.ts enforces the per-form counts that keep us under this).
    serverActions: { bodySizeLimit: "100mb" },
  },
  async rewrites() {
    // Legacy browsers request /favicon.ico directly; the site ships an SVG icon.
    return [{ source: "/favicon.ico", destination: "/icon.svg" }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};
export default nextConfig;
