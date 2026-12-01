import Image from "next/image";
import Link from "next/link";

import { QuickView } from "@/components/quick-view";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/fake-api";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  return (
    // The quick-view button sits next to the link, never inside it: a button inside a
    // link is two controls in one, and keyboards and screen readers get it wrong.
    <div className="group overflow-hidden rounded-xl border bg-card hover:border-foreground/30">
      <Link href={`/products/${product.id}`} className="block">
        {/* sizes: the card is about half the screen on a phone, a quarter on a desktop. */}
        <Image
          src={product.image}
          alt=""
          width={1200}
          height={1200}
          sizes="(min-width: 1024px) 256px, (min-width: 640px) 33vw, 50vw"
          className="w-full"
        />
        <div className="space-y-1 p-3 pb-2">
          <h2 className="font-medium group-hover:underline">{product.name}</h2>
          <p className="flex items-center justify-between gap-2 text-sm">
            <span className="font-semibold">{formatPrice(product.price)}</span>
            {product.stock === 0 && <Badge variant="secondary">Sold out</Badge>}
          </p>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <QuickView product={product} />
      </div>
    </div>
  );
}
