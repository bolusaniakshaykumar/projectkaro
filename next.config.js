/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output is required by the OpenNext Cloudflare bundler;
  // keep it off everywhere else so Vercel builds behave exactly as before.
  ...(process.env.WORKERS_CI === "1" ? { output: "standalone" } : {}),
  reactStrictMode: true,
  // worker-mailer imports the Workers-only "cloudflare:sockets"; leave it for the Workers bundler.
  webpack: (config, { isServer }) => {
    if (isServer) {
      const prev = config.externals || [];
      config.externals = [...(Array.isArray(prev) ? prev : [prev]), ({ request }, cb) => (request && request.startsWith("cloudflare:") ? cb(null, "module " + request) : cb())];
    }
    return config;
  },
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // No remote image sources: everything is served from /public (smaller attack surface).
    remotePatterns: [],
    dangerouslyAllowSVG: false,
  },
  async headers() {
    const base = [
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
    ];
    const locked = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
      { key: "Cache-Control", value: "private, no-store" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    return [
      { source: "/:path*", headers: base },
      { source: "/admin/:path*", headers: [...locked, { key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/admin", headers: [...locked, { key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/api/admin/:path*", headers: locked },
      // Payment pages: never framed, never cached, link ID not leaked in Referer.
      { source: "/pay/:path*", headers: [...locked, { key: "Referrer-Policy", value: "no-referrer" }] },
      {
        // Long-lived immutable cache for versioned/static site assets
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // One host for search engines: www.projectkaro.com -> projectkaro.com (same path).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.projectkaro.com" }],
        destination: "https://projectkaro.com/:path*",
        permanent: true,
      },
      {
        source: "/emailonly",
        destination: "/admin/emails",
        permanent: false,
      },
      {
        // Crawlers guess this Next.js metadata URL; point it at the real social image.
        source: "/opengraph-image",
        destination: "/og-image.png",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/start-a-project",
        permanent: true,
      },
      {
        source: "/projects",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/projects/:path*",
        destination: "/services/:path*",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;

// Local `next dev` Cloudflare emulation only; never runs in production builds
// (Vercel, Cloudflare) so it cannot interfere with them.
if (process.env.NODE_ENV !== "production") {
  import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
}
