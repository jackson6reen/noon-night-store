import { getBusiness, img, type ContentDoc, type Product } from "./site";

export const SITE_URL = "https://www.evenlylife.com";
/** Only the production deployment is open to search engines; previews stay out of Google. */
export const INDEXABLE = process.env.VERCEL_ENV === "production";

export const abs = (path: string) => `${SITE_URL}${path}`;
const ORG_ID = `${SITE_URL}/#organization`;

export function siteLd() {
  const b = getBusiness();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": ORG_ID,
        name: "evenly",
        legalName: b.legal_entity,
        url: SITE_URL,
        logo: abs("/icon.png"),
        email: b.support_email,
        description: "Supplements for women, covering sleep, period comfort, bloating and stress.",
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: b.support_email, availableLanguage: "English" },
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "evenly", url: SITE_URL, publisher: { "@id": ORG_ID }, inLanguage: "en-US" },
    ],
  };
}

export function breadcrumbLd(items: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

export function productLd(p: Product, sellable: boolean) {
  const b = getBusiness();
  const url = abs(`/product/${p.slug}/`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    url,
    image: abs(img(p.image)),
    description: p.short.replace(/\*/g, ""),
    brand: { "@type": "Brand", name: "evenly" },
    // Products that can't be bought yet carry no offer.
    ...(sellable && {
      offers: {
        "@type": "Offer",
        url,
        price: p.price.toFixed(2),
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": ORG_ID },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: p.price >= Number(b.free_ship_min) ? 0 : b.flat_shipping, currency: "USD" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 5, unitCode: "DAY" },
            transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 4, unitCode: "DAY" },
          },
        },
        hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", merchantReturnLink: abs("/refund-policy/") },
      },
    }),
  };
}

export function articleLd(d: ContentDoc, image: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: d.title,
    description: d.description,
    image: abs(image),
    datePublished: d.date,
    dateModified: d.date,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: abs(`/${d.slug}/`),
    inLanguage: "en-US",
  };
}
