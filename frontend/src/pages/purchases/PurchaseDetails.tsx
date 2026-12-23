
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import type { Purchase, PurchaseStatus } from "../../types/purchase";
import type { Supplier } from "../../types/supplier";
import type { Product } from "../../types/product";

const money = (value: number | string) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-PK", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function PurchaseDetails() {
  const { purchaseId } = useParams();
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [products, setProducts] = useState<Record<number, Product>>({});

  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  // Load purchase and related information
  const loadDetails = useCallback(async () => {
    if (!purchaseId) {
      setError("Purchase ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<Purchase>(
        `/purchases/${purchaseId}`
      );

      setPurchase(result);

      // Load supplier
      try {
        const supplierResult = await apiRequest<Supplier>(
          `/suppliers/${result.supplier_id}`
        );

        setSupplier(supplierResult);
      } catch {
        setSupplier(null);
      }

      // Load product details
      const productResults = await Promise.allSettled(
        result.items.map((item) =>
          apiRequest<Product>(
            `/products/${item.product_id}`
          )
        )
      );

      const productMap: Record<number, Product> = {};

      result.items.forEach((item, index) => {
        const productResult = productResults[index];

        if (productResult.status === "fulfilled") {
          productMap[item.product_id] = productResult.value;
        }
      });

      setProducts(productMap);
    } catch (err) {
      setPurchase(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load purchase details."
      );
    } finally {
      setLoading(false);
    }
  }, [purchaseId]);

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  // Cancel purchase
  const cancelPurchase = async () => {
    if (!purchase || purchase.status !== "RECEIVED") {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this purchase? The backend will validate available stock before reversing the purchase."
    );

    if (!confirmed) {
      return;
    }

    setCancelling(true);
    setError("");

    try {
      const updated = await apiRequest<Purchase>(
        `/purchases/${purchase.id}/cancel`,
        {
          method: "POST",
        }
      );

      setPurchase(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Purchase could not be cancelled."
      );
    } finally {
      setCancelling(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-[var(--muted)]">
        <LoaderCircle
          className="animate-spin"
          size={21}
        />
        Loading purchase details...
      </div>
    );
  }

  // Not found state
  if (!purchase) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
          <XCircle size={28} />
        </div>

        <h2 className="mt-4 text-xl font-semibold text-[var(--text)]">
          Purchase not found
        </h2>

        <p className="mt-2 text-sm text-[var(--muted)]">
          {error || "This purchase may not exist."}
        </p>

        <Link
          to="/purchases"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400"
        >
          <ArrowLeft size={16} />
          Back to purchases
        </Link>
      </div>
    );
  }

  const status: PurchaseStatus = purchase.status;

  const totalUnits = purchase.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">

      {/* Header */}
      <div>
        <Link
          to="/purchases"
          className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-violet-400"
        >
          <ArrowLeft size={16} />
          Back to purchases
        </Link>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-violet-300">
              <ShoppingBag size={14} />
              PURCHASE DETAILS
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
              PUR-{String(purchase.id).padStart(5, "0")}
            </h1>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Purchase record #{purchase.id}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
                status === "RECEIVED"
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-rose-500/20 bg-rose-500/10 text-rose-400"
              }`}
            >
              {status === "RECEIVED" ? (
                <CheckCircle2 size={16} />
              ) : (
                <XCircle size={16} />
              )}

              {status}
            </span>

            {isAdmin && purchase.status === "RECEIVED" && (
              <button
                type="button"
                onClick={() => void cancelPurchase()}
                disabled={cancelling}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 px-4 py-2.5 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cancelling ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <XCircle size={16} />
                )}

                Cancel purchase
              </button>
            )}

            <button
              type="button"
              onClick={() => void loadDetails()}
              disabled={loading}
              title="Refresh"
              className="rounded-xl border border-[var(--border)] p-2.5 text-[var(--muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
          {error}
        </div>
      )}

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <CalendarDays size={20} className="text-violet-400" />

          <p className="mt-4 text-xs text-[var(--muted)]">
            Created on
          </p>

          <p className="mt-1 text-sm font-semibold text-[var(--text)]">
            {new Date(purchase.created_at).toLocaleDateString("en-PK")}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <Package size={20} className="text-sky-400" />

          <p className="mt-4 text-xs text-[var(--muted)]">
            Product lines
          </p>

          <p className="mt-1 text-2xl font-bold text-[var(--text)]">
            {purchase.items.length}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <ShoppingBag size={20} className="text-emerald-400" />

          <p className="mt-4 text-xs text-[var(--muted)]">
            Total units
          </p>

          <p className="mt-1 text-2xl font-bold text-[var(--text)]">
            {totalUnits}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <Wallet size={20} className="text-violet-400" />

          <p className="mt-4 text-xs text-[var(--muted)]">
            Purchase total
          </p>

          <p className="mt-1 text-xl font-bold text-[var(--text)]">
            {money(purchase.total_amount)}
          </p>
        </motion.div>
      </div>

      {/* Main content */}
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">

        {/* Items table */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="border-b border-[var(--border)] p-5">
            <h2 className="font-semibold text-[var(--text)]">
              Purchased products
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Products and costs included in this purchase.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[var(--bg)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-4 font-medium">
                    Product
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Quantity
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Unit cost
                  </th>

                  <th className="px-5 py-4 text-right font-medium">
                    Subtotal
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border)]">
                {purchase.items.map((item) => {
                  const product = products[item.product_id];

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[var(--surface-hover)]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                            <Package size={18} />
                          </div>

                          <div>
                            <p className="font-medium text-[var(--text)]">
                              {product?.name ||
                                `Product #${item.product_id}`}
                            </p>

                            <p className="mt-1 text-xs text-[var(--muted)]">
                              {product?.sku ||
                                `Product ID: ${item.product_id}`}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[var(--text)]">
                        {item.quantity}
                      </td>

                      <td className="px-5 py-4 text-sm text-[var(--muted)]">
                        {money(item.unit_cost)}
                      </td>

                      <td className="px-5 py-4 text-right text-sm font-semibold text-[var(--text)]">
                        {money(item.subtotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg)] px-5 py-5">
            <span className="text-sm font-medium text-[var(--muted)]">
              Purchase total
            </span>

            <span className="text-xl font-bold text-[var(--text)]">
              {money(purchase.total_amount)}
            </span>
          </div>
        </section>

        {/* Right sidebar */}
        <aside className="space-y-5">

          {/* Supplier card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
                <Truck size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-[var(--text)]">
                  Supplier
                </h2>

                <p className="text-xs text-[var(--muted)]">
                  Purchase source
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="font-semibold text-[var(--text)]">
                {supplier?.company_name ||
                  `Supplier #${purchase.supplier_id}`}
              </p>

              <p className="mt-1 text-sm text-[var(--muted)]">
                {supplier?.contact_person ||
                  "Contact person not available"}
              </p>

              {supplier?.email && (
                <p className="mt-3 break-all text-sm text-[var(--muted)]">
                  {supplier.email}
                </p>
              )}

              {supplier?.phone && (
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {supplier.phone}
                </p>
              )}
            </div>

            <Link
              to={`/suppliers/${purchase.supplier_id}`}
              className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-violet-500/40 hover:text-violet-400"
            >
              View supplier
            </Link>
          </div>

          {/* Activity card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-5 flex items-center gap-2">
              <Clock3
                size={18}
                className="text-violet-400"
              />

              <h2 className="font-semibold text-[var(--text)]">
                Activity
              </h2>
            </div>

            <div className="relative space-y-5 border-l border-[var(--border)] pl-5">

              <div className="relative">
                <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-[var(--surface)]" />

                <p className="text-sm font-medium text-[var(--text)]">
                  Purchase created
                </p>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {formatDate(purchase.created_at)}
                </p>
              </div>

              {purchase.status === "CANCELLED" && (
                <div className="relative">
                  <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-rose-400 ring-4 ring-[var(--surface)]" />

                  <p className="text-sm font-medium text-[var(--text)]">
                    Purchase cancelled
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Last updated: {formatDate(purchase.updated_at)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
