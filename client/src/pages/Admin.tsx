import { PageShell } from "@/components/store/StoreChrome";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/_core/trpc";
import { startLogin } from "@/const";
import { formatPKR } from "@/lib/store";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";

const STATUSES = ["confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
type OrderStatus = (typeof STATUSES)[number];

function fmtDate(value: Date | string | number): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export default function Admin() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const enabled = !!user;
  const metricsQuery = trpc.admin.metrics.useQuery(undefined, { enabled });
  const ordersQuery = trpc.admin.orders.useQuery(undefined, { enabled });

  const updateStatus = trpc.admin.updateOrderStatus.useMutation({
    onSuccess: () => {
      toast.success("Order status updated.");
      void utils.admin.orders.invalidate();
      void utils.admin.metrics.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  if (loading) {
    return (
      <PageShell title="Admin" intro="Checking your sign-in…">
        <div className="container" />
      </PageShell>
    );
  }

  if (!user) {
    return (
      <PageShell title="Admin" intro="Admins only.">
        <div className="container">
          <div className="empty-state sign-in-gate">
            <ShieldAlert size={28} />
            <h3>Sign in required</h3>
            <p>This area is restricted to store admins.</p>
            <button className="button button-dark" onClick={() => startLogin()}>
              Sign in
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  const forbidden = metricsQuery.error ?? ordersQuery.error;

  return (
    <PageShell title="Admin" intro="Orders and store metrics. Status changes are saved to the database.">
      <div className="container admin-wrap">
        {forbidden ? (
          <div className="empty-state sign-in-gate">
            <ShieldAlert size={28} />
            <h3>Admin access required</h3>
            <p>{forbidden.message}</p>
          </div>
        ) : (
          <>
            <div className="metric-grid">
              <div className="metric-card">
                <span>Sales (excl. cancelled)</span>
                <strong>{metricsQuery.isPending ? "…" : formatPKR(metricsQuery.data?.sales ?? 0)}</strong>
              </div>
              <div className="metric-card">
                <span>Orders</span>
                <strong>{metricsQuery.isPending ? "…" : (metricsQuery.data?.orders ?? 0)}</strong>
              </div>
              <div className="metric-card">
                <span>Customers</span>
                <strong>{metricsQuery.isPending ? "…" : (metricsQuery.data?.customers ?? 0)}</strong>
              </div>
            </div>

            <h2 className="admin-orders-title">Recent orders</h2>
            {ordersQuery.isPending ? (
              <p className="muted-text">Loading orders…</p>
            ) : (
              <div className="tbl-wrap admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>City</th>
                      <th>Total</th>
                      <th>Placed</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(ordersQuery.data ?? []).map((order) => (
                      <tr key={order.id}>
                        <td className="mono">{order.orderNumber}</td>
                        <td>
                          {order.customerName}
                          <small className="cell-sub">{order.phone}</small>
                        </td>
                        <td>{order.city}</td>
                        <td>{formatPKR(order.total)}</td>
                        <td>{fmtDate(order.createdAt)}</td>
                        <td>
                          <select
                            className="status-select"
                            value={order.status}
                            disabled={updateStatus.isPending}
                            onChange={(e) =>
                              updateStatus.mutate({
                                orderId: order.id,
                                status: e.target.value as OrderStatus,
                              })
                            }
                            aria-label={`Status for ${order.orderNumber}`}
                          >
                            {order.status === "pending" ? (
                              <option value="pending" disabled>
                                pending
                              </option>
                            ) : null}
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(ordersQuery.data ?? []).length === 0 ? (
                  <p className="muted-text table-empty">No orders yet.</p>
                ) : null}
              </div>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
