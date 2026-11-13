"use client";

import { toast } from "sonner";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/fake-api";
import { formatPrice } from "@/lib/format";

export function ProductDetails({ product }: { product: Product }) {
  const { addItem } = useCart();
  const inStock = product.stock > 0;

  function addToCart() {
    addItem(product);
    toast.success(`${product.name} added to your cart`);
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <img
        src={product.image}
        alt={product.name}
        className="w-full rounded-xl border"
      />
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">{product.category}</p>
        <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
        <p className="text-xl font-semibold">{formatPrice(product.price)}</p>
        <p>{product.description}</p>
        <p className="text-sm text-muted-foreground">
          {inStock ? `${product.stock} in stock` : "Sold out"}
        </p>
        <Button className="h-11 px-6" disabled={!inStock} onClick={addToCart}>
          Add to cart
        </Button>
      </div>
    </div>
  );
}
