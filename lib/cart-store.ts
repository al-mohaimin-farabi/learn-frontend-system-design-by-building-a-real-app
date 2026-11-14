import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Product } from "@/lib/fake-api";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

// One store for the whole app, kept in the browser's localStorage.
// It is safe as a module-level store because nothing writes to it on the server:
// only click handlers do, and those run in the browser.
// The server renders an empty cart (it cannot read localStorage). Zustand gives React
// that same empty cart while the page hydrates, then switches to the saved one.
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product) =>
        set((state) => {
          const alreadyInCart = state.items.some(
            (item) => item.id === product.id,
          );
          if (alreadyInCart) {
            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              ),
            };
          }
          const { id, name, price, image } = product;
          return {
            items: [...state.items, { id, name, price, image, quantity: 1 }],
          };
        }),

      clearCart: () => set({ items: [] }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
    }),
    {
      name: "cartwheel-cart",
      // Change this number whenever the saved shape changes. A saved cart with
      // a different version is ignored, instead of crashing the page with old data.
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Save the items only. Functions cannot be saved as text.
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function getCartCount(items: CartItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getCartTotal(items: CartItem[]) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}
