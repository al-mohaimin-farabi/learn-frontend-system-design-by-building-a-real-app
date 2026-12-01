"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { useDictionary, useLocale } from "@/components/i18n-provider";

const UPDATE_TOAST_ID = "new-version";

// Installs the service worker in /public/sw.js, and tells the shopper when a newer
// version of the shop is ready.
export function ServiceWorkerRegister() {
  const locale = useLocale();
  const update = useDictionary().common.update;

  // The service worker belongs to the browser, not to React, so it is set up once
  // after the first render, and every listener is released when this goes away.
  useEffect(() => {
    // Only in the built shop. While you edit with `pnpm dev`, saved copies would
    // keep showing your old code and make every change look broken.
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    // The new worker takes over the moment the shopper says yes. The first install
    // also takes over (clients.claim), and that must not reload the page by surprise.
    let shopperAcceptedUpdate = false;

    function reloadWhenUpdated() {
      if (shopperAcceptedUpdate) window.location.reload();
    }

    function offerUpdate(waitingWorker: ServiceWorker) {
      toast(update.message, {
        id: UPDATE_TOAST_ID,
        // Stays until the shopper chooses: a disappearing prompt would be missed.
        duration: Infinity,
        action: {
          label: update.reload,
          onClick: () => {
            shopperAcceptedUpdate = true;
            waitingWorker.postMessage({ type: "SKIP_WAITING" });
          },
        },
      });
    }

    // A worker that finished installing while an older one still runs is an update.
    // With no older one, it is just the first install, and there is nothing to offer.
    function watchForUpdate(registration: ServiceWorkerRegistration) {
      if (registration.waiting && navigator.serviceWorker.controller) {
        offerUpdate(registration.waiting);
      }

      registration.addEventListener("updatefound", () => {
        const installing = registration.installing;
        installing?.addEventListener("statechange", () => {
          if (
            installing.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            offerUpdate(installing);
          }
        });
      });
    }

    let registration: ServiceWorkerRegistration | undefined;

    // Browsers look for a new worker when a page opens. A tab that stays open for days
    // would never look, so it also looks whenever the shopper comes back to the tab.
    function checkForUpdate() {
      if (document.visibilityState === "visible") {
        registration?.update().catch(() => {
          // Offline: the next visit checks again.
        });
      }
    }

    navigator.serviceWorker
      .register("/sw.js")
      .then((created) => {
        registration = created;
        watchForUpdate(created);
      })
      .catch((error: unknown) => {
        // The shop works without it, so a failure is reported but never blocks the page.
        console.error("[service-worker] register failed", error);
      });

    // Tells the worker which language this visitor reads, so it saves the pages of that
    // language for offline use (see precachePages in sw.js).
    navigator.serviceWorker.ready.then((ready) => {
      ready.active?.postMessage({ type: "PRECACHE_LOCALE", locale });
    });

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      reloadWhenUpdated,
    );
    document.addEventListener("visibilitychange", checkForUpdate);

    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        reloadWhenUpdated,
      );
      document.removeEventListener("visibilitychange", checkForUpdate);
    };
  }, [locale, update]);

  return null;
}
