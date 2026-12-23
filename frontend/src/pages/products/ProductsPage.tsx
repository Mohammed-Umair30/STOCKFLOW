import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  Package,
  AlertTriangle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Product, ProductPagination } from "../../types/product";

function getStockStatus(product: Product) {
  if (product.stock_quantity <= 0) {
    return "out_of_stock";
  }

  if (product.stock_quantity <= product.reorder_level) {
    return "low_stock";
  }

  return "in_stock";
}

function formatCurrency(value: number | string) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function ProductsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [stockStatus, setStockStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  const loadProducts = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (category.trim()) {
        params.set("category", category.trim());
      }

      if (stockStatus) {
        params.set("stock_status", stockStatus);
      }

      const response = await apiRequest<ProductPagination>(
        `/products/?${params.toString()}`
      );

      setProducts(response.items);
      setTotalPages(response.total_pages);
      setTotalProducts(response.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, search, category, stockStatus]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadProducts();
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [loadProducts]);

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setDeleteLoading(product.id);
    setError("");

    try {
      await apiRequest(`/products/${product.id}`, {
        method: "DELETE",
      });

      await loadProducts(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleteLoading(null);
    }
  }

  function resetFilters() {
    setSearch("");
    setCategory("");
    setStockStatus("");
    setPage(1);
  }

  const lowStockCount = products.filter(
    (product) => getStockStatus(product) === "low_stock"
  ).length;

  const outOfStockCount = products.filter(
    (product) => getStockStatus(product) === "out_of_stock"
  ).length;

  return (
    <main className="products-module-page min-h-screen bg-[var(--bg)] p-4 text-[var(--text)] sm:p-7 lg:p-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Products
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard"
              className="module-secondary-action"
            >
              Dashboard
            </Link>

            <button
              onClick={() => void loadProducts(true)}
              disabled={refreshing}
              className="module-secondary-action"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            {isAdmin && (
              <Link
                to="/products/new"
                className="module-primary-action"
              >
                <Plus size={17} />
                Add Product
              </Link>
            )}
          </div>
        </header>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-500">
            <span>{error}</span>

            <button onClick={() => setError("")}>
              <XCircle size={18} />
            </button>
          </div>
        )}

        {/* Compact catalogue summary and filters */}
        <section className="products-toolbar" aria-label="Product catalogue summary and filters">
          <div className="products-summary">
            <span><strong>{loading ? "—" : totalProducts.toLocaleString()}</strong> Total products</span>
            <span className="products-summary-warning"><strong>{loading ? "—" : lowStockCount}</strong> Low stock</span>
            <span className="products-summary-danger"><strong>{loading ? "—" : outOfStockCount}</strong> Out of stock</span>
          </div>

          <div className="products-filters">
            <label className="products-search">
              <Search size={15} aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search product or SKU"
                aria-label="Search product or SKU"
              />
            </label>

            <input
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              placeholder="Category"
              aria-label="Filter by category"
            />

            <select
              value={stockStatus}
              onChange={(e) => {
                setStockStatus(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by stock status"
            >
              <option value="">All stock statuses</option>
              <option value="in_stock">In stock</option>
              <option value="low_stock">Low stock</option>
              <option value="out_of_stock">Out of stock</option>
            </select>

            {(search || category || stockStatus) && (
              <button type="button" onClick={resetFilters} className="products-clear-filters">
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Products Table */}
        <section className="surface mt-6 overflow-hidden rounded-2xl">

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-3 py-2">
            <div>
              <h2 className="font-semibold">Product Catalogue</h2>
              <p className="muted mt-1 text-xs">
                {totalProducts} matching products found
              </p>
            </div>

            <span className="rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]">
              Page {page} of {Math.max(totalPages, 1)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="muted border-b border-[var(--border)] bg-[var(--bg)] text-xs">
                <tr>
                  <th className="px-3 py-2 font-medium">Product</th>
                  <th className="px-3 py-2 font-medium">SKU</th>
                  <th className="px-3 py-2 font-medium">Category</th>
                  <th className="px-3 py-2 font-medium">Price</th>
                  <th className="px-3 py-2 font-medium">Stock</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan={7} className="muted px-5 py-12 text-center">
                      <RefreshCw className="mx-auto mb-3 animate-spin" size={22} />
                      Loading products...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="muted px-5 py-12 text-center">
                      <Package className="mx-auto mb-3 opacity-40" size={30} />
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const status = getStockStatus(product);

                    const statusClass =
                      status === "in_stock"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : status === "low_stock"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-red-500/10 text-red-500";

                    return (
                      <tr
                        key={product.id}
                        className="border-b border-[var(--border)] transition last:border-0 hover:bg-[var(--surface-hover)]"
                      >
                        <td className="px-3 py-2">
                          <p className="font-semibold">{product.name}</p>
                          <p className="muted mt-1 text-xs">
                            ID: #{product.id}
                          </p>
                        </td>

                        <td className="px-5 py-4 font-mono text-xs">
                          {product.sku}
                        </td>

                        <td className="px-3 py-2">
                          {product.category || "—"}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          {formatCurrency(product.price)}
                        </td>

                        <td className="px-3 py-2">
                          <p className="font-semibold">
                            {product.stock_quantity}
                          </p>
                          <p className="muted mt-1 text-xs">
                            Reorder at {product.reorder_level}
                          </p>
                        </td>

                        <td className="px-3 py-2">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusClass}`}>
                            {status.replaceAll("_", " ")}
                          </span>
                        </td>

                        <td className="px-3 py-2">
                          <div className="flex justify-end gap-2">

                            <Link
                              to={`/products/${product.id}`}
                              title="View product"
                              className="rounded-lg border border-[var(--border)] p-2 transition hover:bg-[var(--surface-hover)]"
                            >
                              <Eye size={16} />
                            </Link>

                            {isAdmin && (
                              <>
                                <Link
                                  to={`/products/${product.id}/edit`}
                                  title="Edit product"
                                  className="rounded-lg border border-[var(--border)] p-2 text-sky-400 transition hover:bg-sky-500/10"
                                >
                                  <Pencil size={16} />
                                </Link>

                                <button
                                  onClick={() => void handleDelete(product)}
                                  disabled={deleteLoading === product.id}
                                  title="Delete product"
                                  className="rounded-lg border border-red-500/20 p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                >
                                  {deleteLoading === product.id ? (
                                    <RefreshCw size={16} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </button>
                              </>
                            )}

                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}

              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-3 py-2">

            <p className="muted text-xs">
              Showing {products.length} of {totalProducts} products
            </p>

            <div className="flex items-center gap-2">

              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs transition hover:bg-[var(--surface-hover)] disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <span className="px-2 text-xs font-semibold">
                {page} / {Math.max(totalPages, 1)}
              </span>

              <button
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages || loading || totalPages === 0}
                className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs transition hover:bg-[var(--surface-hover)] disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>

            </div>
          </div>

        </section>

        <footer className="muted mt-2 border-t border-[var(--border)] pt-2 text-[10px]">
          STOCKFLOW · Product Management
        </footer>

      </div>
    </main>
  );
}

export default ProductsPage;