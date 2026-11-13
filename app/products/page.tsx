"use client";

import { useEffect, useState } from "react";

import { ProductGrid } from "@/components/product-grid";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@/lib/fake-api";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>();

  // The browser asks the API for the products after the page has loaded.
  useEffect(() => {
    async function loadProducts() {
      const response = await fetch("/api/products?delay=600");
      setProducts(await response.json());
    }
    loadProducts();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">All products</h1>
      {products ? (
        <ProductGrid products={products} />
      ) : (
        <Skeleton className="h-96 w-full" />
      )}
    </div>
  );
}
