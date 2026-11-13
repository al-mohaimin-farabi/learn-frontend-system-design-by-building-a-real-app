"use client";

import { createContext, useContext, useState } from "react";

import type { Product } from "@/lib/fake-api";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type Cart = {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (id: string) => void;
};

const CartContext = createContext<Cart | undefined>(undefined);

// The cart lives in memory only: a refresh empties it. Chapter 3 fixes that.
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function addItem(product: Product) {
    setItems((current) => {
      const alreadyInCart = current.some((item) => item.id === product.id);
      if (alreadyInCart) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      const { id, name, price, image } = product;
      return [...current, { id, name, price, image, quantity: 1 }];
    });
  }

  function removeItem(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <CartContext value={{ items, addItem, removeItem }}>{children}</CartContext>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}
