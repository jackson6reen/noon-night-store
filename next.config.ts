import type { NextConfig } from "next";
import business from "./content/business.json";

/** Previous product URLs (prototype and pre-rebrand) → current EVENLY URLs. */
const MOVED: Record<string, string> = {
  // Noon Night prototype (/products/...)
  "/products/noon-digest": "evenly-digest-digestive-enzymes",
  "/products/noon-flora": "evenly-flora-probiotic-40-billion",
  "/products/noon-steady": "evenly-calm-ashwagandha",
  "/products/night-calm": "evenly-unwind-magnesium-glycinate",
  "/products/night-deep-rest": "evenly-sleep-low-dose-sleep-formula",
  "/products/night-restore": "evenly-restore-l-glutamine",
  "/products/the-24-hour-reset": "the-full-reset",
  "/reset": "the-full-reset",
  // Noon Night URLs (/product/...)
  "/product/night-calm-magnesium-glycinate": "evenly-unwind-magnesium-glycinate",
  "/product/night-deep-rest-sleep-gummies": "evenly-sleep-low-dose-sleep-formula",
  "/product/cycle-ease-womens-balance": "evenly-cycle-womens-balance",
  "/product/noon-digest-digestive-enzymes": "evenly-digest-digestive-enzymes",
  "/product/noon-flora-probiotic-40-billion": "evenly-flora-probiotic-40-billion",
  "/product/night-restore-l-glutamine": "evenly-restore-l-glutamine",
  "/product/noon-steady-ashwagandha": "evenly-calm-ashwagandha",
  "/product/cycle-comfort-kit": "the-cycle-kit",
  "/product/the-night-reset": "the-sleep-stack",
  "/product/calm-gut-bundle": "the-gut-reset",
  "/product/the-24-hour-reset": "the-full-reset",
};

/** Clarity's hosts are allowed only once a project ID is set in content/business.json. */
const clarity = business.clarity_id ? " https://*.clarity.ms https://c.bing.com" : "";
const dev = process.env.NODE_ENV === "development";

/** The browser may only load code from this site and only send data to the hosts listed here. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${clarity}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data:${clarity}`,
  "font-src 'self'",
  `connect-src 'self' https://bhhnjh-ua.myshopify.com${clarity}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
  async redirects() {
    return [
      // One public address, so Google never sees two copies of the site.
      { source: "/:path*", has: [{ type: "host", value: "noon-night-store.vercel.app" }], destination: "https://www.evenlylife.com/:path*", permanent: true },
      ...Object.entries(MOVED).map(([source, slug]) => ({ source, destination: `/product/${slug}/`, permanent: true })),
    ];
  },
};

export default nextConfig;
