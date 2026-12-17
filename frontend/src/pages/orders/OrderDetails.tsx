
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Package,
  ShoppingCart,
  UserRound,
  XCircle,
  AlertCircle,
  RefreshCw,
  Ban,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Order, OrderStatus } from "../../types/order";
import type { Customer } from "../../types/customer";
import type { ProductPagination } from "../../types/product";

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  CONFIRMED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  CANCELLED: "bg-red-500/10 text-red-500 border-red-500/20",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(value);
}

export default function OrderDetails() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const isAdminOrStaff = user?.role === "admin" || user?.role === "staff";

  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [productNames, setProductNames] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrderDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const orderResponse = await apiRequest<Order>(
          `/orders/${orderId}`
        );

        setOrder(orderResponse);

        const [customerResult, productsResult] = await Promise.allSettled([
          apiRequest<Customer>(`/customers/${orderResponse.customer_id}`),
          apiRequest<ProductPagination>("/products/?page=1&limit=100"),
        ]);

        if (customerResult.status === "fulfilled") {
          setCustomer(customerResult.value);
        }

        if (productsResult.status === "fulfilled") {
          const names: Record<number, string> = {};

          productsResult.value.items.forEach((product) => {
            names[product.id] = product.name;
          });

          setProductNames(names);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadOrderDetails();
  }, [orderId]);

  const handleCancel = async () => {
    if (!order || order.status === "CANCELLED") return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${order.id}?`
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");

      const updatedOrder = await apiRequest<Order>(
        `/orders/${order.id}/cancel`,
        { method: "POST" }
      );

      setOrder(updatedOrder);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel order."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-sm muted">
        <RefreshCw size={20} className="animate-spin" />
        Loading order details...
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="space-y-4">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm muted"
        >
          <ArrowLeft size={17} />
          Back to Orders
        </Link>

        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error}
        </div>
      </div>
    );
  }

  if (!order) return null;

  const statusIcon =
    order.status === "CONFIRMED" ? (
      <CheckCircle2 size={18} />
    ) : order.status === "PENDING" ? (
      <Clock3 size={18} />
    ) : (
      <XCircle size={18} />
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/orders"
            className="mb-4 inline-flex items-center gap-2 text-sm muted transition hover:text-[var(--text)]"
          >
            <ArrowLeft size={17} />
            Back to Orders
          </Link>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Order Management
          </p>

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Order #ORD-{order.id}
          </h1>

          <p className="mt-1 text-sm muted">
            Complete transaction information and order items.
          </p>
        </div>

        {isAdminOrStaff && order.status !== "CANCELLED" && (
          <button
            onClick={() => void handleCancel()}
            disabled={cancelling}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            {cancelling ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Ban size={17} />
            )}
            Cancel Order
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Order Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--accent)]/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-[var(--accent)]/10 p-4 text-[var(--accent)]">
              <ShoppingCart size={29} />
            </div>

            <div>
              <p className="text-xs muted">ORDER REFERENCE</p>
              <h2 className="mt-1 text-2xl font-bold">
                ORD-{order.id}
              </h2>
              <p className="mt-1 text-xs muted">
                Customer #{order.customer_id}
              </p>
            </div>
          </div>

          <div>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                statusStyles[order.status]
              }`}
            >
              {statusIcon}
              {order.status}
            </span>

            <p className="mt-3 text-xs muted">
              Placed on{" "}
              {new Date(order.created_at).toLocaleString("en-PK")}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          {/* Items */}
          <section className="surface overflow-hidden rounded-2xl border border-[var(--border)]">
            <div className="border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[var(--accent)]/10 p-2.5 text-[var(--accent)]">
                  <Package size={20} />
                </div>

                <div>
                  <h2 className="font-semibold">Order Items</h2>
                  <p className="mt-1 text-xs muted">
                    {order.items.length} product lines
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg)] text-[var(--accent)]">
                      <Package size={20} />
                    </div>

                    <div>
                      <p className="font-semibold">
                        {productNames[item.product_id] ||
                          `Product #${item.product_id}`}
                      </p>

                      <p className="mt-1 text-xs muted">
                        Product ID: {item.product_id} · Quantity: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-xs muted">Unit Price</p>
                      <p className="mt-1 text-sm font-medium">
                        {formatCurrency(Number(item.unit_price))}
                      </p>
                    </div>

                    <div className="min-w-28 text-right">
                      <p className="text-xs muted">Subtotal</p>
                      <p className="mt-1 font-bold tabular-nums">
                        {formatCurrency(Number(item.subtotal))}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg)] p-5">
              <div>
                <p className="text-sm muted">Order Total</p>
                <p className="mt-1 text-xs muted">
                  {order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )}{" "}
                  total units
                </p>
              </div>

              <p className="text-2xl font-bold tracking-tight text-[var(--accent)] tabular-nums">
                {formatCurrency(Number(order.total_amount))}
              </p>
            </div>
          </section>

          {/* Order Timeline */}
          <section className="surface rounded-2xl border border-[var(--border)] p-5">
            <h2 className="font-semibold">Order Activity</h2>
            <p className="mt-1 text-xs muted">
              Recorded order timestamps and current status.
            </p>

            <div className="mt-6 space-y-5">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                  <ShoppingCart size={17} />
                </div>

                <div>
                  <p className="text-sm font-medium">Order Created</p>
                  <p className="mt-1 text-xs muted">
                    {new Date(order.created_at).toLocaleString("en-PK")}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    order.status === "CANCELLED"
                      ? "bg-red-500/10 text-red-500"
                      : "bg-emerald-500/10 text-emerald-500"
                  }`}
                >
                  {order.status === "CANCELLED" ? (
                    <XCircle size={17} />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Current Status: {order.status}
                  </p>
                  <p className="mt-1 text-xs muted">
                    Last updated:{" "}
                    {new Date(order.updated_at).toLocaleString("en-PK")}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <section className="surface rounded-2xl border border-[var(--border)] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[var(--accent)]/10 p-2.5 text-[var(--accent)]">
                <UserRound size={20} />
              </div>

              <div>
                <h2 className="font-semibold">Customer</h2>
                <p className="text-xs muted">Customer information</p>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--border)] pt-4">
              <p className="font-semibold">
                {customer?.full_name || `Customer #${order.customer_id}`}
              </p>

              {customer?.email && (
                <p className="mt-2 break-all text-sm muted">
                  {customer.email}
                </p>
              )}

              {customer?.phone && (
                <p className="mt-2 text-sm muted">{customer.phone}</p>
              )}

              {customer?.address && (
                <p className="mt-3 text-xs leading-5 muted">
                  {customer.address}
                </p>
              )}

              <Link
                to={`/customers/${order.customer_id}`}
                className="mt-5 inline-flex items-center text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                View Customer Profile
              </Link>
            </div>
          </section>

          <section className="surface rounded-2xl border border-[var(--border)] p-5">
            <h2 className="font-semibold">Order Information</h2>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs muted">Order ID</p>
                <p className="mt-1 text-sm font-medium">#{order.id}</p>
              </div>

              <div>
                <p className="text-xs muted">Created At</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                  <CalendarDays size={15} className="muted" />
                  {new Date(order.created_at).toLocaleDateString("en-PK")}
                </p>
              </div>

              <div>
                <p className="text-xs muted">Last Updated</p>
                <p className="mt-1 text-sm font-medium">
                  {new Date(order.updated_at).toLocaleDateString("en-PK")}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
