import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/fake-api";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group block overflow-hidden rounded-xl border bg-card hover:border-foreground/30"
    >
      <img src={product.image} alt="" className="w-full" />
      <div className="space-y-1 p-3">
        <h2 className="font-medium group-hover:underline">{product.name}</h2>
        <p className="flex items-center justify-between gap-2 text-sm">
          <span className="font-semibold">{formatPrice(product.price)}</span>
          {product.stock === 0 && <Badge variant="secondary">Sold out</Badge>}
        </p>
      </div>
    </Link>
  );
}
