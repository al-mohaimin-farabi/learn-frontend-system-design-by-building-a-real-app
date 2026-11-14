import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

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

// Lets you add ?fail=100 or ?delay=3000 to the page address to practise a bad network.
function practiceQuery() {
  const page = new URLSearchParams(window.location.search);
  const forwarded = new URLSearchParams();
  for (const name of ["delay", "fail"]) {
    const value = page.get(name);
    if (value) forwarded.set(name, value);
  }
  const query = forwarded.toString();
  return query ? `?${query}` : "";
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
          const response = await fetch(
            `/api/wishlist/${productId}${practiceQuery()}`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ liked: nowLiked }),
            },
          );
          if (!response.ok) throw new Error(`Save failed (${response.status})`);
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
