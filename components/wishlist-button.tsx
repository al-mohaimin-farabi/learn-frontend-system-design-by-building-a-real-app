"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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

  async function handleClick() {
    const result = await toggle(productId);
    if (result === "queued") {
      toast.info(
        `You are offline. ${productName} will be saved when you are back online.`,
      );
    } else if (result === "undone") {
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
