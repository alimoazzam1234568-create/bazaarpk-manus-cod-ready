import { PageShell, ProductCard, SectionHeading } from "@/components/store/StoreChrome";
import { PRODUCTS, formatPKR, getDiscount, getProduct, useStore } from "@/lib/store";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useParams } from "wouter";

export default function Product() {
  const params = useParams<{ id: string }>();
  const product = getProduct(params.id ?? "");
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [size, setSize] = useState(product?.sizes[0] ?? "");
  const [color, setColor] = useState(product?.colors[0] ?? "");
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <PageShell title="Piece not found" intro="This piece may have moved or sold out.">
        <div className="container">
          <Link href="/shop" className="button button-dark">
            <ArrowLeft size={16} /> Back to shop
          </Link>
        </div>
      </PageShell>
    );
  }

  const related = PRODUCTS.filter(
    (p) => p.categoryKey === product.categoryKey && p.id !== product.id
  ).slice(0, 4);
  const saved = wishlist.includes(product.id);

  return (
    <PageShell>
      <div className="container product-detail">
        <Link href="/shop" className="back-link">
          <ArrowLeft size={15} /> Back to shop
        </Link>
        <div className="detail-grid">
          <div className="detail-media">
            <img src={product.image} alt={product.name} />
            {product.badge ? <span className="product-badge">{product.badge}</span> : null}
          </div>
          <div className="detail-info">
            <span className="eyebrow">{product.category} · ★ {product.rating}</span>
            <h1>{product.name}</h1>
            <p className="detail-subtitle">{product.subtitle}</p>
            <div className="price-row price-row-large">
              <strong>{formatPKR(product.price)}</strong>
              <del>{formatPKR(product.compareAt)}</del>
              <span className="discount-pill">-{getDiscount(product)}%</span>
            </div>
            <p className="detail-description">{product.description}</p>

            <div className="option-block">
              <span className="option-label">Size — {size}</span>
              <div className="option-row">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    className={`option-btn ${s === size ? "active" : ""}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="option-block">
              <span className="option-label">Colour — {color}</span>
              <div className="option-row">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    className={`option-btn ${c === color ? "active" : ""}`}
                    onClick={() => setColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="option-block">
              <span className="option-label">Quantity</span>
              <div className="quantity-control quantity-control-large">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  <Minus size={14} />
                </button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(20, q + 1))} aria-label="Increase quantity">
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <p className="stock-note">
              {product.stock <= 10 ? `Only ${product.stock} left in stock` : "In stock"} · Free
              delivery on orders over Rs. 3,000 · Cash on delivery
            </p>

            <div className="detail-actions">
              <button
                className="button button-dark button-flex"
                onClick={() => {
                  addToCart(product.id, { size, color, quantity });
                  toast.success(`${product.name} added to your bag.`);
                }}
              >
                <ShoppingBag size={17} /> Add to bag — {formatPKR(product.price * quantity)}
              </button>
              <button
                className={`button button-ghost ${saved ? "is-saved" : ""}`}
                onClick={() => toggleWishlist(product.id)}
              >
                {saved ? "Saved" : "Save for later"}
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="related-section">
            <SectionHeading kicker="More like this" title="You may also like" />
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}
