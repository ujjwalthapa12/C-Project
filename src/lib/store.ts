import { useSyncExternalStore } from "react";
import type { Product, Customer, Invoice, Settings } from "./types";

/* ------------------------------------------------------------------
   Lightweight localStorage-backed store with subscription support.
   The core billing math (subtotal, VAT, total) is done exactly like
   the reference C backend in /public/src/functions.c.
   ------------------------------------------------------------------ */

const KEY = "abcmart:v1";

type State = {
  products: Product[];
  customers: Customer[];
  invoices: Invoice[];
  settings: Settings;
  invoiceCounter: number;
};

const DEFAULT_PRODUCTS: Product[] = [
  { id: 101, name: "Rice", price: 80, stock: 120, category: "Grocery" },
  { id: 102, name: "Sugar", price: 120, stock: 80, category: "Grocery" },
  { id: 103, name: "Oil", price: 220, stock: 60, category: "Grocery" },
  { id: 104, name: "Milk", price: 70, stock: 200, category: "Dairy" },
  { id: 105, name: "Bread", price: 50, stock: 45, category: "Bakery" },
  { id: 106, name: "Eggs", price: 18, stock: 300, category: "Dairy" },
  { id: 107, name: "Soap", price: 45, stock: 150, category: "Personal Care" },
  { id: 108, name: "Shampoo", price: 180, stock: 90, category: "Personal Care" },
  { id: 109, name: "Tea", price: 250, stock: 70, category: "Beverages" },
  { id: 110, name: "Coffee", price: 350, stock: 55, category: "Beverages" },
];

const DEFAULT_SETTINGS: Settings = {
  storeName: "ABC Mart",
  storeAddress: "Kathmandu, Nepal",
  storePhone: "01-4444555",
  vatRate: 0.13,
  currency: "Rs.",
  theme: "light",
};

const INITIAL: State = {
  products: DEFAULT_PRODUCTS,
  customers: [],
  invoices: [],
  settings: DEFAULT_SETTINGS,
  invoiceCounter: 1001,
};

function load(): State {
  if (typeof window === "undefined") return INITIAL;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return INITIAL;
    const parsed = JSON.parse(raw) as Partial<State>;
    return {
      products: parsed.products ?? INITIAL.products,
      customers: parsed.customers ?? INITIAL.customers,
      invoices: parsed.invoices
        ? parsed.invoices.map((invoice) => ({ ...invoice, discount: invoice.discount ?? 0 }))
        : INITIAL.invoices,
      settings: { ...INITIAL.settings, ...(parsed.settings ?? {}) },
      invoiceCounter: parsed.invoiceCounter ?? INITIAL.invoiceCounter,
    };
  } catch {
    return INITIAL;
  }
}

let state: State = INITIAL;
const listeners = new Set<() => void>();

function persist() {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

function setState(partial: Partial<State>) {
  state = { ...state, ...partial };
  persist();
}

/* Hydrate state on client */
if (typeof window !== "undefined") {
  state = load();
  // Apply theme immediately
  const cls = document.documentElement.classList;
  if (state.settings.theme === "dark") cls.add("dark");
  else cls.remove("dark");
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function getSnapshot() {
  return state;
}
function getServerSnapshot() {
  return INITIAL;
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function hydrateStore() {
  if (typeof window === "undefined") return;
  state = load();
  const cls = document.documentElement.classList;
  if (state.settings.theme === "dark") cls.add("dark");
  else cls.remove("dark");
  listeners.forEach((l) => l());
}

/* --------------------- Actions --------------------- */

export const actions = {
  /* Products */
  addProduct(p: Omit<Product, "id">) {
    const id = Math.max(100, ...state.products.map((x) => x.id)) + 1;
    setState({ products: [...state.products, { ...p, id }] });
  },
  updateProduct(id: number, patch: Partial<Product>) {
    setState({
      products: state.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  },
  deleteProduct(id: number) {
    setState({ products: state.products.filter((p) => p.id !== id) });
  },

  /* Customers */
  addCustomer(c: Omit<Customer, "id" | "createdAt">) {
    const customer: Customer = {
      ...c,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    setState({ customers: [customer, ...state.customers] });
    return customer;
  },
  deleteCustomer(id: string) {
    setState({ customers: state.customers.filter((c) => c.id !== id) });
  },

  /* Invoices */
  createInvoice(input: Omit<Invoice, "id" | "createdAt" | "subtotal" | "vat" | "total">) {
    const subtotal = input.items.reduce((s, i) => s + i.total, 0);
    const discount = Math.min(Math.max(0, input.discount ?? 0), subtotal);
    const taxable = Math.max(0, subtotal - discount);
    const vat = +(taxable * state.settings.vatRate).toFixed(2);
    const total = +(taxable + vat).toFixed(2);
    const id = `INV-${state.invoiceCounter}`;
    const invoice: Invoice = {
      ...input,
      id,
      subtotal: +subtotal.toFixed(2),
      discount,
      vat,
      total,
      createdAt: Date.now(),
    };

    // Deduct stock
    const products = state.products.map((p) => {
      const it = input.items.find((i) => i.productId === p.id);
      return it ? { ...p, stock: Math.max(0, p.stock - it.quantity) } : p;
    });

    // Auto-save customer if new
    const customers =
      input.customer.name &&
      !state.customers.some((c) => c.phone === input.customer.phone && input.customer.phone)
        ? [
            {
              id: crypto.randomUUID(),
              name: input.customer.name,
              phone: input.customer.phone,
              address: input.customer.address,
              createdAt: Date.now(),
            },
            ...state.customers,
          ]
        : state.customers;

    setState({
      invoices: [invoice, ...state.invoices],
      invoiceCounter: state.invoiceCounter + 1,
      products,
      customers,
    });
    return invoice;
  },
  deleteInvoice(id: string) {
    setState({ invoices: state.invoices.filter((i) => i.id !== id) });
  },

  /* Settings */
  updateSettings(patch: Partial<Settings>) {
    setState({ settings: { ...state.settings, ...patch } });
    if (patch.theme) {
      const cls = document.documentElement.classList;
      if (patch.theme === "dark") cls.add("dark");
      else cls.remove("dark");
    }
  },
  toggleTheme() {
    const next = state.settings.theme === "dark" ? "light" : "dark";
    this.updateSettings({ theme: next });
  },

  /* Danger */
  resetAll() {
    state = INITIAL;
    persist();
  },
};

/* Selectors */
export function todaySales(invoices: Invoice[]) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return invoices.filter((i) => i.createdAt >= start.getTime()).reduce((s, i) => s + i.total, 0);
}
