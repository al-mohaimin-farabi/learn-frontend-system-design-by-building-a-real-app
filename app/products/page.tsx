import { cacheLife } from "next/cache";

import { ProductGrid } from "@/components/product-grid";
import { getProducts } from "@/lib/fake-api";

// A Server Component: it runs on the server, so the products are already in the HTML
// when it reaches the browser. No loading skeleton, and search engines can read it.
export default async function ProductsPage() {
  // Build this page once and reuse the result for every visitor,
  // instead of loading the products again on each request.
  "use cache";
  cacheLife("hours");

  const products = await getProducts();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">All products</h1>
      <ProductGrid products={products} />
    </div>
  );
}
