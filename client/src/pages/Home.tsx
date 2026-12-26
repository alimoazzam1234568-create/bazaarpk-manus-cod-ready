import { PageShell, ProductCard, SectionHeading, TrustStrip } from "@/components/store/StoreChrome";
import { PRODUCTS, categories } from "@/lib/store";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const featured = PRODUCTS.slice(0, 4);
  const bestsellers = [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 4);

  return (
    <PageShell>
      <section className="home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">The new-season edit · Pakistan</span>
            <h1>Considered things, delivered nationwide.</h1>
            <p>
              Fashion, beauty, accessories and everyday objects — chosen slowly,
              priced honestly in PKR, and delivered to your door with cash on
              delivery.
            </p>
            <div className="hero-actions">
              <Link href="/shop" className="button button-dark">
                Shop the edit <ArrowRight size={16} />
              </Link>
              <Link href="/shop?sale=true" className="button button-ghost">
                View sale
              </Link>
            </div>
            <div className="hero-notes">
              <span>Free delivery over Rs. 3,000</span>
              <span>Cash on delivery</span>
              <span>7-day easy returns</span>
            </div>
          </div>
          <div className="hero-media">
            <img
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85"
              alt="The Sage Cotton Kurta from the new-season edit"
            />
            <div className="hero-media-card">
              <span>Piece of the week</span>
              <strong>Sage Cotton Kurta</strong>
              <small>Rs. 2,490 · ★ 4.8</small>
            </div>
          </div>
        </div>
      </section>

      <section className="container section-pad">
        <SectionHeading
          kicker="Browse"
          title="Shop by mood"
          text="Start with a category, or wander the whole edit."
        />
        <div className="category-grid">
          {categories.map((category) => {
            const count = PRODUCTS.filter((p) => p.categoryKey === category.key).length;
            return (
              <Link
                key={category.key}
                href={`/shop?category=${category.key}`}
                className="category-tile"
              >
                <span>{category.label}</span>
                <small>{count} piece{count === 1 ? "" : "s"}</small>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container section-pad">
        <SectionHeading
          kicker="The edit"
          title="Featured pieces"
          text="A small, considered selection for the way you live."
        />
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container section-pad">
        <div className="promo-banner">
          <div>
            <span className="eyebrow">The sale edit</span>
            <h2>Up to 27% off selected pieces</h2>
            <p>
              Compare-at prices are the honest before-numbers. When a piece is
              in the sale edit, the discount is already in the price you see.
            </p>
          </div>
          <Link href="/shop?sale=true" className="button button-dark">
            Shop the sale <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="container section-pad">
        <SectionHeading
          kicker="Loved most"
          title="Bestsellers"
          text="The pieces people come back for."
        />
        <div className="product-grid">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <div className="container section-pad">
        <TrustStrip />
      </div>
    </PageShell>
  );
}
