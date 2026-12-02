// Sends data to our own server in a way that survives the visitor leaving the page.
// An ordinary fetch is cancelled when the tab closes, and an error or a slow metric is often
// the last thing a page does. sendBeacon hands the request to the browser, which finishes it
// after the page is gone. It cannot add headers, which is why the routes check the Origin
// header (set by the browser) instead of a token.
export function sendJson(url: string, body: unknown) {
  const text = JSON.stringify(body);

  if (
    navigator.sendBeacon?.(url, new Blob([text], { type: "application/json" }))
  ) {
    return;
  }
  // No sendBeacon, or its queue is full. keepalive gives fetch the same "finish after leaving" promise.
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: text,
    keepalive: true,
  }).catch(() => {
    // Reporting must never fail loudly: an error inside the reporter would be reported,
    // and so on forever. A lost report is the price.
  });
}
