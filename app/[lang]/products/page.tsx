import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Suspense } from "react";

import { ProductGrid } from "@/components/product-grid";
import { ProductList } from "@/components/product-list";
import { ProductToolbar } from "@/components/product-toolbar";
import { getProducts } from "@/lib/fake-api";
import { getDictionary } from "@/lib/i18n/dictionary";
import {
  ALL_CATEGORIES,
  DEFAULT_SORT,
  getCategories,
} from "@/lib/product-filters";

export async function generateMetadata(): Promise<Metadata> {
  const { products } = await getDictionary();
  return { title: products.titles.all };
}

// A Server Component: it runs on the server, so the products are already in the HTML
// when it reaches the browser. No loading skeleton, and search engines can read it.
export default async function ProductsPage() {
  // Build this page once and reuse the result for every visitor,
  // instead of loading the products again on each request.
  "use cache";
  cacheLife("hours");

  const products = await getProducts();
  // Read inside the cached page on purpose: Next.js sees that it depends on the language and
  // keeps one saved copy for each language, instead of showing one language to everybody.
  const { products: messages } = await getDictionary();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">
        {messages.titles.all}
      </h1>
      {/* The grid reads the filters from the address, which the server can't know
          while building. Until the browser takes over, this saved copy of the
          unfiltered list is what is sent: same buttons, same cards, nothing jumps. */}
      <Suspense
        fallback={
          <div className="space-y-4">
            <ProductToolbar
              categories={getCategories(products)}
              filters={{ category: ALL_CATEGORIES, sort: DEFAULT_SORT }}
            />
            <ProductList products={products} />
          </div>
        }
      >
        <ProductGrid products={products} />
      </Suspense>
    </div>
  );
}
