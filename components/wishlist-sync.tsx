"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { useWishlistStore } from "@/lib/wishlist-store";

// Sends the wishlist changes that were made offline, as soon as the connection returns.
export function WishlistSync() {
  const sendPendingChanges = useWishlistStore(
    (state) => state.sendPendingChanges,
  );

  // The browser's "online" event belongs to the outside world, so it is listened to
  // after the first render and released when this component goes away.
  useEffect(() => {
    async function sync() {
      const accepted = await sendPendingChanges();
      if (accepted > 0) {
        toast.success(
          accepted === 1
            ? "Your wishlist change was saved."
            : `Your ${accepted} wishlist changes were saved.`,
        );
      }
    }

    // Changes left over from an earlier visit are sent as soon as the shop opens.
    void sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [sendPendingChanges]);

  return null;
}
