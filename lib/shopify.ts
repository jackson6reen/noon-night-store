/**
 * Checkout hand-off. The shopper's browser talks straight to Shopify's public Storefront API,
 * so this site has no server code, no secret keys, and never sees or stores customer details.
 * Products are matched by SKU: SKUs in Shopify must match content/products.json.
 */
const ENDPOINT = "https://bhhnjh-ua.myshopify.com/api/2026-10/graphql.json";
const CHECKOUT_HOST = "bhhnjh-ua.myshopify.com";

async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Shopify responded ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (!json.data || json.errors?.length) throw new Error(json.errors?.[0]?.message ?? "Empty response");
  return json.data;
}

/** SKUs that Shopify can't sell right now. */
export class UnavailableError extends Error {
  constructor(public skus: string[]) {
    super("Some items are not available right now.");
  }
}

type Variant = { id: string; sku: string | null; availableForSale: boolean };

/** Creates a Shopify cart and returns its hosted checkout URL. */
export async function createCheckout(items: { sku: string; qty: number }[]): Promise<string> {
  const { products } = await storefront<{ products: { nodes: { variants: { nodes: Variant[] } }[] } }>(
    `{ products(first: 100) { nodes { variants(first: 10) { nodes { id sku availableForSale } } } } }`,
  );
  const bySku = new Map(products.nodes.flatMap((p) => p.variants.nodes).map((v) => [v.sku, v]));
  const missing = items.filter((i) => !bySku.get(i.sku)?.availableForSale).map((i) => i.sku);
  if (missing.length) throw new UnavailableError(missing);

  const { cartCreate } = await storefront<{ cartCreate: { cart: { checkoutUrl: string } | null; userErrors: { message: string }[] } }>(
    `mutation ($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
    { input: { lines: items.map((i) => ({ merchandiseId: bySku.get(i.sku)!.id, quantity: i.qty })), buyerIdentity: { countryCode: "US" } } },
  );
  const url = cartCreate.cart?.checkoutUrl;
  if (!url || new URL(url).hostname !== CHECKOUT_HOST) throw new Error(cartCreate.userErrors[0]?.message ?? "Could not create the cart.");
  return url;
}
