import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { actions, useStore } from "@/lib/store";
import type { BillItem } from "@/lib/types";
import { Plus, Trash2, Search, FileText, Eraser, Printer } from "lucide-react";

export const Route = createFileRoute("/app/new-bill")({
  head: () => ({ meta: [{ title: "New Bill — ABC Mart" }] }),
  component: NewBill,
});

function NewBill() {
  const s = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | "">("");
  const [qty, setQty] = useState<number>(1);
  const [discount, setDiscount] = useState<number>(0);
  const [items, setItems] = useState<BillItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const invoiceNo = `INV-${s.invoiceCounter}`;
  const dateStr = new Date().toLocaleDateString();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return s.products;
    return s.products.filter((p) => p.name.toLowerCase().includes(q) || String(p.id).includes(q));
  }, [s.products, query]);

  const subtotal = items.reduce((a, i) => a + i.total, 0);
  const discountAmount = Math.min(Math.max(0, discount), subtotal);
  const taxable = Math.max(0, subtotal - discountAmount);
  const vat = +(taxable * s.settings.vatRate).toFixed(2);
  const total = +(taxable + vat).toFixed(2);

  function addItem() {
    setError(null);
    const pid = Number(selectedId);
    const product = s.products.find((p) => p.id === pid);
    if (!product) {
      setError("Please select a valid product.");
      return;
    }
    if (!qty || qty <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }
    if (qty > product.stock) {
      setError(`Only ${product.stock} in stock.`);
      return;
    }

    const existing = items.find((i) => i.productId === pid);
    if (existing) {
      setItems(
        items.map((i) =>
          i.productId === pid
            ? { ...i, quantity: i.quantity + qty, total: (i.quantity + qty) * i.price }
            : i,
        ),
      );
    } else {
      setItems([
        ...items,
        {
          productId: pid,
          name: product.name,
          price: product.price,
          quantity: qty,
          total: qty * product.price,
        },
      ]);
    }
    setQty(1);
    setSelectedId("");
    setQuery("");
  }

  function removeItem(pid: number) {
    setItems(items.filter((i) => i.productId !== pid));
  }

  function clearAll() {
    setItems([]);
    setName("");
    setPhone("");
    setAddress("");
    setSelectedCustomer("");
    setDiscount(0);
    setError(null);
    setOk(null);
  }

  function validateCustomer(): string | null {
    if (!name.trim()) return "Customer name is required.";
    if (!/^\d{7,14}$/.test(phone)) return "Phone must be 7–14 digits.";
    if (!address.trim()) return "Address is required.";
    return null;
  }

  function selectCustomer(id: string) {
    setSelectedCustomer(id);
    if (!id) {
      setName("");
      setPhone("");
      setAddress("");
      return;
    }
    const customer = s.customers.find((c) => c.id === id);
    if (customer) {
      setName(customer.name);
      setPhone(customer.phone);
      setAddress(customer.address);
    }
  }

  function generate(printAfter = false) {
    const cErr = validateCustomer();
    if (cErr) {
      setError(cErr);
      return;
    }
    if (items.length === 0) {
      setError("Add at least one item.");
      return;
    }

    const inv = actions.createInvoice({
      customer: { name: name.trim(), phone: phone.trim(), address: address.trim() },
      items,
      discount: discountAmount,
    });
    setOk(`Invoice ${inv.id} generated and saved.`);
    if (printAfter) {
      navigate({
        to: "/app/invoices/$id",
        params: { id: inv.id },
        search: { print: "1" } as never,
      });
    } else {
      navigate({ to: "/app/invoices" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Create New Bill</h1>
          <p className="text-sm text-muted-foreground">
            {invoiceNo} · {dateStr}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-outline" onClick={clearAll}>
            <Eraser size={16} /> Clear
          </button>
        </div>
      </div>

      {error && (
        <div className="card !p-4 border-danger/40 bg-danger/10 text-danger text-sm">{error}</div>
      )}
      {ok && (
        <div className="card !p-4 border-success/40 bg-success/10 text-success text-sm">{ok}</div>
      )}

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Customer */}
          <div className="card">
            <h3 className="font-semibold mb-4">Customer Details</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="Saved Customer" className="md:col-span-2">
                <select
                  className="input-field"
                  value={selectedCustomer}
                  onChange={(e) => selectCustomer(e.target.value)}
                >
                  <option value="">New customer...</option>
                  {s.customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} — {customer.phone}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Customer Name *">
                <input
                  className="input-field"
                  value={name}
                  onChange={(e) => {
                    setSelectedCustomer("");
                    setName(e.target.value);
                  }}
                  placeholder="Ram Sharma"
                />
              </Field>
              <Field label="Phone Number *">
                <input
                  className="input-field"
                  value={phone}
                  onChange={(e) => {
                    setSelectedCustomer("");
                    setPhone(e.target.value);
                  }}
                  placeholder="9841234567"
                  inputMode="numeric"
                />
              </Field>
              <Field label="Address *" className="md:col-span-2">
                <input
                  className="input-field"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Baneshwor, Kathmandu"
                />
              </Field>
              <Field label="Invoice Number">
                <input className="input-field mono" value={invoiceNo} readOnly />
              </Field>
              <Field label="Date">
                <input className="input-field" value={dateStr} readOnly />
              </Field>
            </div>
          </div>

          {/* Add item */}
          <div className="card">
            <h3 className="font-semibold mb-4">Add Product</h3>
            <div className="grid md:grid-cols-[1fr_2fr_100px_auto] gap-3">
              <Field label="Search">
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    className="input-field pl-9"
                    placeholder="Rice, 101..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
              </Field>
              <Field label="Product">
                <select
                  className="input-field"
                  value={selectedId}
                  onChange={(e) =>
                    setSelectedId(e.target.value === "" ? "" : Number(e.target.value))
                  }
                >
                  <option value="">Select product...</option>
                  {filtered.length === 0 ? (
                    <option value="" disabled>
                      No matching products
                    </option>
                  ) : (
                    filtered.map((p) => (
                      <option key={p.id} value={p.id} disabled={p.stock === 0}>
                        {p.id} · {p.name} — Rs. {p.price} {p.stock === 0 ? "(out of stock)" : ""}
                      </option>
                    ))
                  )}
                </select>
              </Field>
              <Field label="Quantity">
                <input
                  type="number"
                  min={1}
                  className="input-field"
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                />
              </Field>
              <div className="flex items-end">
                <button className="btn btn-primary w-full" onClick={addItem}>
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="card !p-0 overflow-hidden">
            <div className="p-5 border-b border-border">
              <h3 className="font-semibold">Bill Items</h3>
              <p className="text-xs text-muted-foreground">
                {items.length} item{items.length !== 1 && "s"}
              </p>
            </div>
            {items.length === 0 ? (
              <div className="p-10 text-center text-sm text-muted-foreground">
                No items yet. Add a product above to begin.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-pro">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th className="text-right">Price</th>
                      <th className="text-center">Qty</th>
                      <th className="text-right">Total</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((i) => (
                      <tr key={i.productId}>
                        <td>
                          <div className="font-medium">{i.name}</div>
                          <div className="text-xs text-muted-foreground mono">#{i.productId}</div>
                        </td>
                        <td className="text-right mono">{i.price.toFixed(2)}</td>
                        <td className="text-center mono">{i.quantity}</td>
                        <td className="text-right font-semibold mono">{i.total.toFixed(2)}</td>
                        <td>
                          <button
                            onClick={() => removeItem(i.productId)}
                            className="btn btn-ghost !p-2 text-danger"
                            aria-label="Remove"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Summary sidebar */}
        <div>
          <div className="card sticky top-24">
            <h3 className="font-semibold">Summary</h3>
            <div className="mt-4 space-y-2 text-sm">
              <Row label="Items" value={items.length.toString()} />
              <Row label="Subtotal" value={fmt(subtotal)} />
              <Row label={`VAT (${(s.settings.vatRate * 100).toFixed(0)}%)`} value={fmt(vat)} />
              <div className="pt-3 mt-3 border-t border-border flex items-center justify-between">
                <span className="font-semibold">Grand Total</span>
                <span className="font-bold text-xl text-primary mono">{fmt(total)}</span>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                Discount
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  className="input-field pr-16"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {s.settings.currency}
                </span>
              </div>
            </div>
            <div className="mt-6 grid gap-2">
              <button type="button" className="btn btn-primary" onClick={() => generate(false)}>
                <FileText size={16} /> Generate Invoice
              </button>
              <button type="button" className="btn btn-outline" onClick={() => generate(true)}>
                <Printer size={16} /> Generate &amp; Print
              </button>
              <button type="button" className="btn btn-ghost" onClick={clearAll}>
                <Eraser size={16} /> Clear All
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</span>
      {children}
    </label>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="mono">{value}</span>
    </div>
  );
}
function fmt(n: number) {
  return (
    "Rs. " + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}
