
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  LoaderCircle,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import type { Product } from "../../types/product";
import type { Supplier } from "../../types/supplier";
import type { Purchase, PurchaseCreate } from "../../types/purchase";

interface SupplierListResponse {
  items: Supplier[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

interface PurchaseLine {
  rowId: number;
  product_id: string;
  quantity: string;
  unit_cost: string;
}

const currency = (value: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(value);

export default function PurchaseForm() {
  const navigate = useNavigate();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [supplierId, setSupplierId] = useState("");

  const [lines, setLines] = useState<PurchaseLine[]>([
    {
      rowId: 1,
      product_id: "",
      quantity: "1",
      unit_cost: "",
    },
  ]);

  const [nextRowId, setNextRowId] = useState(2);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Load suppliers and products
  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      setLoadingOptions(true);
      setError("");

      try {
        const [supplierResult, productResult] = await Promise.all([
          apiRequest<SupplierListResponse>(
            "/suppliers/?page=1&limit=100"
          ),
          apiRequest<ProductListResponse>(
            "/products/?page=1&limit=100"
          ),
        ]);

        if (!active) return;

        setSuppliers(
          supplierResult.items.filter(
            (supplier) => supplier.is_active
          )
        );

        setProducts(productResult.items);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load suppliers and products."
        );
      } finally {
        if (active) {
          setLoadingOptions(false);
        }
      }
    };

    void loadOptions();

    return () => {
      active = false;
    };
  }, []);

  const selectedSupplier = suppliers.find(
    (supplier) => supplier.id === Number(supplierId)
  );

  // Calculate total
  const total = useMemo(() => {
    return lines.reduce((sum, line) => {
      const quantity = Number(line.quantity);
      const unitCost = Number(line.unit_cost);

      if (
        !Number.isFinite(quantity) ||
        !Number.isFinite(unitCost)
      ) {
        return sum;
      }

      return sum + quantity * unitCost;
    }, 0);
  }, [lines]);

  const totalUnits = useMemo(() => {
    return lines.reduce(
      (sum, line) => sum + Number(line.quantity || 0),
      0
    );
  }, [lines]);

  // Update a line
  const updateLine = (
    rowId: number,
    field: "product_id" | "quantity" | "unit_cost",
    value: string
  ) => {
    setLines((current) =>
      current.map((line) =>
        line.rowId === rowId
          ? { ...line, [field]: value }
          : line
      )
    );
  };

  // Add product row
  const addLine = () => {
    setLines((current) => [
      ...current,
      {
        rowId: nextRowId,
        product_id: "",
        quantity: "1",
        unit_cost: "",
      },
    ]);

    setNextRowId((current) => current + 1);
  };

  // Remove product row
  const removeLine = (rowId: number) => {
    setLines((current) =>
      current.filter((line) => line.rowId !== rowId)
    );
  };

  // Validate and create purchase
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (!supplierId) {
      setError("Please select a supplier.");
      return;
    }

    if (lines.length === 0) {
      setError("Add at least one product.");
      return;
    }

    if (
      lines.some(
        (line) =>
          !line.product_id ||
          !line.quantity.trim() ||
          !line.unit_cost.trim()
      )
    ) {
      setError(
        "Please complete product, quantity and unit cost for every item."
      );
      return;
    }

    const productIds = lines.map((line) =>
      Number(line.product_id)
    );

    if (
      productIds.some(
        (id) => !Number.isInteger(id) || id <= 0
      )
    ) {
      setError("Please select a valid product for every row.");
      return;
    }

    if (new Set(productIds).size !== productIds.length) {
      setError(
        "A product can only be added once. Update its quantity in the existing row."
      );
      return;
    }

    const invalidQuantity = lines.some((line) => {
      const quantity = Number(line.quantity);

      return (
        !Number.isInteger(quantity) ||
        quantity <= 0
      );
    });

    if (invalidQuantity) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    const invalidCost = lines.some((line) => {
      const cost = Number(line.unit_cost);

      return (
        !Number.isFinite(cost) ||
        cost < 0
      );
    });

    if (invalidCost) {
      setError("Unit cost cannot be negative.");
      return;
    }

    const payload: PurchaseCreate = {
      supplier_id: Number(supplierId),
      items: lines.map((line) => ({
        product_id: Number(line.product_id),
        quantity: Number(line.quantity),
        unit_cost: Number(
          Number(line.unit_cost).toFixed(2)
        ),
      })),
    };

    setSubmitting(true);

    try {
      const created = await apiRequest<Purchase>(
        "/purchases/",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      navigate(`/purchases/${created.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Purchase could not be created."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">

      {/* Page heading */}
      <div>
        <Link
          to="/purchases"
          className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-violet-400"
        >
          <ArrowLeft size={16} />
          Back to purchases
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
              Create purchase
            </h1>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Record inventory purchased from a supplier.
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-3 text-sm font-medium text-violet-300 sm:flex">
            <ShoppingBag size={17} />
            New procurement
          </div>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
          {error}
        </div>
      )}

      {loadingOptions ? (
        <div className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--muted)]">
          <LoaderCircle
            className="animate-spin"
            size={20}
          />
          Loading suppliers and products...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid gap-6 xl:grid-cols-[1fr_330px]"
        >
          <div className="space-y-6">

            {/* Supplier section */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
                  <Truck size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-[var(--text)]">
                    Supplier information
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Select the supplier for this purchase.
                  </p>
                </div>
              </div>

              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Supplier <span className="text-rose-400">*</span>
              </label>

              <div className="relative">
                <select
                  value={supplierId}
                  onChange={(event) =>
                    setSupplierId(event.target.value)
                  }
                  required
                  className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 pr-10 text-sm text-[var(--text)] outline-none transition focus:border-violet-500"
                >
                  <option value="">Select a supplier</option>

                  {suppliers.map((supplier) => (
                    <option
                      key={supplier.id}
                      value={supplier.id}
                    >
                      {supplier.company_name}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
              </div>

              {selectedSupplier && (
                <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <p className="font-semibold text-[var(--text)]">
                    {selectedSupplier.company_name}
                  </p>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {selectedSupplier.contact_person ||
                      "No contact person"}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {selectedSupplier.email ||
                      selectedSupplier.phone ||
                      "No contact details"}
                  </p>
                </div>
              )}

              {suppliers.length === 0 && (
                <p className="mt-3 text-sm text-amber-400">
                  No active suppliers found. Add or activate a supplier first.
                </p>
              )}
            </motion.section>

            {/* Purchase items */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-sky-500/10 p-2.5 text-sky-400">
                    <Package size={20} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-[var(--text)]">
                      Purchase items
                    </h2>
                    <p className="text-xs text-[var(--muted)]">
                      Products, quantities and purchase costs.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addLine}
                  className="inline-flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20"
                >
                  <Plus size={16} />
                  Add product
                </button>
              </div>

              {products.length === 0 && (
                <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-400">
                  No products found. Create a product before recording a purchase.
                </div>
              )}

              <div className="space-y-4">
                {lines.map((line, index) => {
                  const selectedProduct = products.find(
                    (product) =>
                      product.id === Number(line.product_id)
                  );

                  const lineTotal =
                    Number(line.quantity || 0) *
                    Number(line.unit_cost || 0);

                  return (
                    <div
                      key={line.rowId}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-bold text-violet-400">
                            {index + 1}
                          </span>

                          <p className="text-sm font-semibold text-[var(--text)]">
                            Purchase item
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeLine(line.rowId)}
                          disabled={lines.length === 1}
                          title="Remove item"
                          className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-rose-500/10 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">

                        {/* Product */}
                        <div className="md:col-span-2">
                          <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                            Product
                          </label>

                          <select
                            value={line.product_id}
                            onChange={(event) =>
                              updateLine(
                                line.rowId,
                                "product_id",
                                event.target.value
                              )
                            }
                            required
                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
                          >
                            <option value="">Select product</option>

                            {products.map((product) => (
                              <option
                                key={product.id}
                                value={product.id}
                              >
                                {product.name} — {product.sku}
                              </option>
                            ))}
                          </select>

                          {selectedProduct && (
                            <p className="mt-2 text-xs text-[var(--muted)]">
                              Current stock:{" "}
                              {selectedProduct.stock_quantity} units
                            </p>
                          )}
                        </div>

                        {/* Quantity */}
                        <div>
                          <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                            Quantity
                          </label>

                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={line.quantity}
                            onChange={(event) =>
                              updateLine(
                                line.rowId,
                                "quantity",
                                event.target.value
                              )
                            }
                            required
                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
                          />
                        </div>

                        {/* Unit cost */}
                        <div>
                          <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                            Unit cost (PKR)
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.unit_cost}
                            onChange={(event) =>
                              updateLine(
                                line.rowId,
                                "unit_cost",
                                event.target.value
                              )
                            }
                            placeholder="Enter purchase cost"
                            required
                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)] outline-none focus:border-violet-500"
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
                        <span className="text-xs text-[var(--muted)]">
                          Line subtotal
                        </span>

                        <span className="font-semibold text-[var(--text)]">
                          {currency(lineTotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          </div>

          {/* Summary sidebar */}
          <aside>
            <div className="sticky top-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                  <Wallet size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-[var(--text)]">
                    Purchase summary
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Live cost calculation
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between text-[var(--muted)]">
                  <span>Product lines</span>
                  <span>{lines.length}</span>
                </div>

                <div className="flex justify-between text-[var(--muted)]">
                  <span>Total units</span>
                  <span>{totalUnits}</span>
                </div>

                <div className="flex justify-between text-[var(--muted)]">
                  <span>Supplier</span>
                  <span className="max-w-[150px] truncate text-[var(--text)]">
                    {selectedSupplier?.company_name || "Not selected"}
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <p className="text-xs text-[var(--muted)]">
                    Estimated total
                  </p>

                  <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)]">
                    {currency(total)}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-violet-500/20 bg-violet-500/10 p-3 text-xs leading-5 text-violet-300">
                The purchase will be recorded as RECEIVED. Stock quantities and stock movements will be handled by the backend.
              </div>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loadingOptions ||
                  suppliers.length === 0 ||
                  products.length === 0
                }
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                    Creating purchase...
                  </>
                ) : (
                  <>
                    <Check size={17} />
                    Create purchase
                  </>
                )}
              </button>

              <Link
                to="/purchases"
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
