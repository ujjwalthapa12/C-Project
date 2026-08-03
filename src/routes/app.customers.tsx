import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { actions, useStore } from "@/lib/store";
import { Search, Trash2, UserPlus, X } from "lucide-react";

export const Route = createFileRoute("/app/customers")({
  head: () => ({ meta: [{ title: "Customers — ABC Mart" }] }),
  component: Customers,
});

function Customers() {
  const s = useStore();
  const [q, setQ] = useState("");
  const [show, setShow] = useState(false);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return s.customers;
    return s.customers.filter(
      (c) => c.name.toLowerCase().includes(query) || c.phone.includes(query),
    );
  }, [s.customers, q]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-sm text-muted-foreground">{s.customers.length} saved</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShow(true)}>
          <UserPlus size={16} /> Add Customer
        </button>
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
              placeholder="Search by name or phone"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table-pro">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Added</th>
                <th className="w-16"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium">{c.name}</td>
                  <td className="mono">{c.phone}</td>
                  <td className="text-muted-foreground">{c.address}</td>
                  <td className="text-muted-foreground">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost !p-2 text-danger"
                      onClick={() => confirm(`Delete ${c.name}?`) && actions.deleteCustomer(c.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-muted-foreground">
                    No customers yet. They're saved automatically when you create a bill.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {show && <AddModal onClose={() => setShow(false)} />}
    </div>
  );
}

function AddModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [err, setErr] = useState<string | null>(null);

  function save() {
    if (!name.trim()) return setErr("Name is required.");
    if (!/^\d{7,14}$/.test(phone)) return setErr("Phone must be 7–14 digits.");
    if (!address.trim()) return setErr("Address is required.");
    actions.addCustomer({ name: name.trim(), phone: phone.trim(), address: address.trim() });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Add Customer</h3>
          <button className="btn btn-ghost !p-2" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        {err && <div className="mt-3 text-sm text-danger">{err}</div>}
        <div className="mt-4 space-y-3">
          <input
            className="input-field"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="input-field"
            placeholder="Phone (10 digits)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="numeric"
          />
          <input
            className="input-field"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save}>
            Save Customer
          </button>
        </div>
      </div>
    </div>
  );
}
