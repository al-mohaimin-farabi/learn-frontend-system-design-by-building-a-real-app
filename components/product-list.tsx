import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/fake-api";

// Only draws the cards. It has no state, so the server can render it too.
export function ProductList({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
