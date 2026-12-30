import type { NextConfig } from "next";

/**
 * Security headers on every response. The browser features the site never
 * uses (camera, microphone, location, payments, USB) are switched off for
 * it and anything it embeds, and other sites get only the origin as the
 * referrer, never the page address.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Old browsers' version of CSP frame-ancestors below.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

/**
 * Content Security Policy for the pages (API routes set their own: the
 * media route sandboxes uploads). Only rules that can't block anything the
 * site loads: no plugins, no <base> pointing elsewhere, forms post to this
 * site only (the server actions), and no other site may show these pages
 * in a frame. Scripts, styles, images and films are not restricted: the
 * measurement tools, the films on storage and later embeds keep working
 * without a list to maintain. If script-src, connect-src or default-src is
 * ever added, allow https://dblscanner.com in script-src and connect-src:
 * the DBLScanner tag (src/app/[locale]/layout.tsx) loads from there and
 * posts its hits there.
 */
const contentSecurityPolicy = [
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Next.js's dev server blocks cross-origin requests to dev-only
  // assets/endpoints (including the HMR WebSocket) by default, accepting
  // only "localhost". Accessing the dev server via the machine's LAN IP
  // otherwise leaves the page permanently un-hydrated (the HMR socket
  // connection that `hydrate()` sets up never opens), which looks like
  // "only the header/footer render" since everything client-animated
  // stays at its server-rendered initial (invisible) state. Harmless in
  // production — `next build`/`next start` don't run this dev-only check.
  // The wildcard covers whichever address the router gives this machine.
  allowedDevOrigins: ["192.168.1.*"],
  experimental: {
    serverActions: {
      // Default is 1MB; admin image uploads go up to 5MB (projects) plus
      // multipart overhead, capped server-side at 10MB in `uploadImageAction`.
      bodySizeLimit: "12mb",
    },
    // The client router predicts the shape of routes it hasn't fetched yet
    // from ones it has. With this proxy the prediction is wrong: /de and
    // /sv match the [locale] segment directly, so the router learns that
    // "/<anything>" is a locale's homepage, while English is unprefixed and
    // rewritten to /en. A link like /contact?services=branding was then
    // prefetched as the homepage of a "contact" locale and 404'd. With
    // prediction off, the router asks the server for unknown routes.
    optimisticRouting: false,
    // The stylesheet arrives inside the HTML instead of as a second,
    // render-blocking request (about half a second on a slow phone
    // connection). The Tailwind CSS is small enough to carry on each page.
    // Production builds only.
    inlineCss: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Remote CMS/Storage hosts (e.g. Supabase Storage) get added here later.
    remotePatterns: [],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/((?!api/).*)",
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
