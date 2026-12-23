
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShoppingBag,
  X,
  ArrowRight,
  ArrowUpRight,
  Activity,
  AlertTriangle,
  Boxes,
  Check,
  Command,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Package,
  PackageCheck,
  ShoppingCart,
  Truck,
  Users,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  Zap,
  Sun,
  Moon,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "./context/AuthContext";
import { useTheme } from "./context/ThemeContext";
import { apiRequest } from "./services/api";
import ProductsPage from "./pages/products/ProductsPage";
import ProductForm from "./pages/products/ProductForm";
import ProductDetails from "./pages/products/ProductDetails";
import SuppliersPage from "./pages/suppliers/SuppliersPage";
import SupplierForm from "./pages/suppliers/SupplierForm";
import SupplierDetails from "./pages/suppliers/SupplierDetails";
import CustomersPage from "./pages/customers/CustomersPage";
import CustomerForm from "./pages/customers/CustomerForm";
import CustomerDetails from "./pages/customers/CustomerDetails";
import OrdersPage from "./pages/orders/OrdersPage";
import OrderForm from "./pages/orders/OrderForm";
import OrderDetails from "./pages/orders/OrderDetails";

import PurchasesPage from "./pages/purchases/PurchasesPage";
import PurchaseForm from "./pages/purchases/PurchaseForm";
import PurchaseDetails from "./pages/purchases/PurchaseDetails";
import StockMovementsPage from "./pages/stock-movements/StockMovementsPage";
import StockMovementForm from "./pages/stock-movements/StockMovementForm";
import StockMovementDetails from "./pages/stock-movements/StockMovementDetails";
import ReportsPage from "./pages/reports/ReportsPage";
import SettingsPage from "./pages/settings/SettingsPage";
// Feature data
const features = [
  {
    icon: Package,
    title: "Smart Inventory",
    description: "Manage products, stock levels and categories in one place.",
    color: "#9b8cff",
  },
  {
    icon: TrendingUp,
    title: "Live Analytics",
    description: "Understand revenue, performance and business trends.",
    color: "#34d399",
  },
  {
    icon: ShieldCheck,
    title: "Secure Operations",
    description: "Keep your business data organized and protected.",
    color: "#60a5fa",
  },
];

// Brand component
function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3 no-underline">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
        <Boxes size={22} />
      </div>

      <div>
        <p className="text-sm font-bold tracking-[0.16em]">
          STOCKFLOW
        </p>
        <p className="text-[10px] tracking-[0.2em] text-[var(--muted)]">
          INVENTORY INTELLIGENCE
        </p>
      </div>
    </Link>
  );
}

// Loading screen
function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)]">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--accent)]" />
        <p className="muted mt-4 text-sm">Loading your workspace...</p>
      </div>
    </main>
  );
}

// Protected route
function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: ("admin" | "staff")[];
}) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (!user.is_active) {
    return <Navigate to="/login" replace />;
  }

  return <WorkspaceLayout>{children}</WorkspaceLayout>;
}


const workspaceGroups = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, roles: ["admin", "staff"] },
    ],
  },
  {
    label: "INVENTORY",
    items: [
      { label: "Products", path: "/products", icon: Package, roles: ["admin", "staff"] },
      { label: "Suppliers", path: "/suppliers", icon: Truck, roles: ["admin", "staff"] },
      { label: "Customers", path: "/customers", icon: Users, roles: ["admin", "staff"] },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { label: "Orders", path: "/orders", icon: ShoppingCart, roles: ["admin", "staff"] },
      { label: "Purchases", path: "/purchases", icon: ShoppingBag, roles: ["admin", "staff"] },
      { label: "Stock movements", path: "/stock-movements", icon: ArrowLeftRight, roles: ["admin", "staff"] },
    ],
  },
  {
    label: "INSIGHTS & SYSTEM",
    items: [
      { label: "Reports & analytics", path: "/reports", icon: FileBarChart, roles: ["admin"] },
      { label: "Settings", path: "/settings", icon: Settings, roles: ["admin", "staff"] },
    ],
  },
];

function WorkspaceLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");

  const visibleGroups = workspaceGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.roles.includes(user?.role ?? "staff") &&
          item.label.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    }))
    .filter((group) => group.items.length > 0);

  const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/products": "Products",
    "/products/new": "Add product",
    "/suppliers": "Suppliers",
    "/suppliers/new": "Add supplier",
    "/customers": "Customers",
    "/customers/new": "Add customer",
    "/orders": "Orders",
    "/orders/new": "Create order",
    "/purchases": "Purchases",
    "/purchases/new": "New purchase",
    "/stock-movements": "Stock movements",
    "/stock-movements/new": "Record movement",
    "/reports": "Reports & analytics",
    "/settings": "Settings",
  };
  const currentTitle =
    pageTitles[location.pathname] ??
    (location.pathname.includes("/edit")
      ? "Edit record"
      : location.pathname.startsWith("/products/")
        ? "Product details"
        : location.pathname.startsWith("/suppliers/")
          ? "Supplier details"
          : location.pathname.startsWith("/customers/")
            ? "Customer details"
            : location.pathname.startsWith("/orders/")
              ? "Order details"
              : location.pathname.startsWith("/purchases/")
                ? "Purchase details"
                : location.pathname.startsWith("/stock-movements/")
                  ? "Movement details"
                  : "Workspace");

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  const sidebar = (
    <aside className={`workspace-sidebar ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "is-mobile-open" : ""}`}>
      <div className="sidebar-brand">
        <Link to="/dashboard" className="brand-mark" aria-label="StockFlow dashboard">
          <Boxes size={22} strokeWidth={2.2} />
        </Link>
        {!collapsed && (
          <Link to="/dashboard" className="min-w-0 no-underline">
            <span className="block text-[15px] font-extrabold tracking-[0.17em] text-[var(--text)]">STOCKFLOW</span>
            <span className="mt-0.5 block text-[9px] font-semibold tracking-[0.19em] text-[var(--muted)]">INVENTORY INTELLIGENCE</span>
          </Link>
        )}
        <button className="sidebar-close-mobile" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
          <X size={18} />
        </button>
      </div>

      {!collapsed && (
        <div className="sidebar-search">
          <Search size={15} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a module..." aria-label="Find a module" />
        </div>
      )}

      <nav className="sidebar-nav" aria-label="Main navigation">
        {visibleGroups.map((group) => (
          <section className="sidebar-group" key={group.label}>
            {!collapsed && <p className="sidebar-group-label">{group.label}</p>}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  title={collapsed ? item.label : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
                >
                  <Icon size={18} strokeWidth={1.9} />
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && item.path === "/reports" && <span className="sidebar-admin-tag">PRO</span>}
                </NavLink>
              );
            })}
          </section>
        ))}
        {visibleGroups.length === 0 && !collapsed && <p className="px-3 py-5 text-xs text-[var(--muted)]">No modules match your search.</p>}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-status">
          <span className="status-dot" />
          {!collapsed && <span><strong>Workspace active</strong><small>Connected to your account</small></span>}
        </div>
        <button className="sidebar-profile" onClick={() => navigate("/settings")} title="Open settings">
          <span className="profile-avatar">{user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U"}</span>
          {!collapsed && <span className="min-w-0 flex-1 text-left"><strong className="block truncate text-xs">{user?.full_name || "User"}</strong><small className="mt-0.5 block text-[10px] capitalize text-[var(--muted)]">{user?.role || "member"}</small></span>}
          {!collapsed && <Settings size={15} className="text-[var(--muted)]" />}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="workspace-shell">
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      {sidebar}
      <div className={`workspace-main ${collapsed ? "sidebar-collapsed" : ""}`}>
        <header className="workspace-topbar">
          <div className="topbar-main-row">
            <div className="topbar-leading">
              <button className="topbar-icon mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
              <button className="topbar-icon desktop-collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button>
              <div className="topbar-page-label"><span className="topbar-eyebrow">STOCKFLOW WORKSPACE</span><h1 className="truncate">{currentTitle}</h1></div>
            </div>
            <div className="topbar-global-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search modules..." aria-label="Search modules" /><kbd>⌘ K</kbd></div>
            <div className="topbar-actions">
              <span className="topbar-date hidden xl:inline-flex">{new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
              <ThemeButton compact />
              <button className="topbar-account" onClick={() => navigate("/settings")} title="Account settings"><span className="topbar-account-avatar">{user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U"}</span><span className="topbar-account-name">{user?.full_name || "Account"}</span><ChevronDown size={14} /></button>
              <button className="topbar-logout" onClick={() => void handleLogout()} title="Sign out"><LogOut size={15} /><span className="hidden lg:inline">Sign out</span></button>
            </div>
          </div>
          <nav className="topbar-module-nav" aria-label="Quick module navigation">{workspaceGroups.flatMap((group) => group.items).filter((item) => item.roles.includes(user?.role ?? "staff")).map((item) => { const Icon = item.icon; return <NavLink key={item.path} to={item.path} end={item.path === "/dashboard"} className={({ isActive }) => `topbar-module-link ${isActive ? "active" : ""}`}><Icon size={14} />{item.label}</NavLink>; })}</nav>
        </header>
        <motion.div
          key={location.pathname}
          className="workspace-page"
          data-layout={
            /\/(new|edit)(\/|$)/.test(location.pathname) ||
            /^\/(products|suppliers|customers|orders|purchases|stock-movements)\/[^/]+$/.test(location.pathname)
              ? "form"
              : "standard"
          }
          initial={{ opacity: 0, y: 10, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.28, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

// Guest-only route
function GuestRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// Landing page
function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      <div className="soft-grid pointer-events-none absolute inset-0" />

      <div
        className="pointer-events-none absolute -top-48 left-1/2 h-[480px] w-[700px] -translate-x-1/2 rounded-full blur-[130px]"
        style={{ background: "var(--ambient-glow)" }}
      />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Brand />

        <div className="flex items-center gap-3">

          {!isLoading && isAuthenticated ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Dashboard <ArrowUpRight size={16} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-hover)] sm:block"
              >
                Log in
              </Link>

              <Link
                to="/signup"
                className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Get started <ArrowUpRight size={16} />
              </Link>
            </>
          )}
        </div>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--muted)]">
            <Sparkles size={14} className="text-[var(--accent)]" />
            A smarter way to run your inventory
          </div>

          <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl xl:text-7xl">
            Your business.
            <br />
            <span className="gradient-text">Under control.</span>
          </h1>

          <p className="muted mt-7 max-w-xl text-base leading-8 sm:text-lg">
            One powerful workspace to manage products, monitor stock, track
            orders and make smarter business decisions.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to={isAuthenticated ? "/dashboard" : "/signup"}
              className="group flex items-center gap-3 rounded-xl bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-white shadow-xl transition hover:-translate-y-0.5 hover:opacity-90"
            >
              Explore the experience
              <ArrowUpRight size={17} />
            </Link>

            <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <Check size={16} className="text-emerald-400" />
              Built for growing businesses
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-7 border-t border-[var(--border)] pt-7">
            <div>
              <p className="text-xl font-bold">All-in-one</p>
              <p className="muted mt-1 text-xs">Business workspace</p>
            </div>

            <div>
              <p className="text-xl font-bold">Real-time</p>
              <p className="muted mt-1 text-xs">Stock visibility</p>
            </div>

            <div>
              <p className="text-xl font-bold">Secure</p>
              <p className="muted mt-1 text-xs">Role-based access</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative mx-auto w-full max-w-xl"
        >
          <div className="absolute -inset-5 rounded-[32px] bg-violet-500/10 blur-3xl" />

          <div className="surface relative overflow-hidden rounded-3xl p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Command size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold">Workspace preview</p>
                  <p className="muted mt-1 text-xs">Business overview</p>
                </div>
              </div>

              <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-500">
                Preview
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <Package size={17} className="text-[var(--accent)]" />
                <p className="muted mt-5 text-xs">Total products</p>
                <p className="mt-1 text-2xl font-bold">1,284</p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <Zap size={17} className="text-amber-400" />
                <p className="muted mt-5 text-xs">Stock status</p>
                <p className="mt-1 text-2xl font-bold">94.8%</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5">
              <p className="text-sm font-semibold">Inventory activity</p>
              <p className="muted mt-1 text-xs">Weekly overview</p>

              <div className="mt-6 flex h-32 items-end gap-2 sm:gap-3">
                {[42, 65, 48, 82, 59, 94, 73, 100, 68, 86, 57, 91].map(
                  (height, index) => (
                    <motion.div
                      key={index}
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{
                        duration: 0.7,
                        delay: index * 0.05,
                      }}
                      className="flex-1 rounded-t-md"
                      style={{
                        background:
                          index === 7
                            ? "var(--accent)"
                            : "var(--accent-soft)",
                      }}
                    />
                  )
                )}
              </div>

              <div className="muted mt-3 flex justify-between text-[10px]">
                <span>MON</span>
                <span>WED</span>
                <span>FRI</span>
                <span>SUN</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <Check size={18} className="text-emerald-500" />
              <div>
                <p className="text-xs font-semibold">Workspace preview</p>
                <p className="muted mt-1 text-[10px]">
                  Inventory overview at a glance
                </p>
              </div>
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="surface absolute -right-3 top-20 hidden items-center gap-3 rounded-2xl p-3 shadow-xl sm:flex lg:-right-8"
          >
            <TrendingUp size={20} className="text-emerald-500" />
            <div>
              <p className="text-xs font-semibold">Smart insights</p>
              <p className="muted mt-1 text-[10px]">Everything in view</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Built for clarity
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Everything in one place.
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                className="surface rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                <div
                  className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{
                    color: feature.color,
                    background: `${feature.color}18`,
                  }}
                >
                  <Icon size={21} />
                </div>

                <h3 className="text-base font-semibold">{feature.title}</h3>
                <p className="muted mt-3 text-sm leading-6">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <footer className="relative z-10 border-t border-[var(--border)] px-5 py-6 text-center text-xs text-[var(--muted)]">
        STOCKFLOW · Inventory Management System
      </footer>
    </main>
  );
}

