import { cacheLife } from "next/cache";
import { Suspense } from "react";

import { ProductGrid } from "@/components/product-grid";
import { ProductList } from "@/components/product-list";
import { ProductToolbar } from "@/components/product-toolbar";
import { getProducts } from "@/lib/fake-api";
import {
  ALL_CATEGORIES,
  DEFAULT_SORT,
  getCategories,
} from "@/lib/product-filters";

// A Server Component: it runs on the server, so the products are already in the HTML
// when it reaches the browser. No loading skeleton, and search engines can read it.
export const metadata = { title: "All products" };

export default async function ProductsPage() {
  // Build this page once and reuse the result for every visitor,
  // instead of loading the products again on each request.
  "use cache";
  cacheLife("hours");

  const products = await getProducts();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">All products</h1>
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
