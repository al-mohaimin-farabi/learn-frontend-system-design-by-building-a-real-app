import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeliveryNote } from "@/components/delivery-note";
import { ProductDetails } from "@/components/product-details";
import { ReviewList } from "@/components/review-list";
import { getProduct, getProducts, getReviews } from "@/lib/fake-api";

// The reviews service is slow: it takes 2 seconds to answer.
const SLOW_REVIEWS = { delayMs: 2000, failPercent: 0 };

// The products we know about get their page built ahead of time.
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ id: product.id }));
}

// Everything the page shows, loaded once and reused for every visitor.
// After 60 seconds the next visit still gets the saved page straight away,
// and the server builds a fresh one in the background for the visit after that.
async function loadProductPage(id: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });

  const [product, reviews] = await Promise.all([
    getProduct(id),
    getReviews(id, SLOW_REVIEWS),
  ]);
  return { product, reviews };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[id]">) {
  const { id } = await params;
  const { product, reviews } = await loadProductPage(id);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <Link href="/products" className="text-sm underline underline-offset-4">
        Back to all products
      </Link>
      <ProductDetails product={product} />
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Reviews</h2>
        <ReviewList reviews={reviews} />
      </section>
      <DeliveryNote />
    </div>
  );
}
