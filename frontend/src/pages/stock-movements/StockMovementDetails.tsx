
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Package,
  RefreshCw,
  XCircle,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import type { Product } from "../../types/product";
import type { StockMovement } from "../../types/stockMovement";

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-PK", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function StockMovementDetails() {
  const { movementId } = useParams();

  const [movement, setMovement] = useState<StockMovement | null>(null);
  const [product, setProduct] = useState<Product | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDetails = useCallback(async () => {
    if (!movementId) {
      setError("Movement ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<StockMovement>(
        `/stock-movements/${movementId}`
      );

      setMovement(result);

      try {
        const productResult = await apiRequest<Product>(
          `/products/${result.product_id}`
        );

        setProduct(productResult);
      } catch {
        setProduct(null);
      }
    } catch (err) {
      setMovement(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load movement details."
      );
    } finally {
      setLoading(false);
    }
  }, [movementId]);

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-[var(--muted)]">
        <LoaderCircle size={20} className="animate-spin" />
        Loading movement details...
      </div>
    );
  }

  if (!movement) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
          <XCircle size={28} />
        </div>

        <h2 className="mt-4 text-xl font-semibold text-[var(--text)]">
          Movement not found
        </h2>

        <p className="mt-2 text-sm text-[var(--muted)]">
          {error || "This stock movement does not exist."}
        </p>

        <Link
          to="/stock-movements"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          Back to movements
        </Link>
      </div>
    );
  }

  const isIn = movement.movement_type === "IN";

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">

      {/* Header */}
      <div>
        <Link
          to="/stock-movements"
          className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-violet-400"
        >
          <ArrowLeft size={16} />
          Back to stock movements
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-violet-300">
              <Package size={14} />
              MOVEMENT DETAILS
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
              MOV-{String(movement.id).padStart(5, "0")}
            </h1>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Inventory transaction #{movement.id}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
                isIn
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-rose-500/20 bg-rose-500/10 text-rose-400"
              }`}
            >
              {isIn ? (
                <ArrowDownLeft size={16} />
              ) : (
                <ArrowUpRight size={16} />
              )}
              STOCK {movement.movement_type}
            </span>

            <button
              type="button"
              onClick={() => void loadDetails()}
              title="Refresh"
              className="rounded-xl border border-[var(--border)] p-2.5 text-[var(--muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
          {error}
        </div>
      )}

      {/* Main highlight */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`overflow-hidden rounded-2xl border p-6 sm:p-8 ${
          isIn
            ? "border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-[var(--surface)]"
            : "border-rose-500/20 bg-gradient-to-br from-rose-500/10 to-[var(--surface)]"
        }`}
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-[var(--muted)]">
              Quantity {isIn ? "added to" : "removed from"} inventory
            </p>

            <p
              className={`mt-2 text-5xl font-bold tracking-tight ${
                isIn ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {isIn ? "+" : "-"}
              {movement.quantity}
            </p>

            <p className="mt-3 text-sm text-[var(--muted)]">
              {product?.name || `Product #${movement.product_id}`}
            </p>
          </div>

          <div
            className={`flex h-20 w-20 items-center justify-center rounded-3xl ${
              isIn
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-rose-500/10 text-rose-400"
            }`}
          >
            {isIn ? (
              <ArrowDownLeft size={42} />
            ) : (
              <ArrowUpRight size={42} />
            )}
          </div>
        </div>
      </motion.section>

      {/* Stock calculation */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="font-semibold text-[var(--text)]">
            Stock level calculation
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Recorded inventory before and after this movement.
          </p>
        </div>

        <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
            <p className="text-xs text-[var(--muted)]">
              Previous stock
            </p>

            <p className="mt-2 text-3xl font-bold text-[var(--text)]">
              {movement.previous_stock}
            </p>
          </div>

          <div className="hidden text-[var(--muted)] sm:block">
            <ArrowRight size={20} />
          </div>

          <div
            className={`rounded-xl border p-5 ${
              isIn
                ? "border-emerald-500/20 bg-emerald-500/5"
                : "border-rose-500/20 bg-rose-500/5"
            }`}
          >
            <p className="text-xs text-[var(--muted)]">
              Movement quantity
            </p>

            <p
              className={`mt-2 text-3xl font-bold ${
                isIn ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {isIn ? "+" : "-"}
              {movement.quantity}
            </p>
          </div>

          <div className="hidden text-[var(--muted)] sm:block">
            <ArrowRight size={20} />
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">
            <p className="text-xs text-[var(--muted)]">
              New stock
            </p>

            <p className="mt-2 text-3xl font-bold text-violet-400">
              {movement.new_stock}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 text-xs text-emerald-400">
          <CheckCircle2 size={15} />
          Stock levels recorded by the backend.
        </div>
      </section>

      {/* Information grid */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Product information */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
              <Package size={20} />
            </div>

            <h2 className="font-semibold text-[var(--text)]">
              Product information
            </h2>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs text-[var(--muted)]">
                Product name
              </p>
              <p className="mt-1 font-semibold text-[var(--text)]">
                {product?.name || `Product #${movement.product_id}`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[var(--muted)]">
                  SKU
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--text)]">
                  {product?.sku || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">
                  Product ID
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--text)]">
                  {movement.product_id}
                </p>
              </div>
            </div>

            <Link
              to={`/products/${movement.product_id}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-violet-500/40 hover:text-violet-400"
            >
              View product
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        {/* Reference information */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-500/10 p-2.5 text-sky-400">
              <CalendarDays size={20} />
            </div>

            <h2 className="font-semibold text-[var(--text)]">
              Transaction information
            </h2>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs text-[var(--muted)]">
                Reference
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--text)]">
                {movement.reference || "No reference provided"}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--muted)]">
                Created at
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--text)]">
                {formatDate(movement.created_at)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--muted)]">
                Movement ID
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--text)]">
                #{movement.id}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Notes */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex items-center gap-3">
          <Clock3 size={19} className="text-violet-400" />

          <h2 className="font-semibold text-[var(--text)]">
            Movement notes
          </h2>
        </div>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[var(--muted)]">
          {movement.notes || "No additional notes were recorded."}
        </p>
      </section>
    </div>
  );
}
