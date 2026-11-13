"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { DeliveryNote } from "@/components/delivery-note";
import { ProductDetails } from "@/components/product-details";
import { ReviewList } from "@/components/review-list";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product, Review } from "@/lib/fake-api";

type PageData = { product?: Product; reviews: Review[] };

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<PageData>();

  // The browser loads the product and its reviews, and shows nothing until both arrive.
  // The reviews service is slow (2 seconds), so the whole page waits for it.
  useEffect(() => {
    async function loadPage() {
      const [productResponse, reviewsResponse] = await Promise.all([
        fetch(`/api/products/${id}`),
        fetch(`/api/products/${id}/reviews?delay=2000`),
      ]);
      setData({
        product: productResponse.ok ? await productResponse.json() : undefined,
        reviews: reviewsResponse.ok ? await reviewsResponse.json() : [],
      });
    }
    loadPage();
  }, [id]);

  return (
    <div className="space-y-6">
      <Link href="/products" className="text-sm underline underline-offset-4">
        Back to all products
      </Link>
      {!data && <Skeleton className="h-96 w-full" />}
      {data && !data.product && <p>We could not find that product.</p>}
      {data?.product && (
        <>
          <ProductDetails product={data.product} />
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Reviews</h2>
            <ReviewList reviews={data.reviews} />
          </section>
        </>
      )}
      <DeliveryNote />
    </div>
  );
}
