import "server-only";

import { isSameOrigin } from "@/lib/same-origin";

import { allowRequest } from "./rate-limit";

// The checks every beacon route runs before it looks at the data. A beacon cannot carry a
// CSRF token (sendBeacon sets no headers), and nobody is logged in, so the protection is:
// the browser's own Origin header must be our site, the route has a budget per minute, and
// the body has a size limit. None of these can be bypassed by another website's page.
// (curl can still send anything, which is why the data is validated and stored in a small,
// bounded list too.)
const RULES = {
  errors: { maxBytes: 16_000, perMinute: 30 },
  vitals: { maxBytes: 2_000, perMinute: 300 },
};

export type BeaconRoute = keyof typeof RULES;

type BeaconRead = { body: unknown } | { response: Response };

/** The parsed JSON body, or the error response to send back. */
export async function readBeaconBody(
  request: Request,
  route: BeaconRoute,
): Promise<BeaconRead> {
  const rule = RULES[route];

  if (!isSameOrigin(request)) {
    return failure("This request came from another site.", 403);
  }
  if (!allowRequest(route, rule.perMinute)) {
    return failure("Too many reports. Try again in a minute.", 429);
  }

  // The Content-Length header can lie, so the real text is measured as well.
  const declaredBytes = Number(request.headers.get("content-length") ?? 0);
  const text = await request.text();
  if (declaredBytes > rule.maxBytes || text.length > rule.maxBytes) {
    return failure("The report is too large.", 413);
  }

  try {
    return { body: JSON.parse(text) };
  } catch {
    return failure("The report is not valid JSON.", 400);
  }
}

function failure(message: string, status: number): BeaconRead {
  return { response: Response.json({ error: message }, { status }) };
}
