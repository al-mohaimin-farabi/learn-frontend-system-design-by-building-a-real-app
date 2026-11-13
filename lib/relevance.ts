import type { Product } from "@/lib/fake-api";

const WORK_PER_PRODUCT_MS = 30;

// Gives a product a "best match" score. A real shop would weigh sales, ratings and
// your history, which takes time on a big catalogue. This stand-in keeps the processor
// busy for 30 ms per product on purpose, so the cost is easy to see in DevTools.
export function scoreProduct(product: Product) {
  const end = performance.now() + WORK_PER_PRODUCT_MS;
  while (performance.now() < end) {
    // Busy on purpose.
  }
  // In stock first, then the cheaper product.
  return (product.stock > 0 ? 1000 : 0) - product.price;
}
