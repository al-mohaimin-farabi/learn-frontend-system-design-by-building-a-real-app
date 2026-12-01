"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { plural } from "@/lib/i18n/message";
import { useWishlistStore } from "@/lib/wishlist-store";

// Sends the wishlist changes that were made offline, as soon as the connection returns.
export function WishlistSync() {
  const locale = useLocale();
  const syncedMessage = useDictionary().common.wishlist.synced;
  const sendPendingChanges = useWishlistStore(
    (state) => state.sendPendingChanges,
  );

  // The browser's "online" event belongs to the outside world, so it is listened to
  // after the first render and released when this component goes away.
  useEffect(() => {
    async function sync() {
      const accepted = await sendPendingChanges();
      if (accepted > 0) {
        // The language decides the wording for one, two, a few or many changes.
        toast.success(plural(locale, syncedMessage, accepted));
      }
    }

    // Changes left over from an earlier visit are sent as soon as the shop opens.
    void sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [sendPendingChanges, locale, syncedMessage]);

  return null;
}
