import type { NextConfig } from "next";
import { SITE } from "./lib/links";

const { BUILD_ID, CSP_SCRIPTS, CSP_STYLES } = process.env; // from scripts/build.mjs, so `next dev` runs without a policy

const csp = [
  "default-src 'self'",
  `script-src 'self' ${CSP_SCRIPTS}`,
  `style-src 'self' ${CSP_STYLES}`,
  "style-src-attr 'unsafe-inline'", // the tilt and place of the papers are style attributes
  "img-src 'self' data:", // data: is the folder outline
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'none'",
  "worker-src 'none'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'", // the request form is never sent anywhere
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const headers = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "accelerometer=(), bluetooth=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), serial=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Access-Control-Allow-Origin": SITE, // Vercel sends * for static files
};

const list = (all: Record<string, string>) => Object.entries(all).map(([key, value]) => ({ key, value }));

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  generateBuildId: () => BUILD_ID ?? null,
  images: { formats: ["image/avif", "image/webp"], localPatterns: [{ pathname: "/_next/static/**", search: "" }] },
  // Vercel's own address would be a second copy of the site in search results.
  redirects: async () => [
    { source: "/:path*", has: [{ type: "host", value: "satyamnirala.vercel.app" }], destination: `${SITE}/:path*`, permanent: true },
  ],
  headers: async () => [
    { source: "/:path*", headers: list(headers) },
    { source: "/opengraph-image.jpg", headers: list({ "Cross-Origin-Resource-Policy": "cross-origin" }) }, // link previews show it
    ...(CSP_SCRIPTS ? [{ source: "/((?!_next/).*)", headers: list({ "Content-Security-Policy": csp }) }] : []),
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
