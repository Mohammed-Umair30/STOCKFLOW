import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Save } from "lucide-react";

import { apiRequest } from "../../services/api";
import type {
  Supplier,
  SupplierCreate,
} from "../../types/supplier";

const initialForm: SupplierCreate = {
  company_name: "",
  contact_person: "",
  email: "",
  phone: "",
  address: "",
  is_active: true,
};

export default function SupplierForm() {
  const { supplierId } = useParams();
  const navigate = useNavigate();

  const isEditMode = Boolean(supplierId);

  const [form, setForm] = useState<SupplierCreate>(initialForm);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supplierId) return;

    const loadSupplier = async () => {
      try {
        setLoading(true);

        const supplier = await apiRequest<Supplier>(
          `/suppliers/${supplierId}`
        );

        setForm({
          company_name: supplier.company_name,
          contact_person: supplier.contact_person || "",
          email: supplier.email || "",
          phone: supplier.phone || "",
          address: supplier.address || "",
          is_active: supplier.is_active,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load supplier."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadSupplier();
  }, [supplierId]);

  const updateField = <K extends keyof SupplierCreate>(
    key: K,
    value: SupplierCreate[K]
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

      const payload: SupplierCreate = {
        company_name: form.company_name.trim(),
        contact_person: form.contact_person?.trim() || null,
        email: form.email?.trim() || null,
        phone: form.phone?.trim() || null,
        address: form.address?.trim() || null,
        is_active: form.is_active,
      };

      if (isEditMode) {
        await apiRequest<Supplier>(
          `/suppliers/${supplierId}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );
      } else {
        await apiRequest<Supplier>(
          "/suppliers/",
          {
            method: "POST",
            body: JSON.stringify(payload),
          }
        );
      }

      navigate("/suppliers");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save supplier."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm muted">
        Loading supplier...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/suppliers"
        className="inline-flex items-center gap-2 text-sm muted transition hover:text-[var(--text)]"
      >
        <ArrowLeft size={17} />
        Back to Suppliers
      </Link>

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm muted">
          <Building2 size={16} />
          Suppliers / {isEditMode ? "Edit" : "New"}
        </div>

        <h1 className="text-2xl font-bold sm:text-3xl">
          {isEditMode ? "Edit Supplier" : "Add New Supplier"}
        </h1>

        <p className="mt-1 text-sm muted">
          {isEditMode
            ? "Update supplier information."
            : "Enter the details of your new supplier."}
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
          <h2 className="font-semibold">Company Information</h2>
          <p className="mt-1 text-xs muted">
            Basic business and supplier details.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium">
              Company Name *
            </label>
            <input
              required
              minLength={2}
              maxLength={150}
              value={form.company_name}
              onChange={(e) => updateField("company_name", e.target.value)}
              placeholder="Enter company name"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Contact Person
            </label>
            <input
              maxLength={100}
              value={form.contact_person || ""}
              onChange={(e) => updateField("contact_person", e.target.value)}
              placeholder="Contact person's name"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>
            <input
              type="email"
              value={form.email || ""}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="supplier@example.com"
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
              onChange={(e) => updateField("phone", e.target.value)}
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
              onChange={(e) =>
                updateField("is_active", e.target.value === "active")
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium">
              Business Address
            </label>
            <textarea
              rows={4}
              maxLength={500}
              value={form.address || ""}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="Enter complete business address"
              className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[var(--border)] pt-5 sm:flex-row">
          <Link
            to="/suppliers"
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
                ? "Update Supplier"
                : "Create Supplier"}
          </button>
        </div>
      </form>
    </div>
  );
}