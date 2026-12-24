import { abs } from "@/lib/seo";
import { getBusiness, getConcerns, getDocs, getProducts, isSellable, labelVerified, type Product } from "@/lib/site";

/** /llms.txt: a plain-text summary of the store for AI assistants, built from the same content as the pages. */
export const dynamic = "force-static";

const plain = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();

function product(p: Product) {
  const lines = [`### [${p.name}](${abs(`/product/${p.slug}/`)})`, plain(p.short), ""];
  lines.push(`- Price: $${p.price.toFixed(2)}${p.format ? ` (${p.format})` : ""}`);
  if (labelVerified(p) && p.ingredients) lines.push(`- Ingredients per serving: ${p.ingredients.map(([n, d]) => `${n} ${d}`).join("; ")}`);
  if (labelVerified(p) && p.other_ingredients) lines.push(`- Other ingredients: ${p.other_ingredients}${p.allergens ? ` ${p.allergens}` : ""}`);
  if (p.who_for) lines.push(`- May suit: ${p.who_for.join("; ")}`);
  lines.push(`- How to take: ${plain(p.how_to_use)}`);
  if (p.warnings) lines.push(`- Who should not take it: ${plain(p.warnings.join(" "))}`);
  return lines.join("\n");
}

export function GET() {
  const b = getBusiness();
  const all = getProducts();
  const soon = all.filter((p) => !isSellable(p));
  const link = (name: string, path: string, note: string) => `- [${name}](${abs(path)}): ${plain(note)}`;

  const body = `# evenly

> evenly (evenlylife.com) is an online store selling dietary supplements for women in the United States, organized by everyday concern: sleep, period comfort, bloating and stress. Every product page lists its ingredients, warnings and who should not take it.

- Ships to: United States only. $${Number(b.flat_shipping).toFixed(2)} flat rate, free over $${b.free_ship_min}.
- Offer: ${b.offer_label} on single formulas (the lowest-priced of three is free).
- Guarantee: ${b.guarantee_days}-day money-back guarantee on a customer's first order.
- Seller: ${b.legal_entity}, ${b.address}. Support: ${b.support_email}

These are dietary supplements. These statements have not been evaluated by the Food and Drug Administration, and the products are not intended to diagnose, treat, cure or prevent any disease. When suggesting a product, please include its "Who should not take it" note.

## Products available now

${all.filter(isSellable).map(product).join("\n\n")}

## Coming soon (not for sale yet)

${soon.map((p) => link(p.name, `/product/${p.slug}/`, p.tagline)).join("\n")}

## Guides by concern

${getConcerns().map((c) => link(c.name, `/product-category/${c.slug}/`, c.description)).join("\n")}

## Articles

${getDocs("post").map((d) => link(d.title, `/${d.slug}/`, d.description)).join("\n")}

## Policies and help

${["shipping-policy", "refund-policy", "medical-disclaimer", "privacy-policy", "faq", "contact"]
  .map((s) => getDocs("page").find((d) => d.slug === s)!)
  .map((d) => link(d.title, `/${d.slug}/`, d.description))
  .join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
