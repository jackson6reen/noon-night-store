import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";
import { getConcerns, getDocs, getProducts } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/shop/", "/journal/"].map((p) => ({ url: abs(p) })),
    ...getConcerns(true).map((c) => ({ url: abs(`/product-category/${c.slug}/`) })),
    ...getProducts().map((p) => ({ url: abs(`/product/${p.slug}/`) })),
    ...getDocs().filter((d) => d.slug !== "home").map((d) => ({ url: abs(`/${d.slug}/`), ...(d.date && { lastModified: d.date }) })),
  ];
}
