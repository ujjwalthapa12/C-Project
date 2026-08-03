import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { actions, useStore } from "@/lib/store";
import { Save, Trash2, Moon, Sun } from "lucide-react";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "Settings — ABC Mart" }] }),
  component: Settings,
});

function Settings() {
  const s = useStore();
  const [form, setForm] = useState(s.settings);
  const [saved, setSaved] = useState(false);

  function save() {
    actions.updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Customize your store & preferences.</p>
      </div>

      <div className="card">
        <h3 className="font-semibold">Store Information</h3>
        <div className="mt-4 grid md:grid-cols-2 gap-3">
          <Field label="Store Name">
            <input
              className="input-field"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            />
          </Field>
          <Field label="Phone">
            <input
              className="input-field"
              value={form.storePhone}
              onChange={(e) => setForm({ ...form, storePhone: e.target.value })}
            />
          </Field>
          <Field label="Address" className="md:col-span-2">
            <input
              className="input-field"
              value={form.storeAddress}
              onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
            />
          </Field>
          <Field label="Currency Symbol">
            <input
              className="input-field"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            />
          </Field>
          <Field label="VAT Rate (%)">
            <input
              type="number"
              min={0}
              max={100}
              step="0.5"
              className="input-field"
              value={form.vatRate * 100}
              onChange={(e) => setForm({ ...form, vatRate: Number(e.target.value) / 100 })}
            />
          </Field>
        </div>
        <div className="mt-6 flex items-center gap-3">
          <button className="btn btn-primary" onClick={save}>
            <Save size={16} /> Save Changes
          </button>
          {saved && <span className="text-sm text-success">✓ Saved</span>}
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold">Appearance</h3>
        <p className="text-sm text-muted-foreground mt-1">Choose light or dark theme.</p>
        <div className="mt-4 flex gap-3">
          <button
            className={`btn ${s.settings.theme === "light" ? "btn-primary" : "btn-outline"}`}
            onClick={() => actions.updateSettings({ theme: "light" })}
          >
            <Sun size={16} /> Light
          </button>
          <button
            className={`btn ${s.settings.theme === "dark" ? "btn-primary" : "btn-outline"}`}
            onClick={() => actions.updateSettings({ theme: "dark" })}
          >
            <Moon size={16} /> Dark
          </button>
        </div>
      </div>

      <div className="card border-danger/30">
        <h3 className="font-semibold text-danger">Danger Zone</h3>
        <p className="text-sm text-muted-foreground mt-1">
          This will wipe all products, customers and invoices.
        </p>
        <button
          className="btn btn-danger mt-4"
          onClick={() => confirm("Reset ALL data? This cannot be undone.") && actions.resetAll()}
        >
          <Trash2 size={16} /> Reset All Data
        </button>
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
