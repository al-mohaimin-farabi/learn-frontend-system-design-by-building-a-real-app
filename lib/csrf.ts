import "server-only";

import { timingSafeEqual } from "node:crypto";

import { getSession } from "@/lib/auth";

// Cross-site request forgery (CSRF): another website makes your browser send a request
// to ours, and the browser adds your cookies by itself. Our server can't tell it from
// a real click. Two checks stop it, and a change must pass both.
// 1. Origin: browsers write which site sent a POST. A request from another site says so.
// 2. Token: a secret that only pages of our own site can read (cross-site pages are not
//    allowed to read our answers), so a forged request cannot include it.
// The cookie's SameSite=Lax setting already blocks most forged requests. These checks
// are the second wall, for browsers and mistakes that let one through.

export const CSRF_HEADER = "x-csrf-token";

function sameSecret(first: string, second: string) {
  const firstBytes = Buffer.from(first);
  const secondBytes = Buffer.from(second);
  // timingSafeEqual needs equal lengths, and a wrong length is already a "no".
  return (
    firstBytes.length === secondBytes.length &&
    timingSafeEqual(firstBytes, secondBytes)
  );
}

/**
 * Call this first in every route that changes something for a logged-in person.
 * It answers a ready-made error response, or undefined when the request is fine.
 */
export async function rejectForgedRequest(request: Request) {
  // 1. Which site sent this? "Origin" is set by the browser, and a page cannot change it.
  // No Origin on a change is rejected too: real browsers always send it on a POST.
  // The host is compared, not the whole origin, because behind a proxy the scheme can differ.
  const origin = request.headers.get("origin");
  let originHost: string | undefined;
  try {
    originHost = origin ? new URL(origin).host : undefined;
  } catch {
    // "null" (a form opened from a file) is not an address.
  }
  if (!originHost || originHost !== request.headers.get("host")) {
    return Response.json(
      { error: "This request came from another site, so it was blocked." },
      { status: 403 },
    );
  }

  // 2. Does it carry the secret that only our own pages know?
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }
  const sentToken = request.headers.get(CSRF_HEADER) ?? "";
  if (!sameSecret(sentToken, session.csrfToken)) {
    return Response.json(
      { error: "The security token is missing or wrong. Reload the page." },
      { status: 403 },
    );
  }

  return undefined;
}
