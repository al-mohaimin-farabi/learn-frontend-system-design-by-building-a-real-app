import Image from "next/image";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { LiveStock } from "@/components/live-stock";
import { WishlistButton } from "@/components/wishlist-button";
import type { Product } from "@/lib/fake-api";
import { formatPrice } from "@/lib/format";
import { getLocale } from "@/lib/i18n/dictionary";

// No "use client" here any more: this is drawn on the server and sent as plain HTML.
// The name, category and description come from the product data and are not translated here:
// translating a catalogue is a content job, not a job for interface strings.
export async function ProductDetails({ product }: { product: Product }) {
  const locale = await getLocale();

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {/* The product photo is the main thing on this page, so it loads first. */}
      <Image
        src={product.image}
        alt={product.name}
        width={1200}
        height={1200}
        sizes="(min-width: 640px) 50vw, 100vw"
        loading="eager"
        fetchPriority="high"
        className="w-full rounded-xl border"
      />
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">{product.category}</p>
        <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
        <p className="text-xl font-semibold">
          {formatPrice(product.price, locale)}
        </p>
        <p dir="auto">{product.description}</p>
        <LiveStock productId={product.id} initialStock={product.stock} />
        <div className="flex flex-wrap gap-2">
          <AddToCartButton product={product} />
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </div>
    </div>
  );
}
