"use client";

import { useSyncExternalStore } from "react";

import { useDictionary } from "@/components/i18n-provider";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

// The server can't know, so it assumes you are online. After the page loads,
// the browser's own answer takes over.
function useIsOnline() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}

// A hint, never a lock. The browser can be wrong about being online (a Wi-Fi network
// with no internet still counts), so nothing is switched off because of this.
// It sits at the bottom of the screen, so showing it moves nothing.
export function OfflineBanner() {
  const online = useIsOnline();
  const { common } = useDictionary();
  if (online) return null;

  return (
    <p
      role="status"
      className="fixed inset-x-0 bottom-0 z-50 bg-foreground p-3 text-center text-sm text-background"
    >
      {common.offline.banner}
    </p>
  );
}
