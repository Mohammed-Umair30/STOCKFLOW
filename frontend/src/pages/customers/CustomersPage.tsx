
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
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
  UserRound,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Customer, CustomerPagination } from "../../types/customer";

export default function CustomersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const limit = 10;

  const loadCustomers = useCallback(async () => {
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

      if (status !== "all") {
        params.set("is_active", status === "active" ? "true" : "false");
      }

      const response = await apiRequest<CustomerPagination>(
        `/customers/?${params.toString()}`
      );

      setCustomers(response.items);
      setTotal(response.total);
      setTotalPages(Math.max(response.total_pages, 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const handleDelete = async (customer: Customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.full_name}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(customer.id);
      setError("");

      await apiRequest(
        `/customers/${customer.id}`,
        { method: "DELETE" }
      );

      if (customers.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadCustomers();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete customer."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm muted">
            <Users size={16} />
            Inventory / Customers
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Customers
          </h1>

          <p className="mt-1 text-sm muted">
            Manage your customer records and contact information.
          </p>
        </div>

        <Link
          to="/customers/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Plus size={18} />
          Add Customer
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface rounded-2xl border border-[var(--border)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm muted">Matching Customers</p>
              <h2 className="mt-2 text-2xl font-bold">{total}</h2>
            </div>
            <div className="rounded-xl bg-[var(--accent)]/10 p-3">
              <Users className="text-[var(--accent)]" size={22} />
            </div>
          </div>
        </div>

        <div className="surface rounded-2xl border border-[var(--border)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm muted">Active on This Page</p>
              <h2 className="mt-2 text-2xl font-bold">
                {customers.filter((customer) => customer.is_active).length}
              </h2>
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <UserRound className="text-emerald-500" size={22} />
            </div>
          </div>
        </div>

        <div className="surface rounded-2xl border border-[var(--border)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm muted">Inactive on This Page</p>
              <h2 className="mt-2 text-2xl font-bold">
                {customers.filter((customer) => !customer.is_active).length}
              </h2>
            </div>
            <div className="rounded-xl bg-amber-500/10 p-3">
              <UserRound className="text-amber-500" size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="surface flex flex-col gap-3 rounded-2xl border border-[var(--border)] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 muted"
          />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email or phone..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          onClick={() => void loadCustomers()}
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

      {/* Customer Table */}
      <div className="surface overflow-hidden rounded-2xl border border-[var(--border)]">
        <div className="border-b border-[var(--border)] p-5">
          <h2 className="font-semibold">All Customers</h2>
          <p className="mt-1 text-xs muted">
            {total} matching customer records
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 muted">
            <RefreshCw className="animate-spin" size={20} />
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <Users size={40} className="mb-3 muted" />
            <h3 className="font-semibold">No customers found</h3>
            <p className="mt-1 text-sm muted">
              Try another search or add a new customer.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[var(--bg)] text-xs uppercase muted">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer, index) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.035 }}
                    className="border-t border-[var(--border)] transition hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                          <UserRound size={19} />
                        </div>

                        <div>
                          <p className="font-semibold">{customer.full_name}</p>
                          <p className="mt-1 text-xs muted">
                            Customer #{customer.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {customer.email ? (
                        <span className="flex items-center gap-2">
                          <Mail size={14} className="muted" />
                          {customer.email}
                        </span>
                      ) : (
                        <span className="muted">Not provided</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {customer.phone ? (
                        <span className="flex items-center gap-2">
                          <Phone size={14} className="muted" />
                          {customer.phone}
                        </span>
                      ) : (
                        <span className="muted">Not provided</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          customer.is_active
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-amber-500/10 text-amber-500"
                        }`}
                      >
                        {customer.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/customers/${customer.id}`}
                          title="View details"
                          className="rounded-lg border border-[var(--border)] p-2 transition hover:bg-[var(--surface-hover)]"
                        >
                          <Eye size={16} />
                        </Link>

                        <Link
                          to={`/customers/${customer.id}/edit`}
                          title="Edit customer"
                          className="rounded-lg border border-[var(--border)] p-2 text-[var(--accent)] transition hover:bg-[var(--surface-hover)]"
                        >
                          <Pencil size={16} />
                        </Link>

                        {isAdmin && (
                          <button
                            onClick={() => void handleDelete(customer)}
                            disabled={deletingId === customer.id}
                            title="Delete customer"
                            className="rounded-lg border border-red-500/20 p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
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
