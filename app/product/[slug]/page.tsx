import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bundleInfo, FDA_DISCLAIMER, getBusiness, getConcern, getOffer, getProduct, getProducts, img, LABEL_CAUTION, labelVerified, manufacturingVerified, toCard, verifiedFormat } from "@/lib/site";
import { AddToCartForm, TrackViewItem } from "@/components/AddToCart";
import { ProductGrid, usd } from "@/components/ProductGrid";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, productLd } from "@/lib/seo";
import { Faq } from "@/components/Faq";

/** Only slugs from /content exist; anything else is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.seo_title ? { absolute: p.seo_title } : p.name,
    description: p.short.replace(/\*/g, ""),
    alternates: { canonical: `/product/${p.slug}/` },
    openGraph: { title: p.name, description: p.short.replace(/\*/g, ""), images: [{ url: img(p.image), width: 1000, height: 1000, alt: `${p.name} (packaging render)` }] },
  };
}

const PENDING = <span className="ev-pending">Pending final label</span>;

/** Product page: decision info above the fold, full transparency in accordions below. */
export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const b = getBusiness();
  const card = toCard(p);
  const verified = labelVerified(p);
  const format = verifiedFormat(p);
  const bundle = p.isBundle ? bundleInfo(p) : null;
  const cats = p.concerns.map(getConcern).filter(Boolean);
  const needs = cats.filter((c) => c!.slug !== "bundles");
  const primary = needs[0] ?? cats[0];
  const offer = getOffer();
  const ships = (total: number) => (total >= Number(b.free_ship_min) ? "Free US shipping" : `+ $${Number(b.flat_shipping).toFixed(2)} US shipping`);
  const packs = [
    ...(!p.isBundle && offer.enabled
      ? [{ qty: 3, title: p.three_pack?.title ?? "3 bottles", note: `${usd(p.price * 2 / 3)} each. Buy 2, get 1 free. ${ships(p.price * 2)}.`, total: p.price * 2, was: p.price * 3 }]
      : []),
    { qty: 1, title: p.isBundle ? "1 kit" : "1 bottle", note: `${ships(p.price)}.`, total: p.price },
  ];
  const [title, kind] = p.name.split(": ");
  const related = getProducts()
    .filter((x) => x.slug !== p.slug && x.isBundle === p.isBundle && x.concerns.some((c) => p.concerns.includes(c) && c !== "bundles"))
    .slice(0, 3)
    .map(toCard);

  return (
    <main id="main" className="nn-main nn-shop woocommerce single-product">
      <TrackViewItem />
      <JsonLd data={productLd(p, card.sellable)} />
      <JsonLd data={breadcrumbLd([["Home", "/"], ...(primary ? [[primary.name, `/product-category/${primary.slug}/`] as [string, string]] : []), [p.name, `/product/${p.slug}/`]])} />
      <div className="nn-container">
        <nav className="nn-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true"> / </span>
          {primary && <><Link href={`/product-category/${primary.slug}/`}>{primary.name}</Link><span aria-hidden="true"> / </span></>}
          <span aria-current="page">{p.name}</span>
        </nav>
        <div className="product">
          <div className="woocommerce-product-gallery">
            <div className="ev-gallery">
              <img src={card.image} alt={`${p.name} (packaging render)`} width={1000} height={1000} fetchPriority="high" />
              {bundle?.items.slice(0, 2).map((i) => <img key={i.sku} src={img(i.image)} alt={`${i.name} (packaging render)`} width={500} height={500} loading="lazy" decoding="async" />)}
              {!bundle && primary && <img src={img(primary.image)} alt="" width={500} height={500} loading="lazy" decoding="async" />}
              {!bundle && <img src={img("lineup-960.webp")} alt="The evenly range (packaging render)" width={500} height={500} loading="lazy" decoding="async" />}
              <p className="ev-render-note">Packaging renders. The printed label may vary slightly.</p>
            </div>
          </div>

          <div className="summary entry-summary">
            <h1 className="product_title entry-title">{title}{kind && <><span className="screen-reader-text">: </span><span className="ev-title-kind">{kind}</span></>}</h1>
            <p className="nn-tagline">{p.tagline}</p>
            {!card.sellable && <p className="price">{usd(p.price)}</p>}
            {bundle && bundle.items.length > 0 && (
              <div className="nn-bundle">
                <p className="nn-bundle__title">What&apos;s in the kit</p>
                <ul>{bundle.items.map((i) => <li key={i.sku}><Link href={`/product/${i.slug}/`}>{i.name}</Link> <span>{usd(i.price)}</span></li>)}</ul>
                {bundle.saving > 0 && <p className="nn-bundle__save">Worth {usd(bundle.value)} separately. <strong>You save {usd(bundle.saving)}.</strong></p>}
              </div>
            )}
            <AddToCartForm product={card} packs={packs} preselect={p.three_pack?.preselect ? 0 : packs.length - 1} caution={p.caution} />
            <ul className="ev-ship-note">
              <li>First order covered by our <Link href="/refund-policy/">{b.guarantee_days}-day money-back guarantee</Link>. No return needed.</li>
              <li>Usually ships from the US in 1–5 business days. <Link href="/shipping-policy/">Shipping details</Link></li>
              {!p.isBundle && offer.enabled && <li>Mix any 3 formulas and the lowest-priced one is still free.</li>}
            </ul>
            <ul className="nn-benefits">{p.benefits.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>
            {format && <p className="nn-format">{format} per {format.includes("powder") ? "tub" : "bottle"}</p>}
            <p className="nn-fda nn-fda--product">{FDA_DISCLAIMER}</p>
          </div>

          <div className="ev-details">
            {(p.who_for?.length || needs.length > 0) && (
              <details open>
                <summary>Who it&apos;s for</summary>
                <div className="ev-details__body">
                  {p.who_for?.length ? <ul className="nn-benefits">{p.who_for.map((x) => <li key={x}>{x}</li>)}</ul> : null}
                  {needs.length > 0 && (
                    <p className="nn-small">Part of: {needs.map((c, i) => <span key={c!.slug}>{i ? ", " : ""}<Link href={`/product-category/${c!.slug}/`}>{c!.name}</Link></span>)}</p>
                  )}
                </div>
              </details>
            )}

            <details open={!p.isBundle}>
              <summary>{bundle ? "What's in the kit" : "Ingredients & amounts"}</summary>
              <div className="ev-details__body">
                {bundle ? (
                  <ul>{bundle.items.map((i) => <li key={i.sku}><Link href={`/product/${i.slug}/`}>{i.name}</Link>: see its page for ingredients and amounts.</li>)}</ul>
                ) : (
                  <>
                    <table className="nn-ingredients">
                      <thead><tr><th scope="col">Ingredient</th><th scope="col">Per serving</th><th scope="col">Why it&apos;s here</th></tr></thead>
                      <tbody>
                        {p.ingredients?.map(([n, d, w]) => (
                          <tr key={n}><td>{n}</td><td>{verified ? d : PENDING}</td><td>{w}</td></tr>
                        ))}
                      </tbody>
                    </table>
                    {verified && p.other_ingredients && <p><strong>Other ingredients:</strong> {p.other_ingredients}</p>}
                    {verified && p.allergens && <p><strong>Allergens:</strong> {p.allergens}</p>}
                    <p className="nn-small">
                      {verified ? "Full list and amounts as printed on the Supplement Facts label." : "Amounts are published only from the verified label."}
                      {manufacturingVerified() && " Made in the USA in a cGMP-certified facility."}
                    </p>
                  </>
                )}
              </div>
            </details>

            <details>
              <summary>How to take</summary>
              <div className="ev-details__body">
                {verified ? <p>{p.how_to_use}</p> : <p>{PENDING} Directions will match the printed label exactly.</p>}
              </div>
            </details>

            <details id="safety">
              <summary>Safety & who should not take it</summary>
              <div className="ev-details__body">
                {bundle ? (
                  <p>Each formula in this kit has its own warnings. Please read the Safety section on each product page before starting.</p>
                ) : (
                  <>
                    <ul>{p.warnings?.map((w) => <li key={w}>{w}</li>)}</ul>
                    <p>{LABEL_CAUTION}</p>
                  </>
                )}
                <p className="nn-small">Supplements are not a substitute for medical care. If your symptoms are severe, sudden, or getting worse, please see a doctor.</p>
              </div>
            </details>

            <details>
              <summary>About this {bundle ? "kit" : "formula"}</summary>
              <div className="ev-details__body" dangerouslySetInnerHTML={{ __html: p.description }} />
            </details>

            {p.faq?.length ? (
              <details>
                <summary>FAQ</summary>
                <div className="ev-details__body"><Faq items={p.faq} schema={false} /></div>
              </details>
            ) : null}
          </div>

          {related.length > 0 && primary && (
            <section className="related products" aria-labelledby="ev-related">
              <h2 id="ev-related">More in {primary.name}</h2>
              <p className="nn-small">Browsing suggestions, not a recommendation to combine supplements. Ask your doctor before taking more than one.</p>
              <ProductGrid products={related} />
            </section>
          )}
        </div>
      </div>
      {p.faq?.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }).replace(/</g, "\\u003c") }} />
      ) : null}
    </main>
  );
}
