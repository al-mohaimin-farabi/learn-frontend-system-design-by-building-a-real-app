import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DeliveryNote } from "@/components/delivery-note";
import { LocalizedLink } from "@/components/localized-link";
import { ProductDetails } from "@/components/product-details";
import { ReviewsSection } from "@/components/reviews-section";
import { Skeleton } from "@/components/ui/skeleton";
import { getProduct, getProducts, getReviewsPage } from "@/lib/fake-api";
import { getDictionary } from "@/lib/i18n/dictionary";

// The reviews service is slow: it takes 2 seconds to answer.
const SLOW_REVIEWS = { delayMs: 2000, failPercent: 0 };

// The products we know about get their page built ahead of time. Each language's pages are
// built too: the language comes from the layout above, and only the product id is listed here.
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ id: product.id }));
}

// The product, loaded once and reused for every visitor.
// After 60 seconds the next visit still gets the saved page straight away,
// and the server builds a fresh one in the background for the visit after that.
async function loadProduct(id: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });

  return getProduct(id);
}

// Reviews must be fresh: a review someone just wrote should show up at once.
// So they are loaded on every visit, not saved with the page.
async function Reviews({ id }: { id: string }) {
  // Wait for a real visitor before loading, instead of loading at build time.
  await connection();
  // Only the newest few. The rest load when the visitor asks for them.
  const firstPage = await getReviewsPage(id, {}, SLOW_REVIEWS);
  return (
    <ReviewsSection
      productId={id}
      initialReviews={firstPage.reviews}
      initialCursor={firstPage.nextCursor}
    />
  );
}

// The tab, the history and a screen reader name the page after the product.
export async function generateMetadata({
  params,
}: PageProps<"/[lang]/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);
  const { products } = await getDictionary();
  return { title: product?.name ?? products.titles.notFound };
}

export default async function ProductPage({
  params,
}: PageProps<"/[lang]/products/[id]">) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) notFound();
  const { products } = await getDictionary();

  return (
    <div className="space-y-6">
      <LocalizedLink
        href="/products"
        className="text-sm underline underline-offset-4"
      >
        {products.details.back}
      </LocalizedLink>
      <ProductDetails product={product} />
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          {products.details.reviewsHeading}
        </h2>
        {/* The rest of the page is sent first. The reviews follow when they are ready. */}
        <Suspense fallback={<Skeleton className="h-40 w-full" />}>
          <Reviews id={id} />
        </Suspense>
      </section>
      <DeliveryNote />
    </div>
  );
}
