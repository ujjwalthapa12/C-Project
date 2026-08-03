import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { actions, useStore } from "@/lib/store";
import { Search, Trash2, Eye } from "lucide-react";

export const Route = createFileRoute("/app/invoices")({
  head: () => ({ meta: [{ title: "Invoices — ABC Mart" }] }),
  component: InvoicesList,
});

function InvoicesList() {
  const s = useStore();
  const [q, setQ] = useState("");
  const hasDetail = useRouterState((s) => {
    return /^\/app\/invoices\/[^/]+$/.test(s.location.pathname);
  });

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return s.invoices;
    return s.invoices.filter(
      (i) =>
        i.id.toLowerCase().includes(query) ||
        i.customer.name.toLowerCase().includes(query) ||
        i.customer.phone.includes(query),
    );
  }, [s.invoices, q]);

  return (
    <div className="space-y-6">
      <>
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-sm text-muted-foreground">{s.invoices.length} total</p>
        </div>

        <div className="card !p-0 overflow-hidden">
          <div className="p-4 border-b border-border">
            <div className="relative max-w-sm">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                className="input-field pl-9"
                placeholder="Search invoice, name or phone"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="table-pro">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Date</th>
                  <th className="text-right">Subtotal</th>
                  <th className="text-right">VAT</th>
                  <th className="text-right">Total</th>
                  <th className="w-24">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr key={i.id}>
                    <td className="mono font-medium text-primary">{i.id}</td>
                    <td>{i.customer.name}</td>
                    <td className="mono text-muted-foreground">{i.customer.phone}</td>
                    <td className="text-muted-foreground">
                      {new Date(i.createdAt).toLocaleString()}
                    </td>
                    <td className="text-right mono">{i.subtotal.toFixed(2)}</td>
                    <td className="text-right mono">{i.vat.toFixed(2)}</td>
                    <td className="text-right font-semibold mono">{i.total.toFixed(2)}</td>
                    <td>
                      <div className="flex gap-1">
                        <Link
                          to="/app/invoices/$id"
                          params={{ id: i.id }}
                          className="btn btn-ghost !p-2"
                          aria-label="View"
                        >
                          <Eye size={14} />
                        </Link>
                        <button
                          className="btn btn-ghost !p-2 text-danger"
                          onClick={() =>
                            confirm(`Delete ${i.id}?`) && actions.deleteInvoice(i.id)
                          }
                          aria-label="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-muted-foreground">
                      No invoices.{" "}
                      <Link to="/app/new-bill" className="text-primary font-medium">
                        Create one
                      </Link>
                      .
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
      <Outlet />
    </div>
  );
}
