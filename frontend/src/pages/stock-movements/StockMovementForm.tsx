
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  Package,
  Plus,
  Wallet,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import type { Product } from "../../types/product";
import type {
  MovementType,
  StockMovement,
  StockMovementCreate,
} from "../../types/stockMovement";

interface ProductPagination {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export default function StockMovementForm() {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [movementType, setMovementType] = useState<MovementType>("IN");
  const [quantity, setQuantity] = useState("1");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const result = await apiRequest<ProductPagination>(
          "/products/?page=1&limit=100"
        );

        if (active) {
          setProducts(result.items);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load products."
          );
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    };

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const selectedProduct = products.find(
    (product) => product.id === Number(productId)
  );

  const parsedQuantity = Number(quantity);

  const projectedStock = useMemo(() => {
    if (!selectedProduct || !Number.isInteger(parsedQuantity)) {
      return null;
    }

    return movementType === "IN"
      ? selectedProduct.stock_quantity + parsedQuantity
      : selectedProduct.stock_quantity - parsedQuantity;
  }, [selectedProduct, movementType, parsedQuantity]);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (!productId) {
      setError("Please select a product.");
      return;
    }

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity <= 0
    ) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (
      movementType === "OUT" &&
      selectedProduct &&
      parsedQuantity > selectedProduct.stock_quantity
    ) {
      setError(
        `Insufficient stock. Available quantity: ${selectedProduct.stock_quantity}.`
      );
      return;
    }

    const payload: StockMovementCreate = {
      movement_type: movementType,
      quantity: parsedQuantity,
      reference: reference.trim() || null,
      notes: notes.trim() || null,
    };

    setSubmitting(true);

    try {
      const created = await apiRequest<StockMovement>(
        `/products/${productId}/stock-movements`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      navigate(`/stock-movements/${created.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Stock movement could not be recorded."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">

      <div>
        <Link
          to="/stock-movements"
          className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-violet-400"
        >
          <ArrowLeft size={16} />
          Back to stock movements
        </Link>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          Record stock movement
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Add inventory or issue stock from an existing product.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
          {error}
        </div>
      )}

      {loadingProducts ? (
        <div className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--muted)]">
          <LoaderCircle size={20} className="animate-spin" />
          Loading products...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid gap-6 lg:grid-cols-[1fr_320px]"
        >
          <div className="space-y-6">

            {/* Movement type */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <h2 className="font-semibold text-[var(--text)]">
                Movement direction
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Choose whether inventory is being added or removed.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMovementType("IN")}
                  className={`rounded-xl border p-4 text-left transition ${
                    movementType === "IN"
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : "border-[var(--border)] bg-[var(--bg)] hover:border-emerald-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                      <ArrowDownLeft size={21} />
                    </div>

                    {movementType === "IN" && (
                      <CheckCircle2
                        size={18}
                        className="text-emerald-400"
                      />
                    )}
                  </div>

                  <p className="mt-4 font-semibold text-[var(--text)]">
                    Stock IN
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Add units to available inventory.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMovementType("OUT")}
                  className={`rounded-xl border p-4 text-left transition ${
                    movementType === "OUT"
                      ? "border-rose-500/50 bg-rose-500/10"
                      : "border-[var(--border)] bg-[var(--bg)] hover:border-rose-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-400">
                      <ArrowUpRight size={21} />
                    </div>

                    {movementType === "OUT" && (
                      <CheckCircle2
                        size={18}
                        className="text-rose-400"
                      />
                    )}
                  </div>

                  <p className="mt-4 font-semibold text-[var(--text)]">
                    Stock OUT
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Deduct units from available inventory.
                  </p>
                </button>
              </div>
            </motion.section>

            {/* Product and quantity */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
                  <Package size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-[var(--text)]">
                    Product and quantity
                  </h2>

                  <p className="text-xs text-[var(--muted)]">
                    Select the item and enter the movement quantity.
                  </p>
                </div>
              </div>

              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Product <span className="text-rose-400">*</span>
              </label>

              <div className="relative">
                <select
                  value={productId}
                  onChange={(event) => setProductId(event.target.value)}
                  required
                  className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 pr-10 text-sm text-[var(--text)] outline-none focus:border-violet-500"
                >
                  <option value="">Select a product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} — {product.sku}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
              </div>

              {selectedProduct && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                    <p className="text-xs text-[var(--muted)]">
                      Current stock
                    </p>
                    <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                      {selectedProduct.stock_quantity}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                    <p className="text-xs text-[var(--muted)]">
                      Reorder level
                    </p>
                    <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                      {selectedProduct.reorder_level}
                    </p>
                  </div>
                </div>
              )}

              <label className="mb-2 mt-5 block text-sm font-medium text-[var(--text)]">
                Quantity <span className="text-rose-400">*</span>
              </label>

              <input
                type="number"
                min="1"
                step="1"
                required
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
                placeholder="Enter quantity"
              />
            </motion.section>

            {/* Reference and notes */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <h2 className="font-semibold text-[var(--text)]">
                Additional information
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Optional reference and notes for audit history.
              </p>

              <label className="mb-2 mt-5 block text-sm font-medium text-[var(--text)]">
                Reference
              </label>

              <input
                type="text"
                maxLength={100}
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                placeholder="e.g. INV-2026-001 or manual adjustment"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
              />

              <label className="mb-2 mt-5 block text-sm font-medium text-[var(--text)]">
                Notes
              </label>

              <textarea
                rows={4}
                maxLength={1000}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add a reason or additional details..."
                className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
              />

              <p className="mt-1 text-right text-xs text-[var(--muted)]">
                {notes.length}/1000
              </p>
            </motion.section>
          </div>

          {/* Summary */}
          <aside>
            <div className="sticky top-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
                  <Wallet size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-[var(--text)]">
                    Movement summary
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Review before saving
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs text-[var(--muted)]">
                    Selected product
                  </p>
                  <p className="mt-1 font-semibold text-[var(--text)]">
                    {selectedProduct?.name || "Not selected"}
                  </p>
                </div>

                <div className="flex justify-between border-t border-[var(--border)] pt-4 text-sm">
                  <span className="text-[var(--muted)]">
                    Movement
                  </span>
                  <span
                    className={`font-semibold ${
                      movementType === "IN"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    {movementType}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-[var(--muted)]">
                    Quantity
                  </span>
                  <span className="font-semibold text-[var(--text)]">
                    {Number.isInteger(parsedQuantity) && parsedQuantity > 0
                      ? parsedQuantity
                      : "—"}
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <p className="text-xs text-[var(--muted)]">
                    Projected stock
                  </p>

                  <p
                    className={`mt-1 text-3xl font-bold ${
                      projectedStock === null
                        ? "text-[var(--text)]"
                        : projectedStock < 0
                          ? "text-rose-400"
                          : "text-[var(--text)]"
                    }`}
                  >
                    {projectedStock === null ? "—" : projectedStock}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Calculated preview, backend confirms final stock.
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs leading-5 text-amber-400">
                This action updates the product stock and creates a permanent movement record.
              </div>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loadingProducts ||
                  products.length === 0 ||
                  !productId ||
                  (movementType === "OUT" &&
                    projectedStock !== null &&
                    projectedStock < 0)
                }
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Saving movement...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Record movement
                  </>
                )}
              </button>

              <Link
                to="/stock-movements"
                className="mt-3 block rounded-xl border border-[var(--border)] px-4 py-3 text-center text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </Link>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
