import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { fetchJson } from "@/lib/fetch-json";

type WishlistState = {
  likedIds: string[];
  // Resolves to true when the server agreed, and false when the change was undone.
  toggle: (productId: string) => Promise<boolean>;
};

// The newest click for each product. An older answer must never undo a newer click.
const latestRequest = new Map<string, number>();
let requestCounter = 0;

// What the server last agreed to, per product. The heart on screen can be ahead of
// it (optimistic), and this is where an undo goes back to.
const confirmed = new Map<string, boolean>();

function withLike(likedIds: string[], productId: string, liked: boolean) {
  const others = likedIds.filter((id) => id !== productId);
  return liked ? [...others, productId] : others;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      likedIds: [],

      toggle: async (productId) => {
        const wasLiked = get().likedIds.includes(productId);
        const nowLiked = !wasLiked;
        const requestId = ++requestCounter;
        latestRequest.set(productId, requestId);
        // Before the first click, the heart on screen is what the server has.
        if (!confirmed.has(productId)) confirmed.set(productId, wasLiked);

        // Optimistic update: the heart changes now, before the server has answered,
        // because most saves succeed and waiting would make every click feel slow.
        set((state) => ({
          likedIds: withLike(state.likedIds, productId, nowLiked),
        }));

        try {
          // No retries: the heart is already changed, so a fast answer matters more
          // than trying again. A failure rolls it back.
          await fetchJson(`/api/wishlist/${productId}`, {
            method: "PUT",
            json: { liked: nowLiked },
          });
          confirmed.set(productId, nowLiked);
          return true;
        } catch {
          // Go back to what the server last agreed to, unless the heart was clicked
          // again since: that newer click owns the heart now.
          if (latestRequest.get(productId) === requestId) {
            set((state) => ({
              likedIds: withLike(
                state.likedIds,
                productId,
                confirmed.get(productId) ?? wasLiked,
              ),
            }));
          }
          return false;
        }
      },
    }),
    {
      name: "cartwheel-wishlist",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ likedIds: state.likedIds }),
    },
  ),
);
