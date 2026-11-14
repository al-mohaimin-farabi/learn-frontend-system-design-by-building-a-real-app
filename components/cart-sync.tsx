"use client";

import { useEffect } from "react";

import { type CartItem, useCartStore } from "@/lib/cart-store";

const CHANNEL_NAME = "cartwheel-cart";

// Keeps the cart the same in every open tab of the shop.
// A BroadcastChannel is a message line between tabs of the same website.
export function CartSync() {
  // The channel is a browser-only outside system, so it is opened after the first
  // render and closed again when this component goes away.
  useEffect(() => {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    // Applying another tab's cart changes the store, which would announce it again.
    // This flag stops two tabs from passing the same change back and forth forever.
    let applyingRemoteCart = false;

    const stopListening = useCartStore.subscribe((state, previous) => {
      if (applyingRemoteCart || state.items === previous.items) return;
      channel.postMessage(state.items);
    });

    channel.onmessage = (event: MessageEvent<CartItem[]>) => {
      applyingRemoteCart = true;
      useCartStore.setState({ items: event.data });
      applyingRemoteCart = false;
    };

    return () => {
      stopListening();
      channel.close();
    };
  }, []);

  return null;
}
