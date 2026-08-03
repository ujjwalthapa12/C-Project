import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, todaySales } from "@/lib/store";
import { Receipt, Package, Users, TrendingUp, ArrowUpRight, Plus } from "lucide-react";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — ABC Mart" }] }),
  component: Dashboard,
});

function Dashboard() {
  const s = useStore();
  const today = todaySales(s.invoices);
  const totalRevenue = s.invoices.reduce((a, i) => a + i.total, 0);
  const lowStock = s.products.filter((p) => p.stock < 50).length;

  const stats = [
    {
      label: "Today's Sales",
      value: fmt(today),
      delta: "+18%",
      icon: TrendingUp,
      color: "success",
    },
    {
      label: "Total Bills",
      value: s.invoices.length,
      delta: `${s.invoices.length} lifetime`,
      icon: Receipt,
      color: "primary",
    },
    {
      label: "Products",
      value: s.products.length,
      delta: `${lowStock} low stock`,
      icon: Package,
      color: "warning",
    },
    {
      label: "Customers",
      value: s.customers.length,
      delta: "Saved",
      icon: Users,
      color: "primary",
    },
  ];

  const recent = s.invoices.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Welcome back 👋</h1>
          <p className="text-sm text-muted-foreground">
            Here's what's happening at your store today.
          </p>
        </div>
        <Link to="/app/new-bill" className="btn btn-primary">
          <Plus size={16} /> Create New Bill
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card card-hover">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  {s.label}
                </div>
                <div className="text-2xl md:text-3xl font-bold mt-2">
                  {typeof s.value === "number" ? s.value : s.value}
                </div>
              </div>
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center bg-primary-soft text-primary`}
              >
                <s.icon size={18} />
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">{s.delta}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Recent bills */}
        <div className="card lg:col-span-2 !p-0 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <div>
              <h3 className="font-semibold">Recent Bills</h3>
              <p className="text-xs text-muted-foreground">Last {recent.length} invoices</p>
            </div>
            <Link
              to="/app/invoices"
              className="text-sm text-primary font-medium flex items-center gap-1"
            >
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          {recent.length === 0 ? (
            <EmptyState label="No bills yet — create your first one." />
          ) : (
            <table className="table-pro">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <Link
                        to="/app/invoices/$id"
                        params={{ id: i.id }}
                        className="mono font-medium text-primary"
                      >
                        {i.id}
                      </Link>
                    </td>
                    <td>{i.customer.name || "Walk-in"}</td>
                    <td className="text-muted-foreground">
                      {new Date(i.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-right font-semibold mono">{fmt(i.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Quick actions */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold">Quick Actions</h3>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link to="/app/new-bill" className="btn btn-outline">
                <Receipt size={16} /> New Bill
              </Link>
              <Link to="/app/products" className="btn btn-outline">
                <Package size={16} /> Products
              </Link>
              <Link to="/app/customers" className="btn btn-outline">
                <Users size={16} /> Customers
              </Link>
              <Link to="/app/invoices" className="btn btn-outline">
                <TrendingUp size={16} /> Sales
              </Link>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold">Top Products</h3>
            <div className="mt-3 space-y-2">
              {s.products.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">Stock: {p.stock}</div>
                  </div>
                  <div className="font-semibold mono">{fmt(p.price)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card hero-gradient text-white">
            <div className="text-xs opacity-80">Total Revenue</div>
            <div className="text-3xl font-bold mt-1">{fmt(totalRevenue)}</div>
            <div className="text-xs opacity-80 mt-2">Across {s.invoices.length} invoices</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return <div className="p-10 text-center text-sm text-muted-foreground">{label}</div>;
}
function fmt(n: number) {
  return (
    "Rs. " + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}
