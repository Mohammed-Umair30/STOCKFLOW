
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Mail,
  MapPin,
  Pencil,
  Phone,
  UserRound,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import type { Customer } from "../../types/customer";

export default function CustomerDetails() {
  const { customerId } = useParams();
  const { user } = useAuth();
  const isAdminOrStaff = user?.role === "admin" || user?.role === "staff";

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest<Customer>(
          `/customers/${customerId}`
        );

        setCustomer(response);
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

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm muted">
        Loading customer details...
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="space-y-4">
        <Link
          to="/customers"
          className="inline-flex items-center gap-2 text-sm muted"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Link>

        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error || "Customer not found."}
        </div>
      </div>
    );
  }

  const details = [
    {
      label: "Email Address",
      value: customer.email || "Not provided",
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: customer.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "Address",
      value: customer.address || "Not provided",
      icon: MapPin,
    },
    {
      label: "Created On",
      value: new Date(customer.created_at).toLocaleDateString(),
      icon: Calendar,
    },
    {
      label: "Last Updated",
      value: new Date(customer.updated_at).toLocaleDateString(),
      icon: Calendar,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/customers"
            className="mb-4 inline-flex items-center gap-2 text-sm muted transition hover:text-[var(--text)]"
          >
            <ArrowLeft size={17} />
            Back to Customers
          </Link>

          <p className="mb-2 text-sm muted">Customer Profile</p>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Customer Details
          </h1>
        </div>

        {isAdminOrStaff && (
          <Link
            to={`/customers/${customer.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <Pencil size={17} />
            Edit Customer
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
              <UserRound size={32} />
            </div>

            <div className="flex-1">
              <p className="text-xs muted">
                CUSTOMER #{customer.id}
              </p>
              <h2 className="mt-1 text-2xl font-bold">
                {customer.full_name}
              </h2>
              <p className="mt-1 text-sm muted">
                {customer.email || "No email address added"}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                customer.is_active
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-amber-500/10 text-amber-500"
              }`}
            >
              {customer.is_active ? "Active Customer" : "Inactive Customer"}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <h3 className="mb-5 font-semibold">
            Contact Information
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {details.map((item) => {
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
