import Image from "next/image";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { WishlistButton } from "@/components/wishlist-button";
import type { Product } from "@/lib/fake-api";
import { formatPrice } from "@/lib/format";

// No "use client" here any more: this is drawn on the server and sent as plain HTML.
export function ProductDetails({ product }: { product: Product }) {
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
        <p className="text-xl font-semibold">{formatPrice(product.price)}</p>
        <p>{product.description}</p>
        <p className="text-sm text-muted-foreground">
          {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
        </p>
        <div className="flex flex-wrap gap-2">
          <AddToCartButton product={product} />
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </div>
    </div>
  );
}
