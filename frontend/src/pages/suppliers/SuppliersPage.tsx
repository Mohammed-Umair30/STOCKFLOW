import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Building2,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Mail,
  Phone,
  Users,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Supplier, SupplierPagination } from "../../types/supplier";

export default function SuppliersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const limit = 10;

  const loadSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await apiRequest<SupplierPagination>(
        `/suppliers/?${params.toString()}`
      );

      setSuppliers(response.items);
      setTotal(response.total);
      setTotalPages(Math.max(response.total_pages, 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load suppliers."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void loadSuppliers();
  }, [loadSuppliers]);

  const handleDelete = async (supplier: Supplier) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${supplier.company_name}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(supplier.id);
      setError("");

      await apiRequest<{ message: string }>(
        `/suppliers/${supplier.id}`,
        { method: "DELETE" }
      );

      if (suppliers.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadSuppliers();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete supplier."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm muted">
            <Building2 size={16} />
            Inventory / Suppliers
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Suppliers
          </h1>

          <p className="mt-1 text-sm muted">
            Manage your supplier information and business contacts.
          </p>
        </div>

        {isAdmin && (
          <Link
            to="/suppliers/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <Plus size={18} />
            Add Supplier
          </Link>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface rounded-2xl border border-[var(--border)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm muted">Total Suppliers</p>
              <h2 className="mt-2 text-2xl font-bold">{total}</h2>
            </div>

            <div className="rounded-xl bg-[var(--accent)]/10 p-3">
              <Building2 className="text-[var(--accent)]" size={22} />
            </div>
          </div>
        </div>

        <div className="surface rounded-2xl border border-[var(--border)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm muted">Active on This Page</p>
              <h2 className="mt-2 text-2xl font-bold">
                {suppliers.filter((supplier) => supplier.is_active).length}
              </h2>
            </div>

            <div className="rounded-xl bg-emerald-500/10 p-3">
              <Users className="text-emerald-500" size={22} />
            </div>
          </div>
        </div>

        <div className="surface rounded-2xl border border-[var(--border)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm muted">Inactive on This Page</p>
              <h2 className="mt-2 text-2xl font-bold">
                {suppliers.filter((supplier) => !supplier.is_active).length}
              </h2>
            </div>

            <div className="rounded-xl bg-amber-500/10 p-3">
              <Building2 className="text-amber-500" size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="surface flex flex-col gap-3 rounded-2xl border border-[var(--border)] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 muted"
          />

          <input
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search suppliers..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </div>

        <button
          onClick={() => void loadSuppliers()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm transition hover:bg-[var(--surface-hover)]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="surface overflow-hidden rounded-2xl border border-[var(--border)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
          <div>
            <h2 className="font-semibold">All Suppliers</h2>
            <p className="mt-1 text-xs muted">
              {total} supplier records found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 muted">
            <RefreshCw className="animate-spin" size={20} />
            Loading suppliers...
          </div>
        ) : suppliers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <Building2 size={40} className="mb-3 muted" />
            <h3 className="font-semibold">No suppliers found</h3>
            <p className="mt-1 text-sm muted">
              Try another search or add a new supplier.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[var(--bg)] text-xs uppercase muted">
                <tr>
                  <th className="px-5 py-4">Supplier</th>
                  <th className="px-5 py-4">Contact Person</th>
                  <th className="px-5 py-4">Contact Information</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {suppliers.map((supplier, index) => (
                  <motion.tr
                    key={supplier.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.035 }}
                    className="border-t border-[var(--border)] transition hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                          <Building2 size={19} />
                        </div>

                        <div>
                          <p className="font-semibold">
                            {supplier.company_name}
                          </p>
                          <p className="mt-1 text-xs muted">
                            Supplier #{supplier.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {supplier.contact_person || (
                        <span className="muted">Not provided</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        {supplier.email && (
                          <p className="flex items-center gap-2">
                            <Mail size={14} className="muted" />
                            {supplier.email}
                          </p>
                        )}

                        {supplier.phone && (
                          <p className="flex items-center gap-2 muted">
                            <Phone size={14} />
                            {supplier.phone}
                          </p>
                        )}

                        {!supplier.email && !supplier.phone && (
                          <span className="muted">No contact details</span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          supplier.is_active
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-amber-500/10 text-amber-500"
                        }`}
                      >
                        {supplier.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/suppliers/${supplier.id}`}
                          title="View details"
                          className="rounded-lg border border-[var(--border)] p-2 transition hover:bg-[var(--surface-hover)]"
                        >
                          <Eye size={16} />
                        </Link>

                        {isAdmin && (
                          <>
                            <Link
                              to={`/suppliers/${supplier.id}/edit`}
                              title="Edit supplier"
                              className="rounded-lg border border-[var(--border)] p-2 text-[var(--accent)] transition hover:bg-[var(--surface-hover)]"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              onClick={() => void handleDelete(supplier)}
                              disabled={deletingId === supplier.id}
                              title="Delete supplier"
                              className="rounded-lg border border-red-500/20 p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] p-4 sm:flex-row">
          <p className="text-xs muted">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-[var(--border)] p-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm font-medium">{page}</span>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-[var(--border)] p-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}