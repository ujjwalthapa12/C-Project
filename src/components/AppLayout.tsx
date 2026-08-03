import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Receipt,
  Package,
  Users,
  LineChart,
  FileText,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Store,
} from "lucide-react";
import { useState } from "react";
import { actions, useStore } from "@/lib/store";

const nav = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/new-bill", label: "New Bill", icon: Receipt },
  { to: "/app/products", label: "Products", icon: Package },
  { to: "/app/customers", label: "Customers", icon: Users },
  { to: "/app/sales", label: "Sales", icon: LineChart },
  { to: "/app/invoices", label: "Invoices", icon: FileText },
  { to: "/app/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function AppLayout() {
  const state = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  const dark = state.settings.theme === "dark";

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay */}
      {open && (
        <button
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0 flex flex-col transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: "var(--color-sidebar)", color: "var(--color-sidebar-foreground)" }}
      >
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Store size={18} />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-sm">{state.settings.storeName}</div>
            <div className="text-[11px] opacity-70">Billing System</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors"
                style={{
                  background: active ? "var(--color-sidebar-hover)" : "transparent",
                  color: "var(--color-sidebar-foreground)",
                }}
              >
                <Icon size={18} className={active ? "opacity-100" : "opacity-70"} />
                <span>{label}</span>
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <button
            onClick={() => actions.toggleTheme()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium hover:bg-white/5 transition"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
            <span>{dark ? "Light Mode" : "Dark Mode"}</span>
          </button>
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium hover:bg-white/5 transition"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-card/60 backdrop-blur flex items-center gap-3 px-4 lg:px-8 sticky top-0 z-20">
          <button
            className="lg:hidden btn btn-ghost !p-2"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <div className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <div className="text-sm font-semibold">{currentPageLabel(pathname)}</div>
          </div>
          <Link to="/app/new-bill" className="btn btn-primary hidden sm:inline-flex">
            <Receipt size={16} /> New Bill
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          <div className="animate-in">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Close btn inside sidebar (mobile) */}
      {open && (
        <button
          onClick={() => setOpen(false)}
          className="fixed top-3 left-56 z-50 lg:hidden btn btn-ghost !p-2 text-white"
          aria-label="Close"
        >
          <X size={20} />
        </button>
      )}
    </div>
  );
}

function currentPageLabel(path: string) {
  const item = nav.find((n) => n.to === path);
  if (item) return item.label;
  if (path.startsWith("/app/invoices/")) return "Invoice";
  return "Dashboard";
}
