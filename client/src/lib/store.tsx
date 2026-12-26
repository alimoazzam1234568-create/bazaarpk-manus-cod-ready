import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/* ------------------------------------------------------------------ */
/* Catalog (demo data — mirrors the seeded DB products in           */
/* drizzle/0002_seed_bazaarpk_products.sql; checkout persists real  */
/* orders server-side by slug).                                     */
/* ------------------------------------------------------------------ */

export type Product = {
  /** Slug — also used as the product id in links and the cart. */
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  categoryKey: string;
  price: number;
  compareAt: number;
  image: string;
  rating: number;
  badge?: string;
  sizes: string[];
  colors: string[];
  stock: number;
};

export const categories = [
  { key: "womens-fashion", label: "Women's fashion" },
  { key: "mens-fashion", label: "Men's fashion" },
  { key: "traditional", label: "Traditional" },
  { key: "beauty", label: "Beauty" },
  { key: "accessories", label: "Accessories" },
  { key: "shoes", label: "Shoes" },
  { key: "watches", label: "Watches" },
  { key: "kids", label: "Kids" },
  { key: "electronics", label: "Electronics" },
] as const;

export function categoryLabel(key: string): string {
  return categories.find((c) => c.key === key)?.label ?? key;
}

const FASHION_SIZES = ["XS", "S", "M", "L", "XL"];
const SHOE_SIZES = ["40", "41", "42", "43", "44", "45"];

export const PRODUCTS: Product[] = [
  {
    id: "sage-kurta",
    slug: "sage-kurta",
    name: "Sage Cotton Kurta",
    subtitle: "Breathable cotton · easy drape",
    description:
      "A breathable cotton kurta with an easy, elegant drape. Soft on skin, made for long Pakistani summers and everyday grace.",
    category: categoryLabel("womens-fashion"),
    categoryKey: "womens-fashion",
    price: 2490,
    compareAt: 3290,
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
    rating: 4.8,
    badge: "Bestseller",
    sizes: FASHION_SIZES,
    colors: ["Sage", "Ivory", "Dusty rose"],
    stock: 18,
  },
  {
    id: "sand-overshirt",
    slug: "sand-overshirt",
    name: "Sand Utility Overshirt",
    subtitle: "Structured twill · softly tailored",
    description:
      "Structured cotton twill, softly tailored for everyday layering over a tee or kurta.",
    category: categoryLabel("mens-fashion"),
    categoryKey: "mens-fashion",
    price: 3890,
    compareAt: 4990,
    image:
      "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=900&q=85",
    rating: 4.7,
    sizes: FASHION_SIZES,
    colors: ["Sand", "Olive", "Charcoal"],
    stock: 9,
  },
  {
    id: "terracotta-sling",
    slug: "terracotta-sling",
    name: "Terracotta Sling Bag",
    subtitle: "Everyday crossbody · considered interior",
    description:
      "An everyday crossbody bag with a considered interior — room for the essentials, nothing you don't need.",
    category: categoryLabel("accessories"),
    categoryKey: "accessories",
    price: 2990,
    compareAt: 3790,
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
    rating: 4.9,
    sizes: ["One size"],
    colors: ["Terracotta", "Tan", "Black"],
    stock: 14,
  },
  {
    id: "court-sneaker",
    slug: "court-sneaker",
    name: "Court 01 Sneaker",
    subtitle: "Clean lines · cushioned steps",
    description:
      "Clean lines and cushioned steps for everyday wear, from university runs to weekend bazaar trips.",
    category: categoryLabel("shoes"),
    categoryKey: "shoes",
    price: 5490,
    compareAt: 6990,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    rating: 4.6,
    badge: "New",
    sizes: SHOE_SIZES,
    colors: ["White", "Red"],
    stock: 24,
  },
  {
    id: "olive-timepiece",
    slug: "olive-timepiece",
    name: "Olive Field Watch",
    subtitle: "Minimal field watch · deep olive dial",
    description:
      "A minimal field watch with a deep olive dial and a strap that ages beautifully.",
    category: categoryLabel("watches"),
    categoryKey: "watches",
    price: 6990,
    compareAt: 8490,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
    rating: 4.9,
    sizes: ["38mm", "42mm"],
    colors: ["Olive", "Black", "Tan"],
    stock: 7,
  },
  {
    id: "noor-glow-set",
    slug: "noor-glow-set",
    name: "Noor Glow Ritual Set",
    subtitle: "A simple daily ritual for clean skin",
    description:
      "A simple daily ritual for clean, comfortable skin — gentle cleanser, light moisturiser, glow serum.",
    category: categoryLabel("beauty"),
    categoryKey: "beauty",
    price: 3190,
    compareAt: 3990,
    image:
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=85",
    rating: 4.8,
    badge: "Glow pick",
    sizes: ["Full set", "Mini set"],
    colors: ["Original"],
    stock: 32,
  },
  {
    id: "mini-muse",
    slug: "mini-muse",
    name: "Mini Muse Dress",
    subtitle: "Soft cotton occasionwear",
    description:
      "Soft cotton occasionwear designed for movement — twirl-approved for little muses.",
    category: categoryLabel("kids"),
    categoryKey: "kids",
    price: 2190,
    compareAt: 2790,
    image:
      "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=900&q=85",
    rating: 4.7,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: ["Blush", "Sky", "Butter"],
    stock: 12,
  },
  {
    id: "zari-dupatta",
    slug: "zari-dupatta",
    name: "Raat Ki Roshni Dupatta",
    subtitle: "Emerald drape · quiet zari glint",
    description:
      "A dramatic emerald drape with a quiet zari glint — made for evenings that turn into celebrations.",
    category: categoryLabel("traditional"),
    categoryKey: "traditional",
    price: 4490,
    compareAt: 5490,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85",
    rating: 5.0,
    badge: "Limited",
    sizes: ["2.5m", "3m"],
    colors: ["Emerald", "Maroon", "Midnight"],
    stock: 5,
  },
  {
    id: "studio-speaker",
    slug: "studio-speaker",
    name: "Studio Mini Speaker",
    subtitle: "Compact Bluetooth · everyday listening",
    description:
      "A compact Bluetooth speaker for everyday listening, from desk focus to rooftop mehfil playlists.",
    category: categoryLabel("electronics"),
    categoryKey: "electronics",
    price: 5990,
    compareAt: 7490,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85",
    rating: 4.6,
    sizes: ["One size"],
    colors: ["Charcoal", "Cream"],
    stock: 11,
  },
];

