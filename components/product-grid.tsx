"use client";

import { useRef, useState } from "react";

import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/fake-api";
import { scoreProduct } from "@/lib/relevance";
import { yieldToMain } from "@/lib/yield-to-main";

const ALL = "All";

export function ProductGrid({ products }: { products: Product[] }) {
  const [category, setCategory] = useState(ALL);
  const [visibleProducts, setVisibleProducts] = useState(products);
  // Scores already worked out, so pressing a filter twice never repeats the work.
  const scores = useRef(new Map<string, number>());
  // Only the newest click may update the list, if filters are pressed quickly.
  const latestClick = useRef(0);
  const categories = [
    ALL,
    ...new Set(products.map((product) => product.category)),
  ];

  async function chooseCategory(nextCategory: string) {
    const thisClick = ++latestClick.current;
    // Show the pressed button at once: this is what the visitor is waiting for.
    setCategory(nextCategory);
    await yieldToMain();

    const matching = products.filter(
      (product) => nextCategory === ALL || product.category === nextCategory,
    );
    for (const product of matching) {
      if (!scores.current.has(product.id)) {
        scores.current.set(product.id, scoreProduct(product));
        // One product is about 30 ms of work. Pause after each, so no single
        // task is long enough to block painting or the next click.
        await yieldToMain();
      }
      if (thisClick !== latestClick.current) return;
    }

    const sorted = [...matching].sort(
      (first, second) =>
        (scores.current.get(second.id) ?? 0) -
        (scores.current.get(first.id) ?? 0),
    );
    setVisibleProducts(sorted);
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
