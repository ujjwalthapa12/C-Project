import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { actions, useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";

export const Route = createFileRoute("/app/products")({
  head: () => ({ meta: [{ title: "Products — ABC Mart" }] }),
  component: Products,
});

function Products() {
  const s = useStore();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return s.products;
    return s.products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        String(p.id).includes(query),
    );
  }, [s.products, q]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">{s.products.length} in catalog</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add Product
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
              placeholder="Search by name, ID or category"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table-pro">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th className="text-right">Price</th>
                <th className="text-right">Stock</th>
                <th>Status</th>
                <th className="w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="mono">#{p.id}</td>
                  <td className="font-medium">{p.name}</td>
                  <td className="text-muted-foreground">{p.category}</td>
                  <td className="text-right mono">Rs. {p.price.toFixed(2)}</td>
                  <td className="text-right mono">{p.stock}</td>
                  <td>
                    {p.stock === 0 ? (
                      <span className="badge badge-danger">Out</span>
                    ) : p.stock < 50 ? (
                      <span className="badge badge-warning">Low</span>
                    ) : (
                      <span className="badge badge-success">In Stock</span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <button
                        className="btn btn-ghost !p-2"
                        onClick={() => setEditing(p)}
                        aria-label="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="btn btn-ghost !p-2 text-danger"
                        onClick={() => confirm(`Delete ${p.name}?`) && actions.deleteProduct(p.id)}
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
                  <td colSpan={7} className="text-center py-10 text-muted-foreground">
                    No products match.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(showAdd || editing) && (
        <ProductModal
          product={editing}
          onClose={() => {
            setShowAdd(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function ProductModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState<number>(product?.price ?? 0);
  const [stock, setStock] = useState<number>(product?.stock ?? 0);
  const [category, setCategory] = useState(product?.category ?? "Grocery");

  function save() {
    if (!name.trim() || price <= 0) return;
    if (product) actions.updateProduct(product.id, { name: name.trim(), price, stock, category });
    else actions.addProduct({ name: name.trim(), price, stock, category });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">{product ? "Edit Product" : "Add Product"}</h3>
          <button className="btn btn-ghost !p-2" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Name</span>
            <input
              className="input-field mt-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Category</span>
            <input
              className="input-field mt-1"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">Price (Rs.)</span>
              <input
                type="number"
                min={0}
                step="0.01"
                className="input-field mt-1"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">Stock</span>
              <input
                type="number"
                min={0}
                className="input-field mt-1"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save}>
            {product ? "Save Changes" : "Add Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
