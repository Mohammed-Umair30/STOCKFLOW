import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Mail,
  MapPin,
  Pencil,
  Phone,
  User,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Supplier } from "../../types/supplier";

export default function SupplierDetails() {
  const { supplierId } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSupplier = async () => {
      try {
        setLoading(true);

        const response = await apiRequest<Supplier>(
          `/suppliers/${supplierId}`
        );

        setSupplier(response);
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

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm muted">
        Loading supplier details...
      </div>
    );
  }

  if (error || !supplier) {
    return (
      <div className="space-y-4">
        <Link
          to="/suppliers"
          className="inline-flex items-center gap-2 text-sm muted"
        >
          <ArrowLeft size={17} />
          Back to Suppliers
        </Link>

        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error || "Supplier not found."}
        </div>
      </div>
    );
  }

  const detailItems = [
    {
      label: "Contact Person",
      value: supplier.contact_person || "Not provided",
      icon: User,
    },
    {
      label: "Email Address",
      value: supplier.email || "Not provided",
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: supplier.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "Business Address",
      value: supplier.address || "Not provided",
      icon: MapPin,
    },
    {
      label: "Created On",
      value: new Date(supplier.created_at).toLocaleDateString(),
      icon: Calendar,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/suppliers"
            className="mb-4 inline-flex items-center gap-2 text-sm muted transition hover:text-[var(--text)]"
          >
            <ArrowLeft size={17} />
            Back to Suppliers
          </Link>

          <p className="mb-2 text-sm muted">Supplier Profile</p>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Supplier Details
          </h1>
        </div>

        {isAdmin && (
          <Link
            to={`/suppliers/${supplier.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <Pencil size={17} />
            Edit Supplier
          </Link>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface overflow-hidden rounded-2xl border border-[var(--border)]"
      >
        <div className="bg-[var(--bg)] p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)]">
              <Building2 size={32} />
            </div>

            <div className="flex-1">
              <p className="text-xs muted">SUPPLIER #{supplier.id}</p>
              <h2 className="mt-1 text-2xl font-bold">
                {supplier.company_name}
              </h2>
              <p className="mt-1 text-sm muted">
                {supplier.contact_person || "No contact person added"}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                supplier.is_active
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-amber-500/10 text-amber-500"
              }`}
            >
              {supplier.is_active ? "Active Supplier" : "Inactive Supplier"}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <h3 className="mb-5 font-semibold">Contact & Business Information</h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {detailItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--border)] p-4"
                >
                  <div className="mb-3 flex items-center gap-2 text-xs muted">
                    <Icon size={15} />
                    {item.label}
                  </div>

                  <p className="break-words text-sm font-medium">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}