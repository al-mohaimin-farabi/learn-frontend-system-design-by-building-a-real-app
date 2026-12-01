"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";

import { useDictionary } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/i18n/message";
import { useWishlistStore } from "@/lib/wishlist-store";

// A heart that fills at once. If the server refuses, it empties again and says why.
// If there is no connection, it stays filled and the change is sent later.
export function WishlistButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const liked = useWishlistStore((state) => state.likedIds.includes(productId));
  const toggle = useWishlistStore((state) => state.toggle);
  const { wishlist } = useDictionary().products;

  async function handleClick() {
    const result = await toggle(productId);
    if (result === "queued") {
      toast.info(fill(wishlist.queued, { name: productName }));
    } else if (result === "undone") {
      toast.error(fill(wishlist.undone, { name: productName }));
    }
  }

  return (
    <Button
      variant="outline"
      className="h-11 gap-2 px-4"
      aria-pressed={liked}
      onClick={handleClick}
    >
      <Heart
        aria-hidden
        className={liked ? "fill-destructive text-destructive" : undefined}
      />
      {liked ? wishlist.saved : wishlist.save}
    </Button>
  );
}
