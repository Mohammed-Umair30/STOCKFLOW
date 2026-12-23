
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  Download,
  FileSpreadsheet,
  Package,
  RefreshCw,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";

import { apiRequest } from "../../services/api";

interface DashboardSummary {
  total_products: number;
  total_suppliers: number;
  total_customers: number;
  total_inventory_value: number;
  total_sales: number;
  total_purchases: number;
  low_stock_count: number;
  out_of_stock_count: number;
}

interface StockProduct {
  id: number;
  name: string;
  sku: string;
  stock_quantity: number;
  reorder_level: number;
}

interface RecentOrder {
  id: number;
  customer_id: number;
  status: string;
  total_amount: number;
  created_at: string;
}

interface RecentMovement {
  id: number;
  product_id: number;
  movement_type: string;
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reference: string | null;
  created_at: string;
}

interface ReportData {
  summary: DashboardSummary;
  lowStock: StockProduct[];
  outOfStock: StockProduct[];
  recentOrders: RecentOrder[];
  recentMovements: RecentMovement[];
}

const currency = (value: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const number = (value: number) =>
  new Intl.NumberFormat("en-PK").format(Number(value || 0));

const date = (value: string) =>
  new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Package;
  accent: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-violet-400/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">{label}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text)]">
            {value}
          </h3>
          <p className="mt-2 text-xs text-[var(--muted)]">{detail}</p>
        </div>
        <div className={`rounded-xl p-3 ${accent}`}>
          <Icon size={21} />
        </div>
      </div>
    </motion.div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="mb-5">
        <h2 className="font-semibold text-[var(--text)]">{title}</h2>
        <p className="mt-1 text-xs text-[var(--muted)]">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        summary,
        lowStock,
        outOfStock,
        recentOrders,
        recentMovements,
      ] = await Promise.all([
        apiRequest<DashboardSummary>("/dashboard/summary"),
        apiRequest<StockProduct[]>("/dashboard/low-stock"),
        apiRequest<StockProduct[]>("/dashboard/out-of-stock"),
        apiRequest<RecentOrder[]>("/dashboard/recent-orders?limit=10"),
        apiRequest<RecentMovement[]>(
          "/dashboard/recent-stock-movements?limit=10"
        ),
      ]);

      setData({
        summary,
        lowStock,
        outOfStock,
        recentOrders,
        recentMovements,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const exportCSV = () => {
    if (!data) return;

    const rows: (string | number)[][] = [
      ["STOCKFLOW - INVENTORY REPORT"],
      ["Generated At", new Date().toLocaleString()],
      [],
      ["SUMMARY"],
      ["Metric", "Value"],
      ["Total Products", data.summary.total_products],
      ["Total Suppliers", data.summary.total_suppliers],
      ["Total Customers", data.summary.total_customers],
      ["Inventory Value", data.summary.total_inventory_value],
      ["Total Sales", data.summary.total_sales],
      ["Total Purchases", data.summary.total_purchases],
      ["Low Stock Products", data.summary.low_stock_count],
      ["Out Of Stock Products", data.summary.out_of_stock_count],
      [],
      ["LOW STOCK PRODUCTS"],
      ["ID", "Product", "SKU", "Current Stock", "Reorder Level"],
      ...data.lowStock.map((p) => [
        p.id,
        p.name,
        p.sku,
        p.stock_quantity,
        p.reorder_level,
      ]),
      [],
      ["OUT OF STOCK PRODUCTS"],
      ["ID", "Product", "SKU", "Current Stock", "Reorder Level"],
      ...data.outOfStock.map((p) => [
        p.id,
        p.name,
        p.sku,
        p.stock_quantity,
        p.reorder_level,
      ]),
      [],
      ["RECENT ORDERS"],
      ["Order ID", "Customer ID", "Status", "Amount", "Date"],
      ...data.recentOrders.map((o) => [
        o.id,
        o.customer_id,
        o.status,
        o.total_amount,
        date(o.created_at),
      ]),
      [],
      ["RECENT STOCK MOVEMENTS"],
      [
        "Movement ID",
        "Product ID",
        "Type",
        "Quantity",
        "Previous Stock",
        "New Stock",
        "Reference",
        "Date",
      ],
      ...data.recentMovements.map((m) => [
        m.id,
        m.product_id,
        m.movement_type,
        m.quantity,
        m.previous_stock,
        m.new_stock,
        m.reference ?? "",
        date(m.created_at),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `stockflow-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const stockHealth = useMemo(() => {
    if (!data) return 0;

    const total =
      data.summary.total_products || 0;

    if (!total) return 0;

    return Math.max(
      0,
      Math.round(
        ((total -
          data.summary.low_stock_count -
          data.summary.out_of_stock_count) /
          total) *
          100
      )
    );
  }, [data]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-violet-500" size={30} />
          <p className="mt-4 text-sm text-[var(--muted)]">
            Preparing your inventory reports...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <AlertTriangle className="mx-auto text-red-500" size={30} />
        <h2 className="mt-3 font-semibold text-[var(--text)]">
          Reports could not be loaded
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {error || "No report data is available."}
        </p>
        <button
          onClick={() => void loadReports()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  const { summary } = data;

  return (
    <div className="reports-page space-y-4 pb-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
            <FileSpreadsheet size={15} />
            Business Intelligence
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            Reports & Analytics
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Your inventory performance and operational overview.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void loadReports()}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 hover:bg-violet-500"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="reports-metrics-grid grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Inventory Value"
          value={currency(summary.total_inventory_value)}
          detail="Current inventory valuation"
          icon={Wallet}
          accent="bg-violet-500/10 text-violet-500"
        />
        <MetricCard
          label="Total Sales"
          value={currency(summary.total_sales)}
          detail="Sales recorded in the system"
          icon={ShoppingCart}
          accent="bg-emerald-500/10 text-emerald-500"
        />
        <MetricCard
          label="Total Purchases"
          value={currency(summary.total_purchases)}
          detail="Purchases recorded in the system"
          icon={Truck}
          accent="bg-blue-500/10 text-blue-500"
        />
        <MetricCard
          label="Total Products"
          value={number(summary.total_products)}
          detail="Products in your inventory"
          icon={Boxes}
          accent="bg-amber-500/10 text-amber-500"
        />
      </div>

      {/* Business overview */}
      <div className="reports-overview-grid grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <div className="reports-overview-card rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[var(--text)]">
                Business Overview
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Current totals reported by your backend
              </p>
            </div>
            <Activity className="text-violet-500" size={21} />
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs text-[var(--muted)]">Suppliers</p>
              <p className="mt-2 text-3xl font-bold text-[var(--text)]">
                {number(summary.total_suppliers)}
              </p>
              <div className="mt-3 h-1.5 rounded-full bg-[var(--surface-hover)]">
                <div className="h-full w-full rounded-full bg-blue-500" />
              </div>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Customers</p>
              <p className="mt-2 text-3xl font-bold text-[var(--text)]">
                {number(summary.total_customers)}
              </p>
              <div className="mt-3 h-1.5 rounded-full bg-[var(--surface-hover)]">
                <div className="h-full w-full rounded-full bg-violet-500" />
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[var(--border)] pt-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[var(--text)]">
                  Healthy stock ratio
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Products not classified as low or out of stock
                </p>
              </div>
              <span className="text-2xl font-bold text-emerald-500">
                {stockHealth}%
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${stockHealth}%` }}
              />
            </div>
          </div>
        </div>

        <div className="reports-alerts-card rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="font-semibold text-[var(--text)]">
            Stock Alerts
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Products requiring attention
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-amber-500/10 p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-amber-500" size={20} />
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">
                    Low Stock
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    Reorder recommended
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold text-amber-500">
                {number(summary.low_stock_count)}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-red-500/10 p-4">
              <div className="flex items-center gap-3">
                <XCircle className="text-red-500" size={20} />
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">
                    Out of Stock
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    No available units
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold text-red-500">
                {number(summary.out_of_stock_count)}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border)] p-4">
              <div className="flex items-center gap-3">
                <Package className="text-violet-500" size={20} />
                <span className="text-sm text-[var(--text)]">
                  Total Products
                </span>
              </div>
              <span className="font-semibold text-[var(--text)]">
                {number(summary.total_products)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Product alerts */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Section
          title="Low Stock Products"
          subtitle="Products at or below their reorder threshold"
        >
          {data.lowStock.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--muted)]">
              No low-stock products.
            </p>
          ) : (
            <div className="space-y-3">
              {data.lowStock.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text)]">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      SKU: {product.sku}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-amber-500">
                      {product.stock_quantity} units
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Reorder: {product.reorder_level}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Out of Stock Products"
          subtitle="Products with zero available stock"
        >
          {data.outOfStock.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--muted)]">
              No out-of-stock products.
            </p>
          ) : (
            <div className="space-y-3">
              {data.outOfStock.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text)]">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      SKU: {product.sku}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-500">
                    Out of stock
                  </span>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      {/* Recent activity */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Section
          title="Recent Orders"
          subtitle="Latest 10 orders from your system"
        >
          {data.recentOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--muted)]">
              No recent orders found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
                    <th className="pb-3 font-medium">Order</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 text-right font-medium">Amount</th>
                    <th className="pb-3 text-right font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-[var(--border)] last:border-0"
                    >
                      <td className="py-3 font-medium text-[var(--text)]">
                        #{order.id}
                      </td>
                      <td className="py-3">
                        <span className="rounded-lg bg-violet-500/10 px-2 py-1 text-xs text-violet-500">
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-right text-[var(--text)]">
                        {currency(order.total_amount)}
                      </td>
                      <td className="py-3 text-right text-xs text-[var(--muted)]">
                        {date(order.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        <Section
          title="Recent Stock Movements"
          subtitle="Latest 10 inventory changes"
        >
          {data.recentMovements.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--muted)]">
              No stock movements found.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentMovements.map((movement) => {
                const isIn =
                  movement.movement_type.toUpperCase() === "IN";

                return (
                  <div
                    key={movement.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`rounded-xl p-2 ${
                          isIn
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-orange-500/10 text-orange-500"
                        }`}
                      >
                        {isIn ? (
                          <ArrowDownRight size={18} />
                        ) : (
                          <ArrowUpRight size={18} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--text)]">
                          Product #{movement.product_id}
                        </p>
                        <p className="mt-1 truncate text-xs text-[var(--muted)]">
                          {movement.reference || "No reference"} ·{" "}
                          {date(movement.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className={`text-sm font-semibold ${
                          isIn ? "text-emerald-500" : "text-orange-500"
                        }`}
                      >
                        {isIn ? "+" : "-"}
                        {movement.quantity}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {movement.previous_stock} → {movement.new_stock}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--muted)]">
        <Users size={15} />
        Report data is loaded from the authenticated dashboard endpoints.
        Sales and purchase totals reflect the backend summary, not a date-filtered period.
      </div>
    </div>
  );
}
