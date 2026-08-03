import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { Printer, Download, ArrowLeft, Store } from "lucide-react";

export const Route = createFileRoute("/app/invoices/$id")({
  head: ({ params }) => ({ meta: [{ title: `${params.id} — Invoice` }] }),
  validateSearch: (s: Record<string, unknown>) => ({ print: s.print === "1" ? "1" : undefined }),
  component: InvoiceView,
});

function InvoiceView() {
  const { id } = Route.useParams();
  const { print } = Route.useSearch();
  const s = useStore();
  const invoice = s.invoices.find((i) => i.id === id);

  useEffect(() => {
    if (print === "1" && invoice) {
      setTimeout(() => window.print(), 300);
    }
  }, [print, invoice]);

  if (!invoice) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Invoice not found.</p>
        <Link to="/app/invoices" className="btn btn-outline mt-4">
          Back to invoices
        </Link>
      </div>
    );
  }

  function download() {
    if (!invoice) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(document.querySelector(".print-area")?.outerHTML ?? "");
    w.document.write(
      `<style>body{font-family:Inter,sans-serif;padding:24px;color:#111}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #eee;text-align:left}.text-right{text-align:right}</style>`,
    );
    w.document.close();
    w.focus();
    setTimeout(() => {
      w.print();
      w.close();
    }, 250);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2 no-print">
        <Link to="/app/invoices" className="btn btn-ghost">
          <ArrowLeft size={16} /> Back
        </Link>
        <div className="flex gap-2">
          <button className="btn btn-outline" onClick={download}>
            <Download size={16} /> Download
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      <div className="card print-area">
        <div className="flex items-start justify-between border-b border-border pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Store size={22} />
            </div>
            <div>
              <div className="text-xl font-bold">{s.settings.storeName}</div>
              <div className="text-xs text-muted-foreground">{s.settings.storeAddress}</div>
              <div className="text-xs text-muted-foreground">Tel: {s.settings.storePhone}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Invoice</div>
            <div className="text-lg font-bold mono">{invoice.id}</div>
            <div className="text-xs text-muted-foreground">
              {new Date(invoice.createdAt).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <div>
            <div className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">
              Billed To
            </div>
            <div className="mt-2 font-semibold">{invoice.customer.name}</div>
            <div className="text-sm text-muted-foreground">{invoice.customer.address}</div>
            <div className="text-sm text-muted-foreground mono">{invoice.customer.phone}</div>
          </div>
          <div className="sm:text-right">
            <div className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">
              Payment
            </div>
            <div className="mt-2 font-semibold">Cash</div>
            <div className="text-sm text-muted-foreground">Paid on issue</div>
          </div>
        </div>

        <table className="table-pro mt-8">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th className="text-center">Qty</th>
              <th className="text-right">Price</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((it, idx) => (
              <tr key={it.productId}>
                <td className="mono text-muted-foreground">{idx + 1}</td>
                <td className="font-medium">{it.name}</td>
                <td className="text-center mono">{it.quantity}</td>
                <td className="text-right mono">{it.price.toFixed(2)}</td>
                <td className="text-right font-semibold mono">{it.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="w-full sm:w-72 space-y-2 text-sm">
            <Row label="Subtotal" value={invoice.subtotal.toFixed(2)} />
            <Row label="Discount" value={invoice.discount.toFixed(2)} />
            <Row
              label={`VAT (${(s.settings.vatRate * 100).toFixed(0)}%)`}
              value={invoice.vat.toFixed(2)}
            />
            <div className="border-t border-border pt-2 flex justify-between font-bold text-lg">
              <span>Grand Total</span>
              <span className="mono text-primary">Rs. {invoice.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-10 text-center text-xs text-muted-foreground border-t border-border pt-6">
          <div className="font-semibold text-foreground">Thank you for shopping with us!</div>
          <div className="mt-1">Please visit again — This is a computer-generated invoice.</div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="mono">Rs. {value}</span>
    </div>
  );
}
