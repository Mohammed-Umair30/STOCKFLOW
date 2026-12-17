
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ShoppingCart,
  Package,
  Save,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import type { Customer, CustomerPagination } from "../../types/customer";
import type { Product, ProductPagination } from "../../types/product";
import type { Order, OrderCreate } from "../../types/order";

interface OrderLine {
  product_id: number;
  quantity: number;
}

export default function OrderForm() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState<OrderLine[]>([
    { product_id: 0, quantity: 1 },
  ]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoading(true);
        setError("");

        const [customerResponse, productResponse] = await Promise.all([
          apiRequest<CustomerPagination>("/customers/?page=1&limit=100"),
          apiRequest<ProductPagination>("/products/?page=1&limit=100"),
        ]);

        setCustomers(
          customerResponse.items.filter((customer) => customer.is_active)
        );

        setProducts(
          productResponse.items.filter(
            (product) => product.stock_quantity > 0
          )
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load customers and products."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadOptions();
  }, []);

  const estimate = useMemo(() => {
    return lines.reduce((sum, line) => {
      const product = products.find(
        (item) => item.id === Number(line.product_id)
      );

      if (!product) return sum;

      return sum + Number(product.price) * Number(line.quantity);
    }, 0);
  }, [lines, products]);

  const updateLine = (
    index: number,
    field: keyof OrderLine,
    value: number
  ) => {
    setLines((current) =>
      current.map((line, lineIndex) =>
        lineIndex === index
          ? { ...line, [field]: value }
          : line
      )
    );
  };

  const addLine = () => {
    setLines((current) => [
      ...current,
      { product_id: 0, quantity: 1 },
    ]);
  };

  const removeLine = (index: number) => {
    setLines((current) =>
      current.filter((_, lineIndex) => lineIndex !== index)
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validLines = lines.filter(
      (line) => Number(line.product_id) > 0 && Number(line.quantity) > 0
    );

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (validLines.length === 0) {
      setError("Please add at least one valid product.");
      return;
    }

    const selectedProductIds = validLines.map((line) => line.product_id);

    if (new Set(selectedProductIds).size !== selectedProductIds.length) {
      setError("A product can only appear once. Update its quantity instead.");
      return;
    }

    for (const line of validLines) {
      const product = products.find(
        (item) => item.id === Number(line.product_id)
      );

      if (!product) {
        setError("One of the selected products is unavailable.");
        return;
      }

      if (line.quantity > product.stock_quantity) {
        setError(
          `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}.`
        );
        return;
      }
    }

    try {
      setSaving(true);
      setError("");

      const payload: OrderCreate = {
        customer_id: Number(customerId),
        items: validLines.map((line) => ({
          product_id: Number(line.product_id),
          quantity: Number(line.quantity),
        })),
      };

      const response = await apiRequest<Order>("/orders/", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      navigate(`/orders/${response.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create order."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm muted">
        Loading order form...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm muted transition hover:text-[var(--text)]"
      >
        <ArrowLeft size={17} />
        Back to Orders
      </Link>

      <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--accent)]/10 blur-3xl" />

        <div className="relative flex items-center gap-4">
          <div className="rounded-2xl bg-[var(--accent)]/10 p-4 text-[var(--accent)]">
            <ShoppingCart size={28} />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Sales Management
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              Create New Order
            </h1>
            <p className="mt-1 text-sm muted">
              Select a customer and add products to create an order.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer */}
        <section className="surface rounded-2xl border border-[var(--border)] p-5 sm:p-7">
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Step 01
            </p>
            <h2 className="mt-1 text-lg font-semibold">
              Customer Information
            </h2>
            <p className="mt-1 text-sm muted">
              Choose the customer placing this order.
            </p>
          </div>

          <label className="mb-2 block text-sm font-medium">
            Select Customer *
          </label>

          <select
            required
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
          >
            <option value="">Choose a customer</option>

            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.full_name}
                {customer.email ? ` — ${customer.email}` : ""}
              </option>
            ))}
          </select>

          {customers.length === 0 && (
            <p className="mt-3 text-xs text-amber-500">
              No active customers found. Add an active customer first.
            </p>
          )}
        </section>

        {/* Products */}
        <section className="surface rounded-2xl border border-[var(--border)] p-5 sm:p-7">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Step 02
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                Order Items
              </h2>
              <p className="mt-1 text-sm muted">
                Add products and specify quantities.
              </p>
            </div>

            <button
              type="button"
              onClick={addLine}
              disabled={products.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/30 px-4 py-2.5 text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10 disabled:opacity-40"
            >
              <Plus size={17} />
              Add Item
            </button>
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center">
              <Package size={30} className="mx-auto mb-3 muted" />
              <h3 className="font-semibold">No products in stock</h3>
              <p className="mt-1 text-sm muted">
                Add products or update stock before creating an order.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {lines.map((line, index) => {
                const selectedProduct = products.find(
                  (product) => product.id === Number(line.product_id)
                );

                const lineTotal = selectedProduct
                  ? Number(selectedProduct.price) * Number(line.quantity)
                  : 0;

                return (
                  <motion.div
                    key={index}
                    layout
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_130px_auto] sm:items-end">
                      <div>
                        <label className="mb-2 block text-xs font-medium muted">
                          Product
                        </label>

                        <select
                          required
                          value={line.product_id || ""}
                          onChange={(event) =>
                            updateLine(
                              index,
                              "product_id",
                              Number(event.target.value)
                            )
                          }
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm outline-none focus:border-[var(--accent)]"
                        >
                          <option value="">Select product</option>

                          {products.map((product) => (
                            <option
                              key={product.id}
                              value={product.id}
                              disabled={
                                lines.some(
                                  (otherLine, otherIndex) =>
                                    otherIndex !== index &&
                                    Number(otherLine.product_id) === product.id
                                )
                              }
                            >
                              {product.name} — Stock: {product.stock_quantity}
                            </option>
                          ))}
                        </select>

                        {selectedProduct && (
                          <p className="mt-2 text-xs muted">
                            SKU: {selectedProduct.sku} · Price: PKR{" "}
                            {Number(selectedProduct.price).toLocaleString()}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium muted">
                          Quantity
                        </label>

                        <input
                          type="number"
                          min="1"
                          max={selectedProduct?.stock_quantity || undefined}
                          required
                          value={line.quantity}
                          onChange={(event) =>
                            updateLine(
                              index,
                              "quantity",
                              Math.max(1, Number(event.target.value))
                            )
                          }
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:min-w-32">
                        <div>
                          <p className="text-[11px] muted">Estimated total</p>
                          <p className="mt-1 text-sm font-bold tabular-nums">
                            PKR {lineTotal.toLocaleString()}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={lines.length === 1}
                          onClick={() => removeLine(index)}
                          title="Remove item"
                          className="rounded-lg border border-red-500/20 p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-30"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Summary */}
        <section className="surface rounded-2xl border border-[var(--border)] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Step 03
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                Order Summary
              </h2>
              <p className="mt-1 text-sm muted">
                Estimated amount based on current product prices.
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--accent)]/10 px-5 py-4 sm:min-w-56">
              <p className="text-xs muted">Estimated Order Total</p>
              <p className="mt-1 text-2xl font-bold text-[var(--accent)] tabular-nums">
                PKR {estimate.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse justify-end gap-3 border-t border-[var(--border)] pt-5 sm:flex-row">
            <Link
              to="/orders"
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-center text-sm font-medium transition hover:bg-[var(--surface-hover)]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                saving ||
                customers.length === 0 ||
                products.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--accent)]/20 transition hover:-translate-y-0.5 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Creating Order..." : "Create Order"}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
