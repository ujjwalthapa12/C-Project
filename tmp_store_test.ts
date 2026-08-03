globalThis.window = {
  localStorage: {
    storage: {} as Record<string, string>,
    getItem(key: string) {
      return this.storage[key] ?? null;
    },
    setItem(key: string, value: string) {
      this.storage[key] = String(value);
    },
    removeItem(key: string) {
      delete this.storage[key];
    },
  },
  document: {
    documentElement: {
      classList: {
        add() {},
        remove() {},
      },
    },
  },
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).localStorage = (globalThis.window as any).localStorage;

import { actions } from './src/lib/store.ts';

const inv = actions.createInvoice({
  customer: { name: 'Test', phone: '1234567', address: 'A' },
  items: [{ productId: 101, name: 'Rice', price: 80, quantity: 1, total: 80 }],
  discount: 0,
});
console.log('created', inv.id);
console.log('saved', JSON.parse(globalThis.localStorage.getItem('abcmart:v1') || 'null'));