// Shared appearance control. Theme is persisted by ThemeProvider.
function ThemeButton({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  return <button type="button" className={`theme-toggle ${compact ? "theme-toggle-compact" : ""}`} onClick={toggleTheme} aria-label={`Switch to ${dark ? "light" : "dark"} mode`} title={`Switch to ${dark ? "light" : "dark"} mode`}>{dark ? <Sun size={17} /> : <Moon size={17} />}<span>{dark ? "Light mode" : "Dark mode"}</span></button>;
}

// Authentication layout
function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="auth-shell">
      <div className="auth-top-actions"><Link to="/" className="auth-back-link"><ArrowLeftRight size={15} /> Back to home</Link><ThemeButton /></div>
      <div className="auth-layout">
        <motion.aside className="auth-showcase" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .45 }}>
          <Brand />
          <div className="auth-showcase-copy">
            <span className="auth-kicker"><Boxes size={15} /> INVENTORY OPERATIONS PLATFORM</span>
            <h2>Every item.<br /><span>Every transaction.</span><br />In control.</h2>
            <p>One clear workspace for products, suppliers, customers, orders and stock movement.</p>
            <div className="auth-trust-list"><span><Check size={15} /> Real-time inventory visibility</span><span><Check size={15} /> Secure role-based access</span><span><Check size={15} /> Clear purchasing and sales records</span></div>
          </div>
          <div className="auth-showcase-footer">STOCKFLOW <span>·</span> INVENTORY MANAGEMENT</div>
        </motion.aside>
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }} className="auth-form-panel">
          <div className="auth-form-heading"><span className="auth-form-kicker">YOUR WORKSPACE</span><h1>{title}</h1><p>{subtitle}</p></div>
          {children}
          <p className="auth-copyright">© {new Date().getFullYear()} StockFlow. All rights reserved.</p>
        </motion.section>
      </div>
    </main>
  );
}

