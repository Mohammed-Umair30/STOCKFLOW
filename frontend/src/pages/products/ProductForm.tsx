import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, RefreshCw } from "lucide-react";

import { apiRequest } from "../../services/api";
import type { Product, ProductCreate } from "../../types/product";

const initialForm: ProductCreate = {
  name: "",
  sku: "",
  description: "",
  category: "",
  price: 0,
  stock_quantity: 0,
  reorder_level: 5,
  supplier_id: 0,
};

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function ProductForm() {
  const navigate = useNavigate();
  const { productId } = useParams();

  const isEdit = Boolean(productId);

  const [form, setForm] = useState<ProductCreate>(initialForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!productId) return;

    let active = true;

    async function loadProduct() {
      try {
        const product = await apiRequest<Product>(
          `/products/${productId}`
        );

        if (!active) return;

        setForm({
          name: product.name,
          sku: product.sku,
          description: product.description ?? "",
          category: product.category ?? "",
          price: Number(product.price),
          stock_quantity: product.stock_quantity,
          reorder_level: product.reorder_level,
          supplier_id: product.supplier_id,
        });
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProduct();

    return () => {
      active = false;
    };
  }, [productId]);

  function updateField<K extends keyof ProductCreate>(
    field: K,
    value: ProductCreate[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (form.supplier_id <= 0) {
      setError("Please enter a valid Supplier ID.");
      return;
    }

    if (form.price < 0 || form.stock_quantity < 0 || form.reorder_level < 0) {
      setError("Price and stock values cannot be negative.");
      return;
    }

    setSaving(true);

    const payload: ProductCreate = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      description: form.description?.trim() || null,
      category: form.category?.trim() || null,
      price: Number(form.price),
      stock_quantity: Number(form.stock_quantity),
      reorder_level: Number(form.reorder_level),
      supplier_id: Number(form.supplier_id),
    };

    try {
      if (isEdit) {
        await apiRequest(`/products/${productId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/products/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      navigate("/products", {
        replace: true,
        state: {
          message: isEdit
            ? "Product updated successfully."
            : "Product created successfully.",
        },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)]">
        <RefreshCw className="animate-spin" size={28} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] p-4 text-[var(--text)] sm:p-7 lg:p-10">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/products"
          className="muted inline-flex items-center gap-2 text-sm transition hover:text-[var(--text)]"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Product Management
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>

          <p className="muted mt-2 text-sm">
            {isEdit
              ? "Update the product information below."
              : "Enter the information to add a new product to your inventory."}
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-500">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="surface mt-7 rounded-2xl p-5 sm:p-8"
        >

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Product Name *
              </label>

              <input
                required
                minLength={2}
                maxLength={150}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Enter product name"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                SKU *
              </label>

              <input
                required
                minLength={2}
                maxLength={50}
                value={form.sku}
                onChange={(e) => updateField("sku", e.target.value)}
                placeholder="e.g. PROD-001"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Category
              </label>

              <input
                maxLength={100}
                value={form.category ?? ""}
                onChange={(e) => updateField("category", e.target.value)}
                placeholder="e.g. Electronics"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Supplier ID *
              </label>

              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.supplier_id || ""}
                onChange={(e) =>
                  updateField("supplier_id", Number(e.target.value))
                }
                placeholder="Enter existing supplier ID"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              />

              <p className="muted mt-2 text-xs">
                Enter an existing Supplier ID from your database.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Price (PKR) *
              </label>

              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => updateField("price", Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Stock Quantity *
              </label>

              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock_quantity}
                onChange={(e) =>
                  updateField("stock_quantity", Number(e.target.value))
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Reorder Level *
              </label>

              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.reorder_level}
                onChange={(e) =>
                  updateField("reorder_level", Number(e.target.value))
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>

            <textarea
              rows={4}
              value={form.description ?? ""}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Write product details..."
              className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-[var(--border)] pt-6">

            <Link
              to="/products"
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold transition hover:bg-[var(--surface-hover)]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving
                ? "Saving..."
                : isEdit
                  ? "Update Product"
                  : "Create Product"}
            </button>

          </div>

        </form>
      </div>
    </main>
  );
}

export default ProductForm;