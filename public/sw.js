// A service worker is a script the browser runs in the background, between the page and
// the network. Every request the shop makes passes through it, so it can answer from
// a saved copy when the network is gone.
// It must be a plain file in /public: it has to live at the root of the site to
// control every page, and the browser needs it as its own file to check for updates.

// Change this on every deploy. The browser only looks for a new worker by comparing
// this file byte by byte, so a changed number is what announces the new version, and
// new cache names are what throw the old saved files away. (A real build would write
// the number in for you, for example from the commit hash.)
const VERSION = "v1";
const PAGES_CACHE = `cartwheel-pages-${VERSION}`;
const FILES_CACHE = `cartwheel-files-${VERSION}`;

// Saved while the worker installs, so these pages open offline even if never visited.
const PRECACHED_PAGES = ["/", "/products", "/cart", "/offline"];

self.addEventListener("install", (event) => {
  // The worker is not "installed" until this promise finishes.
  event.waitUntil(precachePages());
});

async function precachePages() {
  const cache = await caches.open(PAGES_CACHE);
  // If one of these fails to download, the whole install fails and the browser
  // tries again later: the shop must never be half-saved.
  await cache.addAll(PRECACHED_PAGES);

  // A product opened with a click inside the shop is not a page request, so the
  // worker would never see it. Saving every product page now is what lets the
  // whole catalog open offline. The catalog is small; a huge one could not be saved
  // like this. A failure here is not fatal: the pages above are enough to start.
  try {
    const response = await fetch("/api/products");
    const products = await response.json();
    await cache.addAll(products.map((product) => `/products/${product.id}`));
  } catch (error) {
    // The next install tries again. It is logged so a broken catalog is not silent.
    console.warn("[service-worker] saving the product pages failed", error);
  }
}

// A new worker waits until every open tab of the old one is closed, so a page is never
// suddenly served by code it was not built for. The page asks it to go ahead only
// after the shopper agrees to reload (see service-worker-register.tsx).
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(deleteOldCaches().then(() => self.clients.claim()));
});

// A new version must not leave the saved files of the old one behind forever.
async function deleteOldCaches() {
  const currentNames = [PAGES_CACHE, FILES_CACHE];
  const names = await caches.keys();
  const oldNames = names.filter((name) => !currentNames.includes(name));
  await Promise.all(oldNames.map((name) => caches.delete(name)));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only saved copies of plain reads from our own site. Posting an order or a
  // wishlist change must always reach the real server, and so must other sites.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Opening a page (typing an address, a link, reload).
  if (request.mode === "navigate") {
    event.respondWith(showPage(request));
    return;
  }

  // The files a page needs. API calls are left alone on purpose: they are data that
  // must be fresh, and the pages already show a friendly message when they fail (4.5).
  if (["image", "script", "style", "font"].includes(request.destination)) {
    event.respondWith(showFile(request));
  }
});

// Network first: a visitor with a connection always sees the newest page.
// The saved copy is only the safety net for when the network fails.
async function showPage(request) {
  const cache = await caches.open(PAGES_CACHE);
  try {
    const response = await fetch(request);
    // A redirected response can't be handed back for a page request, so it is not saved.
    if (response.ok && !response.redirected) {
      await saveCopy(cache, request, response.clone());
    }
    return response;
  } catch {
    const savedPage = await cache.match(request);
    return savedPage ?? cache.match("/offline");
  }
}

// Cache first: these files never change under the same address (Next.js puts a
// hash in the name), or change rarely, so the saved copy is the fast answer.
async function showFile(request) {
  const cache = await caches.open(FILES_CACHE);
  const savedFile = await cache.match(request);
  if (savedFile) return savedFile;

  const response = await fetch(request);
  if (response.ok) {
    await saveCopy(cache, request, response.clone());
  }
  return response;
}

// Keeping a copy is a bonus. When the device is out of space, `put` fails, and that must
// never break a page or file that already arrived. It is logged so it is not silent.
async function saveCopy(cache, request, response) {
  try {
    await cache.put(request, response);
  } catch (error) {
    console.warn("[service-worker] could not save a copy", request.url, error);
  }
}
