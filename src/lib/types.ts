export type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: number;
};

export type BillItem = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  total: number;
};

export type Invoice = {
  id: string; // e.g. INV-1001
  customer: { name: string; phone: string; address: string };
  items: BillItem[];
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  createdAt: number;
};

export type Settings = {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  vatRate: number; // 0.13
  currency: string;
  theme: "light" | "dark";
};
