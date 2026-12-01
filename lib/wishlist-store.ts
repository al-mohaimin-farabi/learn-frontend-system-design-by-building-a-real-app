import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { HttpError, NetworkError, fetchJson } from "@/lib/fetch-json";

// "saved": the server agreed. "queued": no connection, so the change waits and is sent
// later. "undone": the server refused, so the heart went back.
export type ToggleResult = "saved" | "queued" | "undone";

type WishlistState = {
  likedIds: string[];
  // Changes made without a connection, waiting to be sent: product id -> the heart the
  // shopper wants. One entry per product, so tapping a heart five times offline sends
  // one request with the last answer, not five.
  pendingChanges: Record<string, boolean>;
  toggle: (productId: string) => Promise<ToggleResult>;
  // Sends the waiting changes. Resolves to how many the server accepted.
  sendPendingChanges: () => Promise<number>;
};

// The newest click for each product. An older answer must never undo a newer click.
const latestRequest = new Map<string, number>();
let requestCounter = 0;

// What the server last agreed to, per product. The heart on screen can be ahead of
// it (optimistic), and this is where an undo goes back to.
const confirmed = new Map<string, boolean>();

// True while the waiting changes are being sent, so two runs never send them twice.
let isSendingPending = false;

function withLike(likedIds: string[], productId: string, liked: boolean) {
  const others = likedIds.filter((id) => id !== productId);
  return liked ? [...others, productId] : others;
}

function withoutPending(
  pendingChanges: Record<string, boolean>,
  productId: string,
) {
  const rest = { ...pendingChanges };
  delete rest[productId];
  return rest;
}

function sendChoice(productId: string, liked: boolean) {
  // No retries: the heart is already changed, so a fast answer matters more
  // than trying again. A failure is queued or rolled back.
  return fetchJson(`/api/wishlist/${productId}`, {
    method: "PUT",
    json: { liked },
  });
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      likedIds: [],
      pendingChanges: {},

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

        // A newer click owns the heart and the waiting change from here on.
        const isNewest = () => latestRequest.get(productId) === requestId;

        try {
          await sendChoice(productId, nowLiked);
          confirmed.set(productId, nowLiked);
          if (isNewest()) {
            set((state) => ({
              pendingChanges: withoutPending(state.pendingChanges, productId),
            }));
          }
          return "saved";
        } catch (error) {
          // The request never reached the server (offline). That is not a refusal, so
          // the heart stays, and the change waits for the connection to come back.
          if (error instanceof NetworkError) {
            if (isNewest()) {
              set((state) => ({
                pendingChanges: {
                  ...state.pendingChanges,
                  [productId]: nowLiked,
                },
              }));
            }
            return "queued";
          }
          // Go back to what the server last agreed to, unless the heart was clicked
          // again since.
          if (isNewest()) {
            set((state) => ({
              likedIds: withLike(
                state.likedIds,
                productId,
                confirmed.get(productId) ?? wasLiked,
              ),
            }));
          }
          return "undone";
        }
      },

      sendPendingChanges: async () => {
        // The shop opening and the "online" event can fire together. One run at a time.
        if (isSendingPending) return 0;
        isSendingPending = true;
        let accepted = 0;

        try {
          for (const [productId, liked] of Object.entries(
            get().pendingChanges,
          )) {
            try {
              await sendChoice(productId, liked);
            } catch (error) {
              // Still no connection, or the server is struggling: keep everything and
              // try again the next time the browser says it is online.
              const refusedForGood =
                error instanceof HttpError &&
                error.status < 500 &&
                error.status !== 429;
              if (!refusedForGood) return accepted;

              // The server will never accept this one (for example the product is gone).
              // Keeping it would block the line forever, so drop it and undo the heart.
              set((state) => ({
                likedIds: withLike(
                  state.likedIds,
                  productId,
                  confirmed.get(productId) ?? !liked,
                ),
                pendingChanges: withoutPending(state.pendingChanges, productId),
              }));
              continue;
            }

            confirmed.set(productId, liked);
            accepted += 1;
            // The shopper may have tapped the heart again while this was sending. Only
            // clear the entry if it still says what we just sent.
            set((state) =>
              state.pendingChanges[productId] === liked
                ? {
                    pendingChanges: withoutPending(
                      state.pendingChanges,
                      productId,
                    ),
                  }
                : state,
            );
          }
        } finally {
          isSendingPending = false;
        }

        return accepted;
      },
    }),
    {
      name: "cartwheel-wishlist",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // The waiting changes are saved too, so closing the tab offline loses nothing.
      partialize: (state) => ({
        likedIds: state.likedIds,
        pendingChanges: state.pendingChanges,
      }),
    },
  ),
);
