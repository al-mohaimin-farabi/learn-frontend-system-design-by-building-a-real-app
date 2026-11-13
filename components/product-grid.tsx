"use client";

import { useState } from "react";

import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/fake-api";
import { scoreProduct } from "@/lib/relevance";

const ALL = "All";

export function ProductGrid({ products }: { products: Product[] }) {
  const [category, setCategory] = useState(ALL);
  const [visibleProducts, setVisibleProducts] = useState(products);
  const categories = [
    ALL,
    ...new Set(products.map((product) => product.category)),
  ];

  function chooseCategory(nextCategory: string) {
    setCategory(nextCategory);
    const matching = products.filter(
      (product) => nextCategory === ALL || product.category === nextCategory,
    );
    // Best matches first. Every product is scored right here, inside the click.
    const scored = matching.map((product) => ({
      product,
      score: scoreProduct(product),
    }));
    scored.sort((first, second) => second.score - first.score);
    setVisibleProducts(scored.map((entry) => entry.product));
  }

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label="Filter by category"
        className="flex flex-wrap gap-2"
      >
        {categories.map((name) => (
          <Button
            key={name}
            variant={name === category ? "default" : "outline"}
            className="h-11 px-4"
            aria-pressed={name === category}
            onClick={() => chooseCategory(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {visibleProducts.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
