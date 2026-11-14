"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { ProductList } from "@/components/product-list";
import { ProductToolbar } from "@/components/product-toolbar";
import type { Product } from "@/lib/fake-api";
import {
  filterByCategory,
  getCategories,
  parseFilters,
  sortProducts,
} from "@/lib/product-filters";
import { scoreProduct } from "@/lib/relevance";
import { yieldToMain } from "@/lib/yield-to-main";

// Scores already worked out, so going back to a list never repeats the work.
const scores = new Map<string, number>();

type Ranking = { category: string; ids: string[] };

// The filters come from the URL, not from state: the address is the one source of truth.
export function ProductGrid({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const categories = getCategories(products);
  const filters = parseFilters(searchParams, categories);
  const matching = filterByCategory(products, filters.category);
  const [ranking, setRanking] = useState<Ranking | null>(null);

  // "Best match" is slow work (about 30 ms per product), so it runs in small steps
  // that give the browser time to paint and react. It starts again whenever the
  // address changes, and a newer address cancels an older run.
  useEffect(() => {
    if (filters.sort !== "best") return;
    let cancelled = false;

    async function rankMatching() {
      const inCategory = filterByCategory(products, filters.category);
      await yieldToMain();
      for (const product of inCategory) {
        if (!scores.has(product.id)) {
          scores.set(product.id, scoreProduct(product));
          await yieldToMain();
        }
        if (cancelled) return;
      }
      const ids = [...inCategory]
        .sort(
          (first, second) =>
            (scores.get(second.id) ?? 0) - (scores.get(first.id) ?? 0),
        )
        .map((product) => product.id);
      setRanking({ category: filters.category, ids });
    }

    rankMatching();
    return () => {
      cancelled = true;
    };
  }, [products, filters.category, filters.sort]);

  const rankingReady =
    filters.sort === "best" && ranking?.category === filters.category;
  let visibleProducts = matching;
  if (filters.sort !== "best") {
    visibleProducts = sortProducts(matching, filters.sort);
  } else if (rankingReady) {
    // The best-match order worked out above, in the same category as the address.
    visibleProducts = ranking.ids.flatMap((id) =>
      matching.filter((product) => product.id === id),
    );
  }

  return (
    <div className="space-y-4">
      <ProductToolbar categories={categories} filters={filters} />
      <div aria-busy={filters.sort === "best" && !rankingReady}>
        <ProductList products={visibleProducts} />
      </div>
    </div>
  );
}
