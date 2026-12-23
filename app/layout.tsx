import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./styles.css";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/Cart";
import { ConsentBanner } from "@/components/ConsentBanner";
import { JsonLd } from "@/components/JsonLd";
import { Tracking } from "@/components/Tracking";
import { INDEXABLE, SITE_URL, siteLd } from "@/lib/seo";
import { getBusiness, getConcerns, getOffer } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap", weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "evenly | Supplements for Sleep, Period Cramps & Bloating", template: "%s – evenly" },
  description:
    "Supplements for sleep, period comfort, bloating and stress, made for women. Buy 2, get 1 free. 30-day money-back guarantee on your first order.",
  alternates: { canonical: "./" }, // each page is its own canonical URL, on www.evenlylife.com
  robots: INDEXABLE ? { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } : { index: false, follow: false },
  openGraph: {
    siteName: "evenly",
    type: "website",
    url: "./",
    locale: "en_US",
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "evenly formulas (packaging render)" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const business = getBusiness();
  const nav = [
    ...getConcerns(true).map((c) => ({ label: c.menu_label, href: `/product-category/${c.slug}/` })),
    { label: "Journal", href: "/journal/" },
  ];
  return (
    <html lang="en" className={jakarta.variable} data-scroll-behavior="smooth">
      <body>
        <CartProvider offer={getOffer().enabled}>
          <Header nav={nav} announcement={String(business.announcement)} />
          {children}
          <Footer />
          <CartDrawer freeShipMin={Number(business.free_ship_min)} />
          <ConsentBanner />
        </CartProvider>
        <Tracking clarityId={String(business.clarity_id ?? "")} />
        <JsonLd data={siteLd()} />
      </body>
    </html>
  );
}
