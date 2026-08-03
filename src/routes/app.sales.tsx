import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { TrendingUp, Receipt, DollarSign, Package } from "lucide-react";

export const Route = createFileRoute("/app/sales")({
  head: () => ({ meta: [{ title: "Sales — ABC Mart" }] }),
  component: Sales,
});

function Sales() {
  const s = useStore();
  const now = new Date();
  const day = 24 * 60 * 60 * 1000;

  // Build last 7 days
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - k));
    return d.getTime();
  });
  const dayTotals = days.map((start) =>
    s.invoices
      .filter((i) => i.createdAt >= start && i.createdAt < start + day)
      .reduce((a, i) => a + i.total, 0),
  );
  const max = Math.max(1, ...dayTotals);

  const totalRev = s.invoices.reduce((a, i) => a + i.total, 0);
  const totalItems = s.invoices.reduce(
    (a, i) => a + i.items.reduce((x, it) => x + it.quantity, 0),
    0,
  );
  const avg = s.invoices.length ? totalRev / s.invoices.length : 0;

  // Best sellers
  const map = new Map<number, { name: string; qty: number; revenue: number }>();
  for (const inv of s.invoices) {
    for (const it of inv.items) {
      const cur = map.get(it.productId) ?? { name: it.name, qty: 0, revenue: 0 };
      cur.qty += it.quantity;
      cur.revenue += it.total;
      map.set(it.productId, cur);
    }
  }
  const top = [...map.entries()].sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sales Overview</h1>
        <p className="text-sm text-muted-foreground">Insights from your invoices</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={DollarSign} label="Total Revenue" value={fmt(totalRev)} />
        <Stat icon={Receipt} label="Total Bills" value={s.invoices.length.toString()} />
        <Stat icon={Package} label="Items Sold" value={totalItems.toString()} />
        <Stat icon={TrendingUp} label="Avg Bill" value={fmt(avg)} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2">
          <h3 className="font-semibold">Last 7 Days</h3>
          <div className="mt-6 h-56 flex items-end gap-3">
            {dayTotals.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="text-[10px] mono text-muted-foreground">
                  {v ? fmt(v).replace("Rs. ", "") : ""}
                </div>
                <div
                  className="w-full hero-gradient rounded-t-md transition-all"
                  style={{ height: `${(v / max) * 100}%`, minHeight: v > 0 ? 6 : 2 }}
                />
                <div className="text-[11px] text-muted-foreground">
                  {new Date(days[i]).toLocaleDateString(undefined, { weekday: "short" })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold">Top Products</h3>
          <div className="mt-4 space-y-3">
            {top.length === 0 && <div className="text-sm text-muted-foreground">No sales yet.</div>}
            {top.map(([id, v]) => (
              <div key={id}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{v.name}</span>
                  <span className="mono">{fmt(v.revenue)}</span>
                </div>
                <div className="text-xs text-muted-foreground">{v.qty} sold</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card !p-0 overflow-hidden">
        <div className="p-5 border-b border-border">
          <h3 className="font-semibold">All Invoices</h3>
        </div>
        {s.invoices.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No invoices yet.{" "}
            <Link to="/app/new-bill" className="text-primary font-medium">
              Create the first one
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-pro">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Date</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {s.invoices.map((i) => (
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
                    <td>{i.customer.name}</td>
                    <td className="text-muted-foreground">{i.items.length}</td>
                    <td className="text-muted-foreground">
                      {new Date(i.createdAt).toLocaleString()}
                    </td>
                    <td className="text-right font-semibold mono">{fmt(i.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="card card-hover">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-muted-foreground uppercase font-medium tracking-wider">
            {label}
          </div>
          <div className="text-2xl font-bold mt-2">{value}</div>
        </div>
        <div className="w-10 h-10 rounded-lg bg-primary-soft text-primary flex items-center justify-center">
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

function fmt(n: number) {
  return (
    "Rs. " + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}
