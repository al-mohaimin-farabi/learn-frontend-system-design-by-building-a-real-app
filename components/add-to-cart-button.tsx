"use client";

import { toast } from "sonner";

import { useDictionary } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/cart-store";
import type { Product } from "@/lib/fake-api";
import { fill } from "@/lib/i18n/message";

// The only part of the product page that needs JavaScript in the browser:
// it reacts to a click and changes the cart.
export function AddToCartButton({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const { cart } = useDictionary().products;

  function addToCart() {
    addItem(product);
    toast.success(fill(cart.added, { name: product.name }));
  }

  return (
    <Button
      className="h-11 px-6"
      disabled={product.stock === 0}
      onClick={addToCart}
    >
      {cart.add}
    </Button>
  );
}