export function getProduct(idOrSlug: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
}

export function formatPKR(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-US")}`;
}

export function getDiscount(product: Product): number {
  if (!product.compareAt || product.compareAt <= product.price) return 0;
  return Math.round((1 - product.price / product.compareAt) * 100);
}

/* ------------------------------------------------------------------ */
/* Store context: cart, wishlist, coupon, language                    */
/* Pricing mirrors the server exactly (server/db.ts createOrder):   */
/* delivery free at Rs. 3,000+, otherwise Rs. 199; coupons are the  */
/* seeded SAVE10 (10% off) and BAZAAR300 (Rs. 300 off).             */
/* ------------------------------------------------------------------ */

export type CartItem = {
  lineId: string;
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
};

type Language = "en" | "ur";

type StoreContextValue = {
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  itemCount: number;
  addToCart: (productId: string, options?: { quantity?: number; size?: string; color?: string }) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeFromCart: (lineId: string) => void;
  clearCart: () => void;
  subtotal: number;
  delivery: number;
  discount: number;
  total: number;
  coupon: string;
  couponError: string;
  applyCoupon: (code: string) => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  language: Language;
  setLanguage: (language: Language) => void;
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_KEY = "bazaarpk-cart-v1";
const WISHLIST_KEY = "bazaarpk-wishlist-v1";
const LANGUAGE_KEY = "bazaarpk-language-v1";
const COUPON_KEY = "bazaarpk-coupon-v1";

const COUPONS: Record<string, { kind: "percent" | "fixed"; value: number }> = {
  SAVE10: { kind: "percent", value: 10 },
  BAZAAR300: { kind: "fixed", value: 300 },
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable (private mode) — cart simply won't persist
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readJSON<CartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readJSON<string[]>(WISHLIST_KEY, []));
  const [language, setLanguage] = useState<Language>(() =>
    readJSON<Language>(LANGUAGE_KEY, "en")
  );
  const [coupon, setCoupon] = useState<string>(() => readJSON<string>(COUPON_KEY, ""));
  const [couponError, setCouponError] = useState("");
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => writeJSON(CART_KEY, cart), [cart]);
  useEffect(() => writeJSON(WISHLIST_KEY, wishlist), [wishlist]);
  useEffect(() => writeJSON(LANGUAGE_KEY, language), [language]);
  useEffect(() => writeJSON(COUPON_KEY, coupon), [coupon]);

  const addToCart = useCallback<StoreContextValue["addToCart"]>(
    (productId, options) => {
      const product = getProduct(productId);
      if (!product) return;
      const size = options?.size ?? product.sizes[0];
      const color = options?.color ?? product.colors[0];
      const quantity = Math.min(20, Math.max(1, options?.quantity ?? 1));
      const lineId = `${product.id}|${size ?? ""}|${color ?? ""}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.lineId === lineId);
        if (existing) {
          return prev.map((i) =>
            i.lineId === lineId ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i
          );
        }
        return [...prev, { lineId, productId: product.id, quantity, size, color }];
      });
      setCartOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((lineId: string, quantity: number) => {
    setCart((prev) =>
      quantity < 1
        ? prev.filter((i) => i.lineId !== lineId)
        : prev.map((i) => (i.lineId === lineId ? { ...i, quantity: Math.min(20, quantity) } : i))
    );
  }, []);

  const removeFromCart = useCallback((lineId: string) => {
    setCart((prev) => prev.filter((i) => i.lineId !== lineId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCoupon("");
    setCouponError("");
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const applyCoupon = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    setCoupon(normalized);
    if (!normalized) {
      setCouponError("");
    } else if (COUPONS[normalized]) {
      setCouponError("");
    } else {
      setCouponError("This coupon is invalid or expired.");
    }
  }, []);

  const { subtotal, delivery, discount, total, itemCount } = useMemo(() => {
    const sub = cart.reduce((sum, item) => {
      const product = getProduct(item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
    const couponDef = COUPONS[coupon];
    const disc = !couponDef
      ? 0
      : couponDef.kind === "percent"
        ? Math.round((sub * couponDef.value) / 100)
        : Math.min(sub, couponDef.value);
    const del = sub === 0 || sub >= 3000 ? 0 : 199;
    return {
      subtotal: sub,
      delivery: del,
      discount: disc,
      total: Math.max(0, sub + del - disc),
      itemCount: cart.reduce((n, i) => n + i.quantity, 0),
    };
  }, [cart, coupon]);

  const value: StoreContextValue = {
    cart,
    cartOpen,
    setCartOpen,
    itemCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    delivery,
    discount,
    total,
    coupon,
    couponError,
    applyCoupon,
    wishlist,
    toggleWishlist,
    language,
    setLanguage,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}
