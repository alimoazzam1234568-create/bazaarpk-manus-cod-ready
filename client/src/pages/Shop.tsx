import { PageShell, ProductCard } from "@/components/store/StoreChrome";
import { PRODUCTS, categories, getDiscount } from "@/lib/store";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

function readParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    category: params.get("category") ?? "all",
    query: params.get("q") ?? "",
    sale: params.get("sale") === "true",
  };
}

export default function Shop() {
  const [location] = useLocation();
  const initial = useMemo(readParams, []);
  const [category, setCategory] = useState(initial.category);
  const [query, setQuery] = useState(initial.query);
  const [saleOnly, setSaleOnly] = useState(initial.sale);
  const [sort, setSort] = useState<SortKey>("featured");

  // Keep filters in sync when the header search / category links navigate here.
  useEffect(() => {
    const sync = () => {
      const p = readParams();
      setCategory(p.category);
      setQuery(p.query);
      setSaleOnly(p.sale);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [location]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = PRODUCTS.filter((p) => {
      if (category !== "all" && p.categoryKey !== category) return false;
      if (saleOnly && getDiscount(p) < 20) return false;
      if (
        q &&
        !`${p.name} ${p.subtitle} ${p.category} ${p.description}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
    switch (sort) {
      case "price-asc":
        return [...filtered].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...filtered].sort((a, b) => b.price - a.price);
      case "rating":
        return [...filtered].sort((a, b) => b.rating - a.rating);
      default:
        return filtered;
    }
  }, [category, query, saleOnly, sort]);

  return (
    <PageShell
      title="Shop"
      intro="The whole demo edit — filter by category, search, or catch the sale pieces."
    >
      <div className="container shop-layout">
        <div className="filter-bar">
          <div className="chip-row" role="tablist" aria-label="Categories">
            <button
              className={`filter-chip ${category === "all" ? "active" : ""}`}
              onClick={() => setCategory("all")}
            >
              All pieces
            </button>
            {categories.map((c) => (
              <button
                key={c.key}
                className={`filter-chip ${category === c.key ? "active" : ""}`}
                onClick={() => setCategory(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="filter-bar-right">
            <label className="shop-search">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pieces…"
                aria-label="Search products"
              />
            </label>
            <label className="sale-toggle">
              <input
                type="checkbox"
                checked={saleOnly}
                onChange={(e) => setSaleOnly(e.target.checked)}
              />
              Sale only
            </label>
            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </div>

        <p className="results-count">
          {results.length} piece{results.length === 1 ? "" : "s"}
          {category !== "all" ? ` in ${categories.find((c) => c.key === category)?.label ?? category}` : ""}
          {query.trim() ? ` matching “${query.trim()}”` : ""}
        </p>

        {results.length === 0 ? (
          <div className="empty-state empty-results">
            <h3>Nothing matches those filters</h3>
            <p>Try a different category or clear the search.</p>
            <button
              className="button button-dark"
              onClick={() => {
                setCategory("all");
                setQuery("");
                setSaleOnly(false);
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
