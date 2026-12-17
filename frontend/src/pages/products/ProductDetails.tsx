import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Package, RefreshCw } from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Product } from "../../types/product";

function formatCurrency(value: number | string) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PK");
}

function ProductDetails() {
  const { productId } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const response = await apiRequest<Product>(
          `/products/${productId}`
        );

        if (active) setProduct(response);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load product."
          );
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

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)]">
        <RefreshCw className="animate-spin" size={28} />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
        <div className="mx-auto max-w-3xl">
          <Link to="/products" className="muted inline-flex items-center gap-2 text-sm">
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <div className="mt-8 rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-500">
            {error || "Product not found."}
          </div>
        </div>
      </main>
    );
  }

  const stockStatus =
    product.stock_quantity <= 0
      ? "Out of Stock"
      : product.stock_quantity <= product.reorder_level
        ? "Low Stock"
        : "In Stock";

  return (
    <main className="min-h-screen bg-[var(--bg)] p-4 text-[var(--text)] sm:p-7 lg:p-10">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/products"
          className="muted inline-flex items-center gap-2 text-sm hover:text-[var(--text)]"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>

        <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Product Details
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              {product.name}
            </h1>

            <p className="muted mt-2 text-sm">
              Product ID: #{product.id}
            </p>
          </div>

          {isAdmin && (
            <Link
              to={`/products/${product.id}/edit`}
              className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white"
            >
              <Pencil size={16} />
              Edit Product
            </Link>
          )}
        </div>

        <section className="surface mt-7 rounded-2xl p-6 sm:p-8">

          <div className="flex items-center gap-4 border-b border-[var(--border)] pb-6">
            <div className="rounded-2xl bg-[var(--accent-soft)] p-4 text-[var(--accent)]">
              <Package size={30} />
            </div>

            <div>
              <h2 className="text-lg font-bold">{product.name}</h2>
              <p className="muted mt-1 text-sm">SKU: {product.sku}</p>
            </div>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">

            <div>
              <p className="muted text-xs">Category</p>
              <p className="mt-2 font-semibold">{product.category || "—"}</p>
            </div>

            <div>
              <p className="muted text-xs">Price</p>
              <p className="mt-2 font-semibold">
                {formatCurrency(product.price)}
              </p>
            </div>

            <div>
              <p className="muted text-xs">Stock Quantity</p>
              <p className="mt-2 font-semibold">{product.stock_quantity}</p>
            </div>

            <div>
              <p className="muted text-xs">Reorder Level</p>
              <p className="mt-2 font-semibold">{product.reorder_level}</p>
            </div>

            <div>
              <p className="muted text-xs">Supplier ID</p>
              <p className="mt-2 font-semibold">#{product.supplier_id}</p>
            </div>

            <div>
              <p className="muted text-xs">Stock Status</p>
              <p className="mt-2 font-semibold">{stockStatus}</p>
            </div>

            <div>
              <p className="muted text-xs">Created At</p>
              <p className="mt-2 text-sm">{formatDate(product.created_at)}</p>
            </div>

            <div>
              <p className="muted text-xs">Last Updated</p>
              <p className="mt-2 text-sm">{formatDate(product.updated_at)}</p>
            </div>

          </div>

          <div className="mt-7 border-t border-[var(--border)] pt-6">
            <p className="muted text-xs">Description</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7">
              {product.description || "No description available."}
            </p>
          </div>

        </section>
      </div>
    </main>
  );
}

export default ProductDetails;