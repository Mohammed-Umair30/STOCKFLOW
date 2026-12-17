
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Palette,
  LogOut,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  LockKeyhole,
  Monitor,
  ChevronRight,
  Loader2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-xl bg-[var(--accent-soft)] p-2.5 text-[var(--accent)]">
          <Icon size={19} />
        </div>
        <div>
          <h2 className="font-semibold text-[var(--text)]">{title}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function InfoRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] py-4 last:border-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-3">
        <Icon size={17} className="shrink-0 text-[var(--muted)]" />
        <span className="text-sm text-[var(--muted)]">{label}</span>
      </div>
      <span className="truncate text-right text-sm font-medium text-[var(--text)]">
        {value}
      </span>
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  

  const createdDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-[var(--accent)]" size={28} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[var(--muted)]">
            <Monitor size={15} />
            Workspace
            <ChevronRight size={14} />
            Settings
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            Settings
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage your account, appearance and session preferences.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
          <span
            className={`h-2 w-2 rounded-full ${
              user.is_active ? "bg-emerald-500" : "bg-red-500"
            }`}
          />
          <span className="text-[var(--text)]">
            {user.is_active ? "Account active" : "Account inactive"}
          </span>
        </div>
      </motion.div>

      {/* Profile banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--accent)] opacity-[0.09] blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-3xl font-bold text-[var(--accent)]">
            {user.full_name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold text-[var(--text)]">
                {user.full_name}
              </h2>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold capitalize text-[var(--accent)]">
                {user.role}
              </span>
            </div>

            <p className="break-all text-sm text-[var(--muted)]">
              {user.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} />
                Joined {createdDate}
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} />
                StockFlow account
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account information */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <SettingsCard
            icon={UserRound}
            title="Account Information"
            description="Your current account details."
          >
            <InfoRow
              icon={UserRound}
              label="Full name"
              value={user.full_name}
            />
            <InfoRow
              icon={Mail}
              label="Email address"
              value={user.email}
            />
            <InfoRow
              icon={ShieldCheck}
              label="Account role"
              value={user.role.toUpperCase()}
            />
            <InfoRow
              icon={CheckCircle2}
              label="Account status"
              value={user.is_active ? "Active" : "Inactive"}
            />
          </SettingsCard>
        </motion.div>

        {/* Appearance */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <SettingsCard
            icon={Palette}
            title="Appearance"
            description="Choose how StockFlow looks on your device."
          >
            <div className="mb-4 text-sm font-medium text-[var(--text)]">
              Choose your workspace atmosphere
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {([
                { id: "dark", name: "Midnight", note: "Graphite & violet", colors: ["#090b14", "#9278ff", "#25243b"] },
                { id: "light", name: "Pearl", note: "Clean & minimal", colors: ["#f4f5fa", "#6f55e8", "#d8d9e7"] },
                { id: "royal", name: "Royal Purple", note: "Deep violet glow", colors: ["#100b20", "#a78bfa", "#39265e"] },
                { id: "ocean", name: "Ocean Blue", note: "Calm blue depth", colors: ["#071522", "#38bdf8", "#123d59"] },
                { id: "emerald", name: "Emerald", note: "Luxury green", colors: ["#081811", "#34d399", "#174b36"] },
                { id: "cyber", name: "Cyber Neon", note: "Electric accents", colors: ["#090d18", "#22d3ee", "#30334e"] },
              ] as const).map((item) => (
                <button key={item.id} type="button" onClick={() => setTheme(item.id)}
                  aria-pressed={theme === item.id}
                  className={`theme-choice rounded-2xl border p-3 text-left ${theme === item.id ? "is-selected" : ""}`}>
                  <span className="theme-swatch" style={{ background: `linear-gradient(135deg, ${item.colors[0]} 0 48%, ${item.colors[1]} 49% 72%, ${item.colors[2]} 73%)` }} />
                  <span className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text)]">{item.name}</span>
                    {theme === item.id && <CheckCircle2 size={16} className="text-[var(--accent)]" />}
                  </span>
                  <span className="mt-1 block text-xs text-[var(--muted)]">{item.note}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-[var(--muted)]">
              Your selection is saved on this device and applied across the entire workspace.
            </p>
          </SettingsCard>
        </motion.div>

        {/* Security */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <SettingsCard
            icon={LockKeyhole}
            title="Security & Session"
            description="Information about your authenticated session."
          >
            <div className="flex items-start gap-3 rounded-xl border border-[var(--border)] p-4">
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  Authenticated account
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  You are signed in to StockFlow using the application's
                  authentication system.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3">
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0 text-emerald-500"
              />
              <div>
                <p className="text-sm font-medium text-[var(--text)]">
                  Protected account access
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Your account access is controlled by your assigned role.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0 text-amber-500"
              />
              <div>
                <p className="text-sm font-medium text-[var(--text)]">
                  Password management
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Password change is not available until a dedicated backend
                  endpoint is implemented.
                </p>
              </div>
            </div>
          </SettingsCard>
        </motion.div>

        {/* Sign out */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <SettingsCard
            icon={LogOut}
            title="Account Actions"
            description="Manage your current StockFlow session."
          >
            <div className="rounded-xl border border-[var(--border)] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-red-500/10 p-2 text-red-500">
                  <LogOut size={19} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[var(--text)]">
                    Sign out
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    End your current authenticated session.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut size={17} />
                    Sign out of StockFlow
                  </>
                )}
              </button>
            </div>
          </SettingsCard>
        </motion.div>
      </div>

      <p className="text-center text-xs text-[var(--muted)]">
        STOCKFLOW · Account & Workspace Settings
      </p>
    </div>
  );
}
