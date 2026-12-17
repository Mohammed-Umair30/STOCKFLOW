
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  LoaderCircle,
  Package,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import type { Product } from "../../types/product";
import type {
  StockMovementPagination,
} from "../../types/stockMovement";

const dateFormat = (value: string) =>
  new Date(value).toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

interface ProductPagination {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export default function StockMovementsPage() {
  const [data, setData] = useState<StockMovementPagination | null>(null);
  const [products, setProducts] = useState<Record<number, Product>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [movementType, setMovementType] = useState("");
  const [productId, setProductId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [page, setPage] = useState(1);
  const limit = 10;

  const loadMovements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

      if (search.trim()) params.set("search", search.trim());
      if (movementType) params.set("movement_type", movementType);
      if (productId) params.set("product_id", productId);
      if (startDate) params.set("start_date", startDate);
      if (endDate) params.set("end_date", endDate);

      const result = await apiRequest<StockMovementPagination>(
        `/stock-movements?${params.toString()}`
      );

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load stock movements."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, movementType, productId, startDate, endDate]);

  useEffect(() => {
    void loadMovements();
  }, [loadMovements]);

  // Load product names for movement rows and filter
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const result = await apiRequest<ProductPagination>(
          "/products/?page=1&limit=100"
        );

        if (!active) return;

        const productMap: Record<number, Product> = {};

        result.items.forEach((product) => {
          productMap[product.id] = product;
        });

        setProducts(productMap);
      } catch {
        // Movement data remains usable without product names.
      }
    };

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const resetFilters = () => {
    setSearch("");
    setMovementType("");
    setProductId("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const hasFilters =
    search || movementType || productId || startDate || endDate;

  const movements = data?.items || [];

  const incoming = movements
    .filter((item) => item.movement_type === "IN")
    .reduce((sum, item) => sum + item.quantity, 0);

  const outgoing = movements
    .filter((item) => item.movement_type === "OUT")
    .reduce((sum, item) => sum + item.quantity, 0);

  const netChange = incoming - outgoing;

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">

      {/* Heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-violet-300">
            <ArrowLeftRight size={14} />
            INVENTORY CONTROL
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            Stock movements
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Track every inventory addition and deduction.
          </p>
        </div>

        <Link
          to="/stock-movements/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400"
        >
          <Plus size={18} />
          Record movement
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => void loadMovements()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--muted)]">
              Total movements
            </span>
            <ArrowLeftRight size={20} className="text-violet-400" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[var(--text)]">
            {data?.total ?? "—"}
          </p>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Matching records
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--muted)]">
              Stock received
            </span>
            <TrendingUp size={20} className="text-emerald-400" />
          </div>

          <p className="mt-4 text-3xl font-bold text-emerald-400">
            +{incoming}
          </p>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Current page quantities
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--muted)]">
              Stock issued
            </span>
            <TrendingDown size={20} className="text-rose-400" />
          </div>

          <p className="mt-4 text-3xl font-bold text-rose-400">
            -{outgoing}
          </p>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Current page quantities
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--muted)]">
              Net stock change
            </span>
            <Package size={20} className="text-sky-400" />
          </div>

          <p
            className={`mt-4 text-3xl font-bold ${
              netChange >= 0
                ? "text-emerald-400"
                : "text-rose-400"
            }`}
          >
            {netChange > 0 ? "+" : ""}
            {netChange}
          </p>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Current page net quantity
          </p>
        </motion.div>
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={17} className="text-violet-400" />
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Filter movements
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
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
              placeholder="Search reference or notes..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-violet-500"
            />
          </div>

          <select
            value={movementType}
            onChange={(event) => {
              setMovementType(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
          >
            <option value="">All movement types</option>
            <option value="IN">Stock IN</option>
            <option value="OUT">Stock OUT</option>
          </select>

          <select
            value={productId}
            onChange={(event) => {
              setProductId(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
          >
            <option value="">All products</option>

            {Object.values(products).map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-sm text-[var(--muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              <X size={16} />
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
            <CalendarDays size={16} className="text-[var(--muted)]" />
            <span className="text-xs text-[var(--muted)]">From</span>
            <input
              type="date"
              value={startDate}
              onChange={(event) => {
                setStartDate(event.target.value);
                setPage(1);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text)] outline-none"
            />
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
            <CalendarDays size={16} className="text-[var(--muted)]" />
            <span className="text-xs text-[var(--muted)]">To</span>
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => {
                setEndDate(event.target.value);
                setPage(1);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text)] outline-none"
            />
          </label>
        </div>
      </section>

      {/* Movement table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5">
          <div>
            <h2 className="font-semibold text-[var(--text)]">
              Movement history
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Latest inventory transactions
            </p>
          </div>

          <span className="rounded-lg bg-[var(--bg)] px-3 py-2 text-xs text-[var(--muted)]">
            {data?.total ?? 0} records
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[var(--muted)]">
            <LoaderCircle size={20} className="animate-spin" />
            Loading movement history...
          </div>
        ) : movements.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-violet-500/10 p-4 text-violet-400">
              <ArrowLeftRight size={28} />
            </div>

            <h3 className="mt-4 font-semibold text-[var(--text)]">
              No stock movements found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              Try changing your filters or record your first stock movement.
            </p>

            <Link
              to="/stock-movements/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Record movement
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[var(--bg)] text-xs uppercase tracking-wider text-[var(--muted)]">
                  <tr>
                    <th className="px-5 py-4 font-medium">Movement</th>
                    <th className="px-5 py-4 font-medium">Product</th>
                    <th className="px-5 py-4 font-medium">Quantity</th>
                    <th className="px-5 py-4 font-medium">Stock change</th>
                    <th className="px-5 py-4 font-medium">Reference</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 text-right font-medium">View</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {movements.map((movement) => {
                    const isIn = movement.movement_type === "IN";
                    const product = products[movement.product_id];

                    return (
                      <tr
                        key={movement.id}
                        className="transition hover:bg-[var(--surface-hover)]"
                      >
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                              isIn
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-rose-500/10 text-rose-400"
                            }`}
                          >
                            {isIn ? (
                              <ArrowDownLeft size={14} />
                            ) : (
                              <ArrowUpRight size={14} />
                            )}
                            {movement.movement_type}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-[var(--text)]">
                            {product?.name ||
                              `Product #${movement.product_id}`}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {product?.sku || `ID ${movement.product_id}`}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`font-semibold ${
                              isIn
                                ? "text-emerald-400"
                                : "text-rose-400"
                            }`}
                          >
                            {isIn ? "+" : "-"}
                            {movement.quantity}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                            <span>{movement.previous_stock}</span>
                            <ArrowRight size={13} />
                            <span className="font-semibold text-[var(--text)]">
                              {movement.new_stock}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-[var(--muted)]">
                          {movement.reference || "—"}
                        </td>

                        <td className="px-5 py-4 text-xs text-[var(--muted)]">
                          {dateFormat(movement.created_at)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <Link
                            to={`/stock-movements/${movement.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text)] transition hover:border-violet-500/40 hover:text-violet-400"
                          >
                            Details
                            <ArrowRight size={13} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-4">
              <p className="text-xs text-[var(--muted)]">
                Page {data?.page || 1} of {data?.total_pages || 1}
                {" · "}
                {data?.total || 0} total records
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:bg-[var(--surface-hover)] disabled:opacity-30"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="min-w-9 text-center text-sm font-semibold text-[var(--text)]">
                  {page}
                </span>

                <button
                  type="button"
                  disabled={page >= (data?.total_pages || 1)}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:bg-[var(--surface-hover)] disabled:opacity-30"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
