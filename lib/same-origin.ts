// Browsers write which site sent a POST in the Origin header, and a page cannot change it.
// A request from another site says so. No Origin on a POST is treated as foreign too: real
// browsers always send it. The host is compared, not the whole origin, because behind a proxy
// the scheme can differ.
// One home for this rule: the CSRF check and the monitoring routes both use it.
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    // "null" (a form opened from a file) is not an address.
    return false;
  }
}
