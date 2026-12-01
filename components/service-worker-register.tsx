"use client";

import { useEffect } from "react";

// Asks the browser to install the service worker in /public/sw.js.
export function ServiceWorkerRegister() {
  // The service worker belongs to the browser, not to React, so it is registered
  // once after the first render. There is nothing to clean up: it stays installed.
  useEffect(() => {
    // Only in the built shop. While you edit with `pnpm dev`, saved copies would
    // keep showing your old code and make every change look broken.
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      // The shop works without it, so a failure is reported but never blocks the page.
      console.error("[service-worker] register failed", error);
    });
  }, []);

  return null;
}
