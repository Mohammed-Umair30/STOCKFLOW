
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  Plus,
  Search,
  Eye,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Package,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Order, OrderPagination, OrderStatus } from "../../types/order";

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

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function OrdersPage() {
  const { user } = useAuth();
  const isAdminOrStaff = user?.role === "admin" || user?.role === "staff";

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const limit = 10;

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (status !== "ALL") {
        params.set("order_status", status);
      }

      const response = await apiRequest<OrderPagination>(
        `/orders/?${params.toString()}`
      );

      setOrders(response.items);
      setTotal(response.total);
      setTotalPages(Math.max(response.total_pages, 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleCancel = async (order: Order) => {
    if (order.status === "CANCELLED") return;

    const confirmed = window.confirm(
      `Cancel order #${order.id}? This action may affect inventory stock.`
    );

    if (!confirmed) return;

    try {
      setCancellingId(order.id);
      setError("");

      await apiRequest<Order>(`/orders/${order.id}/cancel`, {
        method: "POST",
      });

      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel order."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedCount = orders.filter(
    (order) => order.status === "CONFIRMED"
  ).length;

  const pendingCount = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const cancelledCount = orders.filter(
    (order) => order.status === "CANCELLED"
  ).length;

  const totalValue = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + Number(order.total_amount), 0);

  const statusOptions = [
    { value: "ALL", label: "All Orders" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "PENDING", label: "Pending" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

  return (
    <div className="space-y-7 pb-8">
      {/* Premium Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              <ShoppingCart size={15} />
              Sales Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Orders
              <span className="ml-2 text-[var(--accent)]">.</span>
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 muted">
              Track customer orders, monitor fulfillment status and manage
              your sales operations from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => void loadOrders()}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-medium transition hover:bg-[var(--surface-hover)]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            {isAdminOrStaff && (
              <Link
                to="/orders/new"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--accent)]/20 transition hover:-translate-y-0.5 hover:opacity-90"
              >
                <Plus size={18} />
                Create Order
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        </div>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Orders"
          value={total.toLocaleString()}
          detail="Matching records"
          icon={<ShoppingCart size={21} />}
          accent="violet"
          index={0}
        />

        <MetricCard
          title="Confirmed"
          value={confirmedCount.toLocaleString()}
          detail="On this page"
          icon={<CheckCircle2 size={21} />}
          accent="green"
          index={1}
        />

        <MetricCard
          title="Pending"
          value={pendingCount.toLocaleString()}
          detail="On this page"
          icon={<Clock3 size={21} />}
          accent="amber"
          index={2}
        />

        <MetricCard
          title="Cancelled"
          value={cancelledCount.toLocaleString()}
          detail="On this page"
          icon={<XCircle size={21} />}
          accent="red"
          index={3}
        />
      </div>

      {/* Revenue Summary */}
      <div className="surface flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-500">
            <Package size={23} />
          </div>

          <div>
            <p className="text-sm muted">
              Active order value on current page
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">
              {formatCurrency(totalValue)}
            </h2>
          </div>
        </div>

        <p className="max-w-xs text-xs leading-5 muted">
          This value excludes cancelled orders and only includes the
          currently displayed page.
        </p>
      </div>

      {/* Search and Status Filters */}
      <div className="surface space-y-4 rounded-2xl border border-[var(--border)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 muted"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search orders..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center gap-2 text-xs muted">
            <CalendarDays size={16} />
            Order records
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                setStatus(option.value);
                setPage(1);
              }}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                status === option.value
                  ? "bg-[var(--accent)] text-white shadow-md shadow-[var(--accent)]/20"
                  : "border border-[var(--border)] muted hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Orders Table */}
      <div className="surface overflow-hidden rounded-2xl border border-[var(--border)]">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">Order Directory</h2>
            <p className="mt-1 text-xs muted">
              Review and manage customer transactions.
            </p>
          </div>

          <span className="text-xs muted">
            {total} matching records
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-72 items-center justify-center gap-3 muted">
            <RefreshCw className="animate-spin" size={20} />
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 rounded-2xl bg-[var(--accent)]/10 p-4 text-[var(--accent)]">
              <ShoppingCart size={30} />
            </div>

            <h3 className="font-semibold">No orders found</h3>

            <p className="mt-2 max-w-sm text-sm muted">
              There are no matching orders. Try changing the search or
              status filter.
            </p>

            <Link
              to="/orders/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Create First Order
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[var(--bg)] text-[11px] uppercase tracking-wider muted">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Order Date</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order, index) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.035 }}
                    className="border-t border-[var(--border)] transition hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold">ORD-{order.id}</p>
                      <p className="mt-1 text-xs muted">
                        ID #{order.id}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        Customer #{order.customer_id}
                      </p>
                      <p className="mt-1 text-xs muted">
                        Customer ID {order.customer_id}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2">
                        <Package size={15} className="muted" />
                        {order.items?.length || 0} items
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="flex items-center gap-2 muted">
                        <CalendarDays size={14} />
                        {formatDate(order.created_at)}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-semibold tabular-nums">
                      {formatCurrency(Number(order.total_amount))}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                          statusStyles[order.status] ||
                          "border-[var(--border)] muted"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/orders/${order.id}`}
                          title="View order"
                          className="rounded-lg border border-[var(--border)] p-2 transition hover:bg-[var(--surface-hover)]"
                        >
                          <Eye size={16} />
                        </Link>

                        {order.status !== "CANCELLED" && (
                          <button
                            onClick={() => void handleCancel(order)}
                            disabled={cancellingId === order.id}
                            title="Cancel order"
                            className="rounded-lg border border-red-500/20 p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            {cancellingId === order.id ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <XCircle size={16} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] p-4 sm:flex-row">
          <p className="text-xs muted">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-[var(--border)] p-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm font-medium">{page}</span>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-[var(--border)] p-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  detail,
  icon,
  accent,
  index,
}: {
  title: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
  accent: "violet" | "green" | "amber" | "red";
  index: number;
}) {
  const styles = {
    violet: "bg-violet-500/10 text-violet-500",
    green: "bg-emerald-500/10 text-emerald-500",
    amber: "bg-amber-500/10 text-amber-500",
    red: "bg-red-500/10 text-red-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="surface rounded-2xl border border-[var(--border)] p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm muted">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight tabular-nums">
            {value}
          </h3>
          <p className="mt-2 text-xs muted">{detail}</p>
        </div>

        <div className={`rounded-xl p-3 ${styles[accent]}`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
