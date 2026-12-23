import type { MetadataRoute } from "next";
import { abs, INDEXABLE } from "@/lib/seo";

/** Search engines and AI assistants are both welcome on the live site. */
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: abs("/sitemap.xml") };
}
