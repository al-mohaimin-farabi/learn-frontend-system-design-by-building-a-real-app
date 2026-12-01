"use client";

import Image from "next/image";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Product } from "@/lib/fake-api";
import { formatPrice } from "@/lib/format";

// A look at a product without leaving the list. The dialog from shadcn/ui is built on Radix,
// which does the hard parts of an accessible modal for us: focus moves inside when it opens,
// Tab cannot leave it, Escape closes it, focus goes back to the button that opened it, and a
// screen reader hears it named after its title.
export function QuickView({ product }: { product: Product }) {
  const locale = useLocale();
  const { quickView } = useDictionary().products;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 w-full">
          {quickView.open}
          {/* Every card says the same words, so the product name tells screen readers which. */}
          <span className="sr-only">
            : <bdi>{product.name}</bdi>
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>
            {product.category} · {formatPrice(product.price, locale)}
          </DialogDescription>
        </DialogHeader>
        <Image
          src={product.image}
          alt={product.name}
          width={1200}
          height={1200}
          sizes="(min-width: 640px) 400px, 90vw"
          className="mx-auto max-h-64 w-auto rounded-lg border"
        />
        {/* The description is catalogue data, still in English on an Arabic page: dir="auto" lets
            it read in its own direction. */}
        <p dir="auto" className="text-sm">
          {product.description}
        </p>
        <DialogFooter className="gap-2 sm:items-center">
          {/* The "added to your cart" toast still works here: Radix hides the page behind
              a modal from screen readers, but it leaves live regions alone, and the toast
              area is one (checked in the browser: aria-live is polite, not hidden). */}
          <AddToCartButton product={product} />
          <Button asChild variant="outline" className="h-11 px-6">
            <LocalizedLink href={`/products/${product.id}`}>
              {quickView.seeDetails}
            </LocalizedLink>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
