import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { concernColor, FDA_DISCLAIMER, getArticlesFor, getConcern, getConcerns, getOffer, getProductsInConcern, img, toCard } from "@/lib/site";
import { ProductGrid } from "@/components/ProductGrid";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { PostCard } from "@/components/PostCard";
import { breadcrumbLd } from "@/lib/seo";

/** Only slugs from /content exist; anything else is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getConcerns(true).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product-category/[slug]">): Promise<Metadata> {
  const c = getConcern((await params).slug);
  return c ? { title: { absolute: c.seoTitle }, description: c.description } : {};
}

/** Concern hub: products, guide, FAQ and related articles. */
export default async function ConcernPage({ params }: PageProps<"/product-category/[slug]">) {
  const { slug } = await params;
  const c = getConcern(slug);
  if (!c) notFound();
  const products = getProductsInConcern(slug).map(toCard);
  const articles = getArticlesFor(c).slice(0, 3);

  return (
    <main id="main" className="nn-main nn-shop">
      <JsonLd data={breadcrumbLd([["Home", "/"], [c.name, `/product-category/${c.slug}/`]])} />
      <div className="nn-container">
        <nav className="nn-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true"> / </span>{c.name}</nav>
        <header className="woocommerce-products-header ev-hub-hero">
          <div>
            <p className="nn-hub-tagline" style={{ ["--accent" as string]: concernColor(c.slug) }}><Icon name={c.icon} size={20} /> {c.tagline}</p>
            <h1 className="woocommerce-products-header__title page-title">{c.headline}</h1>
            <div className="term-description"><p>{c.intro}</p></div>
          </div>
          <img src={img(c.image)} alt="" width={960} height={720} fetchPriority="high" />
        </header>
        <nav className="nn-chips" aria-label="Shop by concern">
          <Link href="/shop">All</Link>
          {getConcerns(true).map((x) => (
            <Link key={x.slug} href={`/product-category/${x.slug}`} aria-current={x.slug === slug ? "page" : undefined}>{x.name}</Link>
          ))}
        </nav>
        <ProductGrid products={products} offerLabel={getOffer().enabled ? getOffer().label : undefined} />
        <section className="nn-hub-article" aria-label="Guide">
          <div className="nn-prose" dangerouslySetInnerHTML={{ __html: c.body }} />
          {c.faq.length > 0 && <><h2>Frequently asked questions</h2><Faq items={c.faq} /></>}
          <p className="nn-fda">{FDA_DISCLAIMER}</p>
        </section>
        {articles.length > 0 && (
          <section className="nn-section" aria-labelledby="nn-related">
            <h2 id="nn-related">Read more</h2>
            <div className="nn-post-grid">{articles.map((d) => <PostCard key={d.slug} doc={d} />)}</div>
          </section>
        )}
      </div>
    </main>
  );
}
