# evenly

Online store for [evenlylife.com](https://www.evenlylife.com): supplements for women in the US.

Static Next.js site on Vercel → Shopify hosted checkout → Supliful fulfillment.
There is no server code and no secret key in this repo. The shopper's browser creates the cart directly with Shopify.

## How to make a change

| Change | Edit |
|---|---|
| Product name, price, copy, ingredients, warnings | `content/products.json` (SKU and price must match Shopify) |
| New journal article | add a file to `content/posts/` (copy an existing one, set `date`) |
| Concern guides, legal and help pages | `content/concerns/`, `content/pages/` |
| Business details, shipping threshold, Clarity ID | `content/business.json` |
| Colors, fonts, spacing | `app/styles.css` |

Push to `main` and the live site updates in about a minute. Any other branch gets a private preview URL.

## Built from content automatically
`/sitemap.xml`, `/robots.txt`, `/llms.txt` (summary for AI assistants), structured data and canonical URLs. Previews are never indexed.

## Rules
- A product is "Coming soon" until `supplier.label_verified` is `true`. Kits stay "Coming soon" until they exist in Shopify (`isSellable` in `lib/site.ts`).
- Security headers and the list of allowed outside hosts are in `next.config.ts`. A new third-party script won't load until it's added there.
- Heatmaps load only after the shopper accepts analytics cookies (`components/Tracking.tsx`).

## Develop
```bash
npm install
npm run dev
```

Brand source files: `brand/`. Label and packaging render tools: `scripts/brand/`.
