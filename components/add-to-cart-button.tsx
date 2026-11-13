"use client";

import { toast } from "sonner";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/fake-api";

// The only part of the product page that needs JavaScript in the browser:
// it reacts to a click and changes the cart.
export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();

  function addToCart() {
    addItem(product);
    toast.success(`${product.name} added to your cart`);
  }

  return (
    <Button
      className="h-11 px-6"
      disabled={product.stock === 0}
      onClick={addToCart}
    >
      Add to cart
    </Button>
  );
}
