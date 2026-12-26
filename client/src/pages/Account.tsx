import { PageShell, ProductCard, SectionHeading } from "@/components/store/StoreChrome";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/_core/trpc";
import { startLogin } from "@/const";
import { PRODUCTS, formatPKR, useStore } from "@/lib/store";
import { LogOut, Package, UserRound } from "lucide-react";
import { useLocation } from "wouter";

function fmtDate(value: Date | string | number): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export default function Account() {
  const { user, loading, logout } = useAuth();
  const { wishlist } = useStore();
  const [, navigate] = useLocation();
  const ordersQuery = trpc.orders.mine.useQuery(undefined, { enabled: !!user });
  const orders = ordersQuery.data ?? [];
  const wished = PRODUCTS.filter((p) => wishlist.includes(p.id));

  if (loading) {
    return (
      <PageShell title="Account" intro="Checking your sign-in…">
        <div className="container" />
      </PageShell>
    );
  }

  if (!user) {
    return (
      <PageShell title="Account" intro="Sign in to see your orders and saved pieces.">
        <div className="container">
          <div className="empty-state sign-in-gate">
            <UserRound size={28} />
            <h3>You're browsing as a guest</h3>
            <p>Sign in to track orders and keep your wishlist across devices.</p>
            <button className="button button-dark" onClick={() => startLogin()}>
              Sign in
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title="Account" intro="Your orders, saved pieces and profile.">
      <div className="container account-grid">
        <section className="profile-card">
          <div className="profile-head">
            <span className="profile-avatar">{(user.name ?? "B").slice(0, 1).toUpperCase()}</span>
            <div>
              <h2>{user.name ?? "BazaarPK member"}</h2>
              <p>{user.email ?? ""}</p>
              <small>Signed in via {user.loginMethod ?? "platform login"}</small>
            </div>
          </div>
          <button
            className="button button-ghost"
            onClick={async () => {
              await logout();
              navigate("/");
            }}
          >
            <LogOut size={16} /> Sign out
          </button>
        </section>

        <section>
          <SectionHeading kicker="Orders" title="My orders" action="" />
          {ordersQuery.isPending ? (
            <p className="muted-text">Loading your orders…</p>
          ) : ordersQuery.error ? (
            <p className="form-error">{ordersQuery.error.message}</p>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <Package size={26} />
              <h3>No orders yet</h3>
              <p>When you check out, your orders will appear here.</p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <article key={order.id} className="order-card">
                  <div className="order-card-head">
                    <strong>{order.orderNumber}</strong>
                    <span className="status-badge">{order.status}</span>
                  </div>
                  <p className="muted-text">
                    {fmtDate(order.createdAt)} · {order.city} · {order.paymentMethod.toUpperCase()}
                  </p>
                  <div className="summary-lines">
                    <div className="summary-line">
                      <span>Subtotal</span>
                      <strong>{formatPKR(order.subtotal)}</strong>
                    </div>
                    <div className="summary-line">
                      <span>Delivery</span>
                      <strong>{order.delivery === 0 ? "Free" : formatPKR(order.delivery)}</strong>
                    </div>
                    {order.discount > 0 ? (
                      <div className="summary-line discount-line">
                        <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                        <strong>− {formatPKR(order.discount)}</strong>
                      </div>
                    ) : null}
                    <div className="summary-total">
                      <span>Total</span>
                      <strong>{formatPKR(order.total)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeading kicker="Wishlist" title="Saved pieces" action="" />
          {wished.length === 0 ? (
            <p className="muted-text">Tap the heart on any piece to save it here.</p>
          ) : (
            <div className="product-grid">
              {wished.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}
