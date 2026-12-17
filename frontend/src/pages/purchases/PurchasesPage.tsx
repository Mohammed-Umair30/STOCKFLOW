
import { useCallback, useEffect, useState } from "react";
import type { ElementType } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Wallet,
  XCircle,
  ChevronDown,
  Truck,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { PurchasePagination, PurchaseStatus } from "../../types/purchase";

const money = (value: number | string) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const dateLabel = (value: string) =>
  new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const statusStyle: Record<PurchaseStatus, string> = {
  RECEIVED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  CANCELLED:
    "border-rose-500/20 bg-rose-500/10 text-rose-400",
};

function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ElementType;
  accent: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition duration-200 hover:-translate-y-1 hover:border-violet-500/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">{title}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--text)]">
            {value}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">{detail}</p>
        </div>

        <div className={`rounded-xl p-3 ${accent}`}>
          <Icon size={20} />
        </div>
      </div>
    </motion.div>
  );
}

export default function PurchasesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [data, setData] = useState<PurchasePagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const loadPurchases = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (status) {
        params.set("purchase_status", status);
      }

      const result = await apiRequest<PurchasePagination>(
        `/purchases/?${params.toString()}`
      );

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load purchase records."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPurchases();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadPurchases]);

  const purchases = data?.items ?? [];

  const receivedCount = purchases.filter(
    (purchase) => purchase.status === "RECEIVED"
  ).length;

  const cancelledCount = purchases.filter(
    (purchase) => purchase.status === "CANCELLED"
  ).length;

  const receivedValue = purchases
    .filter((purchase) => purchase.status === "RECEIVED")
    .reduce(
      (sum, purchase) => sum + Number(purchase.total_amount),
      0
    );

  const totalPages = Math.max(data?.total_pages ?? 1, 1);

  return (
    <div className="space-y-7 pb-10">

      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-600/20 via-[var(--surface)] to-[var(--surface)] p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-violet-300">
              <ShoppingBag size={14} />
              PROCUREMENT CENTER
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
              Purchases
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
              Manage supplier purchases, monitor incoming inventory
              and track your procurement activity.
            </p>
          </div>

          {isAdmin && (
            <Link
              to="/purchases/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400"
            >
              <Plus size={18} />
              New purchase
            </Link>
          )}
        </div>
      </motion.section>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total purchases"
          value={String(data?.total ?? 0)}
          detail="Matching records"
          icon={ShoppingBag}
          accent="bg-violet-500/10 text-violet-400"
        />

        <MetricCard
          title="Received"
          value={String(receivedCount)}
          detail="On current page"
          icon={Package}
          accent="bg-emerald-500/10 text-emerald-400"
        />

        <MetricCard
          title="Cancelled"
          value={String(cancelledCount)}
          detail="On current page"
          icon={XCircle}
          accent="bg-rose-500/10 text-rose-400"
        />

        <MetricCard
          title="Received value"
          value={money(receivedValue)}
          detail="Current page only"
          icon={Wallet}
          accent="bg-sky-500/10 text-sky-400"
        />
      </div>

      {/* Purchase Table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)]">
              Purchase records
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Search and review procurement history.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search purchases..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-violet-500 sm:w-64"
              />
            </div>

            <div className="relative">
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-4 pr-10 text-sm text-[var(--text)] outline-none focus:border-violet-500 sm:w-44"
              >
                <option value="">All statuses</option>
                <option value="RECEIVED">Received</option>
                <option value="CANCELLED">Cancelled</option>
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadPurchases()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-hover)] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[var(--bg)] text-xs uppercase tracking-wider text-[var(--muted)]">
              <tr>
                <th className="px-6 py-4 font-medium">Purchase</th>
                <th className="px-6 py-4 font-medium">Supplier</th>
                <th className="px-6 py-4 font-medium">Items</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Total amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center text-sm text-[var(--muted)]"
                  >
                    Loading purchase records...
                  </td>
                </tr>
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="rounded-2xl bg-violet-500/10 p-4 text-violet-400">
                        <ShoppingBag size={26} />
                      </div>

                      <p className="mt-4 font-semibold text-[var(--text)]">
                        No purchases found
                      </p>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Try another search or create your first purchase.
                      </p>

                      {isAdmin && (
                        <Link
                          to="/purchases/new"
                          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400"
                        >
                          <Plus size={16} />
                          Create purchase
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                purchases.map((purchase) => (
                  <tr
                    key={purchase.id}
                    className="transition hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[var(--text)]">
                        PUR-{String(purchase.id).padStart(5, "0")}
                      </p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Purchase #{purchase.id}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-[var(--text)]">
                        <Truck size={15} className="text-[var(--muted)]" />
                        Supplier #{purchase.supplier_id}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-[var(--text)]">
                      {purchase.items?.length ?? 0} products
                    </td>

                    <td className="px-6 py-4 text-sm text-[var(--muted)]">
                      {dateLabel(purchase.created_at)}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-[var(--text)]">
                      {money(purchase.total_amount)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyle[purchase.status]}`}
                      >
                        {purchase.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/purchases/${purchase.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text)] transition hover:border-violet-500/40 hover:text-violet-400"
                      >
                        <Eye size={14} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[var(--muted)]">
            Showing {purchases.length} of {data?.total ?? 0} purchases
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-[var(--border)] p-2 text-[var(--text)] transition hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={16} />
            </button>

            <span className="px-2 text-sm text-[var(--muted)]">
              Page {data?.page ?? page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-[var(--border)] p-2 text-[var(--text)] transition hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
