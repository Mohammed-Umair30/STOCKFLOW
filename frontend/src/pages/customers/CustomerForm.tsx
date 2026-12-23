
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, UserRound } from "lucide-react";

import { apiRequest } from "../../services/api";
import type { Customer, CustomerCreate } from "../../types/customer";

const initialForm: CustomerCreate = {
  full_name: "",
  email: "",
  phone: "",
  address: "",
  is_active: true,
};

export default function CustomerForm() {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(customerId);

  const [form, setForm] = useState<CustomerCreate>(initialForm);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!customerId) return;

    const loadCustomer = async () => {
      try {
        setLoading(true);

        const customer = await apiRequest<Customer>(
          `/customers/${customerId}`
        );

        setForm({
          full_name: customer.full_name,
          email: customer.email || "",
          phone: customer.phone || "",
          address: customer.address || "",
          is_active: customer.is_active,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load customer."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadCustomer();
  }, [customerId]);

  const updateField = <K extends keyof CustomerCreate>(
    key: K,
    value: CustomerCreate[K]
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload: CustomerCreate = {
        full_name: form.full_name.trim(),
        email: form.email?.trim() || null,
        phone: form.phone?.trim() || null,
        address: form.address?.trim() || null,
        is_active: form.is_active,
      };

      if (isEditMode) {
        await apiRequest<Customer>(`/customers/${customerId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest<Customer>("/customers/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      navigate("/customers");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save customer."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm muted">
        Loading customer...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/customers"
        className="inline-flex items-center gap-2 text-sm muted transition hover:text-[var(--text)]"
      >
        <ArrowLeft size={17} />
        Back to Customers
      </Link>

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm muted">
          <UserRound size={16} />
          Customers / {isEditMode ? "Edit" : "New"}
        </div>

        <h1 className="text-2xl font-bold sm:text-3xl">
          {isEditMode ? "Edit Customer" : "Add New Customer"}
        </h1>

        <p className="mt-1 text-sm muted">
          {isEditMode
            ? "Update customer information."
            : "Enter the details of your new customer."}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="surface space-y-6 rounded-2xl border border-[var(--border)] p-5 sm:p-7"
      >
        <div>
          <h2 className="font-semibold">Customer Information</h2>
          <p className="mt-1 text-xs muted">
            Basic customer details and contact information.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium">
              Full Name *
            </label>
            <input
              required
              minLength={2}
              maxLength={150}
              value={form.full_name}
              onChange={(event) =>
                updateField("full_name", event.target.value)
              }
              placeholder="Enter customer's full name"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>
            <input
              type="email"
              maxLength={255}
              value={form.email || ""}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="customer@example.com"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Phone Number
            </label>
            <input
              maxLength={30}
              value={form.phone || ""}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="+92 300 1234567"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Account Status
            </label>
            <select
              value={form.is_active ? "active" : "inactive"}
              onChange={(event) =>
                updateField("is_active", event.target.value === "active")
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium">
              Address
            </label>
            <textarea
              rows={4}
              maxLength={1000}
              value={form.address || ""}
              onChange={(event) => updateField("address", event.target.value)}
              placeholder="Enter customer's complete address"
              className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[var(--border)] pt-5 sm:flex-row">
          <Link
            to="/customers"
            className="rounded-xl border border-[var(--border)] px-5 py-3 text-center text-sm font-medium transition hover:bg-[var(--surface-hover)]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            <Save size={17} />
            {saving
              ? "Saving..."
              : isEditMode
                ? "Update Customer"
                : "Create Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}
