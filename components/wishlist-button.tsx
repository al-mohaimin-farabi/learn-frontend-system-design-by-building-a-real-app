"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/lib/wishlist-store";

// A heart that fills at once. If the save fails, it empties again and says why.
export function WishlistButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const liked = useWishlistStore((state) => state.likedIds.includes(productId));
  const toggle = useWishlistStore((state) => state.toggle);

  async function handleClick() {
    const saved = await toggle(productId);
    if (!saved) {
      toast.error(
        `We couldn't save ${productName} to your wishlist, so the heart was undone.`,
      );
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
      {liked ? "Saved" : "Save for later"}
    </Button>
  );
}