// Login page
function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your StockFlow workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Email address
          </label>

          <div className="relative">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              size={18}
            />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Password
          </label>

          <div className="relative">
            <LockKeyhole
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              size={18}
            />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled
            className="cursor-not-allowed text-xs font-semibold text-[var(--muted)] opacity-60"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
          {!isSubmitting && <ArrowRight size={17} />}
        </button>
      </form>

      <div className="muted my-6 flex items-center gap-3 text-xs">
        <div className="h-px flex-1 bg-[var(--border)]" />
        OR
        <div className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <p className="text-center text-sm text-[var(--muted)]">
        Don't have an account?{" "}
        <Link to="/signup" className="font-semibold text-[var(--accent)]">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}

// Signup page
function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await signup(fullName, email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start managing your business with StockFlow."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Full name
          </label>

          <div className="relative">
            <User
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              size={18}
            />
            <input
              type="text"
              required
              minLength={3}
              maxLength={100}
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Email address
          </label>

          <div className="relative">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              size={18}
            />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Password
          </label>

          <div className="relative">
            <LockKeyhole
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              size={18}
            />
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
          {!isSubmitting && <ArrowRight size={17} />}
        </button>
      </form>

      <p className="muted mt-6 text-center text-sm">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-[var(--accent)]">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

// Dashboard API response types
interface DashboardSummary {
  total_products: number;
  total_suppliers: number;
  total_customers: number;
  total_inventory_value: string | number;
  total_sales: string | number;
  total_purchases: string | number;
  low_stock_count: number;
  out_of_stock_count: number;
}

interface StockAlertProduct {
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
  total_amount: string | number;
  created_at: string;
}

interface RecentStockMovement {
  id: number;
  product_id: number;
  movement_type: string;
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reference: string | null;
  created_at: string;
}

interface DashboardData {
  summary: DashboardSummary;
  lowStock: StockAlertProduct[];
  outOfStock: StockAlertProduct[];
  recentOrders: RecentOrder[];
  recentMovements: RecentStockMovement[];
}

const emptyDashboard: DashboardData = {
  summary: {
    total_products: 0,
    total_suppliers: 0,
    total_customers: 0,
    total_inventory_value: 0,
    total_sales: 0,
    total_purchases: 0,
    low_stock_count: 0,
    out_of_stock_count: 0,
  },
  lowStock: [],
  outOfStock: [],
  recentOrders: [],
  recentMovements: [],
};

function formatCurrency(value: string | number) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function StatusPill({ status }: { status: string }) {
  const normalized = status.toLowerCase().replaceAll("_", " ");
  const tone = ["completed", "delivered", "paid"].includes(normalized)
    ? "bg-emerald-500/10 text-emerald-500"
    : ["cancelled", "canceled", "failed"].includes(normalized)
      ? "bg-red-500/10 text-red-500"
      : "bg-amber-500/10 text-amber-500";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tone}`}>
      {normalized}
    </span>
  );
}

// Live dashboard
function DashboardPlaceholder({ title = "Dashboard" }: { title?: string }) {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData>(emptyDashboard);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setIsLoading(true);
    setError("");

    try {
      const [summary, lowStock, outOfStock, recentOrders, recentMovements] =
        await Promise.all([
          apiRequest<DashboardSummary>("/dashboard/summary"),
          apiRequest<StockAlertProduct[]>("/dashboard/low-stock"),
          apiRequest<StockAlertProduct[]>("/dashboard/out-of-stock"),
          apiRequest<RecentOrder[]>("/dashboard/recent-orders?limit=5"),
          apiRequest<RecentStockMovement[]>("/dashboard/recent-stock-movements?limit=5"),
        ]);

      setDashboard({ summary, lowStock, outOfStock, recentOrders, recentMovements });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);


  const { summary } = dashboard;
  const statCards = [
    { label: "Total Products", value: summary.total_products.toLocaleString(), icon: Package, color: "text-violet-400", note: "Products in catalogue" },
    { label: "Suppliers", value: summary.total_suppliers.toLocaleString(), icon: Truck, color: "text-sky-400", note: "Registered suppliers" },
    { label: "Customers", value: summary.total_customers.toLocaleString(), icon: Users, color: "text-emerald-400", note: "Registered customers" },
    { label: "Inventory Value", value: formatCurrency(summary.total_inventory_value), icon: Boxes, color: "text-amber-400", note: "Current stock value" },
  ];

  return (
    <main className="dashboard-page bg-[var(--bg)] text-[var(--text)]">
      <div className="dashboard-content">

        <section className="dashboard-heading flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">StockFlow workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="muted mt-2 text-sm">Welcome back, {user?.full_name}. Here is your inventory overview.</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs text-[var(--muted)]">
            Signed in as <span className="font-semibold capitalize text-[var(--text)]">{user?.role}</span>
          </div>
        </section>

        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-500">
            <div className="flex items-center gap-2"><AlertTriangle size={18} />{error}</div>
            <button onClick={() => void loadDashboard()} className="font-semibold underline">Try again</button>
          </div>
        )}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="surface rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <p className="muted text-sm">{card.label}</p>
                  <div className="rounded-xl bg-[var(--accent-soft)] p-2.5"><Icon size={19} className={card.color} /></div>
                </div>
                <p className="mt-5 break-words text-2xl font-bold tracking-tight">{isLoading ? "—" : card.value}</p>
                <p className="muted mt-1 text-xs">{card.note}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="surface rounded-2xl p-5">
            <div className="flex items-center gap-3"><div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500"><TrendingUp size={19} /></div><div><p className="muted text-sm">Total Sales</p><p className="mt-1 text-xl font-bold">{isLoading ? "—" : formatCurrency(summary.total_sales)}</p></div></div>
          </div>
          <div className="surface rounded-2xl p-5">
            <div className="flex items-center gap-3"><div className="rounded-xl bg-sky-500/10 p-2.5 text-sky-400"><ShoppingCart size={19} /></div><div><p className="muted text-sm">Total Purchases</p><p className="mt-1 text-xl font-bold">{isLoading ? "—" : formatCurrency(summary.total_purchases)}</p></div></div>
          </div>
        </section>

        <section className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="surface rounded-2xl p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-semibold">Stock alerts</h2><p className="muted mt-1 text-xs">Products requiring attention</p></div><AlertTriangle className="text-amber-400" size={20} /></div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"><p className="text-xs text-amber-500">Low stock</p><p className="mt-2 text-3xl font-bold">{isLoading ? "—" : summary.low_stock_count}</p></div>
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4"><p className="text-xs text-red-500">Out of stock</p><p className="mt-2 text-3xl font-bold">{isLoading ? "—" : summary.out_of_stock_count}</p></div>
            </div>
            <div className="mt-5 space-y-3">
              {isLoading ? <p className="muted text-sm">Loading stock alerts...</p> : dashboard.lowStock.length === 0 ? <p className="muted text-sm">No low-stock products.</p> : dashboard.lowStock.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{product.name}</p><p className="muted mt-1 text-xs">SKU: {product.sku}</p></div>
                  <p className="shrink-0 text-xs font-semibold text-amber-500">{product.stock_quantity} / {product.reorder_level}</p>
                </div>
              ))}
            </div>
            {dashboard.outOfStock.length > 0 && <p className="mt-3 text-xs text-red-500">{dashboard.outOfStock.length} out-of-stock product(s) need replenishment.</p>}
          </div>

          <div className="surface rounded-2xl p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-semibold">Recent orders</h2><p className="muted mt-1 text-xs">Latest customer orders</p></div><PackageCheck className="text-[var(--accent)]" size={20} /></div>
            <div className="mt-5 space-y-4">
              {isLoading ? <p className="muted text-sm">Loading recent orders...</p> : dashboard.recentOrders.length === 0 ? <p className="muted text-sm">No orders found yet.</p> : dashboard.recentOrders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
                  <div><p className="text-sm font-semibold">Order #{order.id}</p><p className="muted mt-1 text-xs">Customer #{order.customer_id} · {formatDate(order.created_at)}</p></div>
                  <div className="text-right"><p className="text-sm font-semibold">{formatCurrency(order.total_amount)}</p><div className="mt-1"><StatusPill status={order.status} /></div></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="surface mt-5 rounded-2xl p-5">
          <div className="flex items-center justify-between"><div><h2 className="font-semibold">Recent stock movements</h2><p className="muted mt-1 text-xs">Latest inventory quantity changes</p></div><Activity size={20} className="text-[var(--accent)]" /></div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="muted border-b border-[var(--border)] text-xs"><tr><th className="pb-3 pr-4 font-medium">Product</th><th className="pb-3 pr-4 font-medium">Movement</th><th className="pb-3 pr-4 font-medium">Quantity</th><th className="pb-3 pr-4 font-medium">Stock change</th><th className="pb-3 font-medium">Date</th></tr></thead>
              <tbody>
                {isLoading ? <tr><td colSpan={5} className="muted py-5">Loading stock movements...</td></tr> : dashboard.recentMovements.length === 0 ? <tr><td colSpan={5} className="muted py-5">No stock movements found.</td></tr> : dashboard.recentMovements.map((movement) => (
                  <tr key={movement.id} className="border-b border-[var(--border)] last:border-0"><td className="py-3 pr-4 font-medium">Product #{movement.product_id}</td><td className="py-3 pr-4 capitalize">{movement.movement_type.replaceAll("_", " ")}</td><td className="py-3 pr-4">{movement.quantity}</td><td className="py-3 pr-4">{movement.previous_stock} → {movement.new_stock}</td><td className="muted py-3">{formatDate(movement.created_at)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="muted mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-5 text-xs">
          <span>STOCKFLOW · Inventory Management System</span>
          <span>Dashboard data is loaded from your FastAPI backend.</span>
        </footer>
      </div>
    </main>
  );
}


// Main application
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Authentication */}
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <GuestRoute>
              <SignupPage />
            </GuestRoute>
          }
        />

        {/* Main Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin", "staff"]}>
              <DashboardPlaceholder />
            </ProtectedRoute>
          }
        />

        {/* Admin Workspace */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <DashboardPlaceholder title="Admin workspace coming next" />
            </ProtectedRoute>
          }
        />

        {/* Staff Workspace */}
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={["staff"]}>
              <DashboardPlaceholder title="Staff workspace coming next" />
            </ProtectedRoute>
          }
        />

        {/* Products - Admin and Staff */}
        <Route
          path="/products"
          element={
            <ProtectedRoute allowedRoles={["admin", "staff"]}>
              <ProductsPage />
            </ProtectedRoute>
          }
        />

        {/* Add Product - Admin Only */}
        <Route
          path="/products/new"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ProductForm />
            </ProtectedRoute>
          }
        />

        {/* Product Details - Admin and Staff */}
        <Route
          path="/products/:productId"
          element={
            <ProtectedRoute allowedRoles={["admin", "staff"]}>
              <ProductDetails />
            </ProtectedRoute>
          }
        />

        {/* Edit Product - Admin Only */}
        <Route
          path="/products/:productId/edit"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ProductForm />
            </ProtectedRoute>
          }
        />

        {/* Suppliers - Admin and Staff */}
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute allowedRoles={["admin", "staff"]}>
              <SuppliersPage />
            </ProtectedRoute>
          }
        />

        {/* Add Supplier - Admin Only */}
        <Route
          path="/suppliers/new"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SupplierForm />
            </ProtectedRoute>
          }
        />

        {/* Supplier Details - Admin and Staff */}
        <Route
          path="/suppliers/:supplierId"
          element={
            <ProtectedRoute allowedRoles={["admin", "staff"]}>
              <SupplierDetails />
            </ProtectedRoute>
          }
        />

        {/* Edit Supplier - Admin Only */}
        <Route
          path="/suppliers/:supplierId/edit"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SupplierForm />
            </ProtectedRoute>
          }
        />
        {/* Customers - Admin and Staff */}
<Route
  path="/customers"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <CustomersPage />
    </ProtectedRoute>
  }
/>

{/* Add Customer - Admin and Staff */}
<Route
  path="/customers/new"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <CustomerForm />
    </ProtectedRoute>
  }
/>

{/* Customer Details - Admin and Staff */}
<Route
  path="/customers/:customerId"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <CustomerDetails />
    </ProtectedRoute>
  }
/>

{/* Edit Customer - Admin and Staff */}
<Route
  path="/customers/:customerId/edit"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <CustomerForm />
    </ProtectedRoute>
  }
/>
{/* Orders - Admin and Staff */}
<Route
  path="/orders"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <OrdersPage />
    </ProtectedRoute>
  }
/>

{/* Create Order - Admin and Staff */}
<Route
  path="/orders/new"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <OrderForm />
    </ProtectedRoute>
  }
/>

{/* Order Details - Admin and Staff */}
<Route
  path="/orders/:orderId"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <OrderDetails />
    </ProtectedRoute>
  }
/>
{/* Purchases */}
<Route
  path="/purchases"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <PurchasesPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/purchases/new"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <PurchaseForm />
    </ProtectedRoute>
  }
/>

<Route
  path="/purchases/:purchaseId"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <PurchaseDetails />
    </ProtectedRoute>
  }
/>
<Route
  path="/stock-movements"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <StockMovementsPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/stock-movements/new"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <StockMovementForm />
    </ProtectedRoute>
  }
/>

<Route
  path="/stock-movements/:movementId"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <StockMovementDetails />
    </ProtectedRoute>
  }
/>
<Route
  path="/reports"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <ReportsPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/settings"
  element={
    <ProtectedRoute allowedRoles={["admin", "staff"]}>
      <SettingsPage />
    </ProtectedRoute>
  }
/>

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
