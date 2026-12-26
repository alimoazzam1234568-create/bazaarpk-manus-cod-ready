import { PageShell } from "@/components/store/StoreChrome";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/_core/trpc";
import { startLogin } from "@/const";
import { formatPKR, getProduct, useStore } from "@/lib/store";
import { ArrowRight, CircleCheck, Lock } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";

type PlacedOrder = {
  orderId: number;
  orderNumber: string;
  subtotal: number;
  delivery: number;
  discount: number;
  total: number;
};

export default function Checkout() {
  const { user, loading } = useAuth();
  const {
    cart,
    subtotal,
    delivery,
    discount,
    total,
    coupon,
    couponError,
    applyCoupon,
    clearCart,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [couponInput, setCouponInput] = useState(coupon);
  const [formError, setFormError] = useState("");
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (user?.name && !customerName) setCustomerName(user.name);
  }, [user, customerName]);

  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (result) => {
      setPlaced(result);
      clearCart();
      window.scrollTo({ top: 0 });
    },
    onError: (e) => setFormError(e.message),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    const name = customerName.trim();
    const cleanPhone = phone.replace(/\s+/g, "");
    if (name.length < 3) return setFormError("Please enter your full name.");
    if (!/^03\d{9}$/.test(cleanPhone))
      return setFormError("Enter a valid Pakistani mobile number (03xxxxxxxxx).");
    if (address.trim().length < 8) return setFormError("Please enter your full delivery address.");
    if (city.trim().length < 2) return setFormError("Please enter your city.");
    if (postalCode.trim().length < 4) return setFormError("Please enter your postal code.");
    if (cart.length === 0) return setFormError("Your bag is empty.");

    createOrder.mutate({
      customerName: name,
      phone: cleanPhone,
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      couponCode: coupon || undefined,
      items: cart.flatMap((item) => {
        const product = getProduct(item.productId);
        if (!product) return [];
        return [
          {
            productSlug: product.slug,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
          },
        ];
      }),
    });
  };

  if (placed) {
    return (
      <PageShell title="Order placed" intro="Shukriya — your order is confirmed.">
        <div className="container">
          <div className="order-success empty-state">
            <CircleCheck size={44} className="success-icon" />
            <h3>Order {placed.orderNumber} confirmed</h3>
            <p>
              Total to pay on delivery: <strong>{formatPKR(placed.total)}</strong>
              {placed.discount > 0 ? ` (you saved ${formatPKR(placed.discount)})` : ""}. We'll
              confirm by phone before dispatch.
            </p>
            <div className="summary-lines">
              <div className="summary-line">
                <span>Subtotal</span>
                <strong>{formatPKR(placed.subtotal)}</strong>
              </div>
              <div className="summary-line">
                <span>Delivery</span>
                <strong>{placed.delivery === 0 ? "Free" : formatPKR(placed.delivery)}</strong>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>{formatPKR(placed.total)}</strong>
              </div>
            </div>
            <Link href="/account" className="button button-dark">
              View my orders <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  if (loading) {
    return (
      <PageShell title="Checkout" intro="Checking your sign-in…">
        <div className="container" />
      </PageShell>
    );
  }

  if (!user) {
    return (
      <PageShell title="Checkout" intro="Sign in to place your order.">
        <div className="container">
          <div className="empty-state sign-in-gate">
            <Lock size={28} />
            <h3>Sign in required</h3>
            <p>Orders are tied to your account so you can track them later.</p>
            <button className="button button-dark" onClick={() => startLogin()}>
              Sign in to continue
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  if (cart.length === 0) {
    return (
      <PageShell title="Checkout" intro="Your bag is empty.">
        <div className="container">
          <div className="empty-state">
            <h3>Nothing to check out yet</h3>
            <p>Add a few pieces from the edit first.</p>
            <Link href="/shop" className="button button-dark">
              Explore the edit <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title="Checkout" intro="Cash on delivery · Free delivery over Rs. 3,000">
      <div className="container checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h2>Delivery details</h2>
          {formError ? <p className="form-error form-error-box">{formError}</p> : null}
          <div className="field-row">
            <label>
              Full name
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ali Moazzam"
                autoComplete="name"
              />
            </label>
            <label>
              Mobile (03xxxxxxxxx)
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03123456789"
                inputMode="tel"
                autoComplete="tel"
              />
            </label>
          </div>
          <label>
            Delivery address
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, street, area…"
              rows={3}
              autoComplete="street-address"
            />
          </label>
          <div className="field-row">
            <label>
              City
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Faisalabad"
                autoComplete="address-level2"
              />
            </label>
            <label>
              Postal code
              <input
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="38000"
                autoComplete="postal-code"
              />
            </label>
          </div>

          <h2>Payment</h2>
          <p className="checkout-note">
            Cash on delivery — pay in cash when your order arrives. (Server-side pricing is
            always recomputed at order time.)
          </p>

          <button type="submit" className="button button-dark button-full" disabled={createOrder.isPending}>
            {createOrder.isPending ? "Placing order…" : `Place order — ${formatPKR(total)}`}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>Your bag ({cart.length})</h2>
          <div className="summary-items">
            {cart.map((item) => {
              const product = getProduct(item.productId);
              if (!product) return null;
              return (
                <div key={item.lineId} className="summary-item">
                  <img src={product.image} alt="" />
                  <div>
                    <span>{product.name}</span>
                    <small>
                      {item.size || product.sizes[0]} · {item.color || product.colors[0]} · x{item.quantity}
                    </small>
                  </div>
                  <strong>{formatPKR(product.price * item.quantity)}</strong>
                </div>
              );
            })}
          </div>
          <div className="coupon-line">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code (try SAVE10)"
              aria-label="Coupon code"
            />
            <button type="button" onClick={() => applyCoupon(couponInput)}>
              Apply
            </button>
          </div>
          {couponError ? <small className="form-error">{couponError}</small> : null}
          <div className="summary-lines">
            <div className="summary-line">
              <span>Subtotal</span>
              <strong>{formatPKR(subtotal)}</strong>
            </div>
            <div className="summary-line">
              <span>Delivery</span>
              <strong>{delivery === 0 ? "Free" : formatPKR(delivery)}</strong>
            </div>
            {discount > 0 ? (
              <div className="summary-line discount-line">
                <span>Discount</span>
                <strong>− {formatPKR(discount)}</strong>
              </div>
            ) : null}
            <div className="summary-total">
              <span>Total</span>
              <strong>{formatPKR(total)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
