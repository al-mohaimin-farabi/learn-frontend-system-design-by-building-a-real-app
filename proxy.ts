import { type NextRequest, NextResponse } from "next/server";

import { LOCALES, LOCALE_COOKIE } from "@/lib/i18n/config";
import { pickLocale } from "@/lib/i18n/negotiate";
import {
  VISITOR_COOKIE,
  VISITOR_COOKIE_OPTIONS,
  newVisitorId,
} from "@/lib/visitor-id";

// Runs before a page is chosen. An address without a language (/products) is sent to the
// right one (/es/products), picked from the visitor's saved choice or their browser's languages.
// Addresses that already have a language pass through untouched.
// Every first-time visitor also gets a visitor id cookie, which the feature flags use.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isNewVisitor = !request.cookies.has(VISITOR_COOKIE);
  const visitorId = isNewVisitor ? newVisitorId() : undefined;

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  let response: NextResponse;
  if (hasLocale) {
    // The cookie below only reaches the browser after this response, so the page that is
    // about to be drawn would not see it on a first visit. Adding it to the request too means
    // the page and the browser agree from the very first request.
    if (visitorId) request.cookies.set(VISITOR_COOKIE, visitorId);
    response = NextResponse.next({ request: { headers: request.headers } });
  } else {
    const locale = pickLocale(
      request.headers.get("accept-language"),
      request.cookies.get(LOCALE_COOKIE)?.value,
    );
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;

    // Temporary (307), not permanent: the answer depends on who is asking.
    response = NextResponse.redirect(url);
    response.headers.set("Vary", "Accept-Language, Cookie");
  }

  if (visitorId) {
    response.cookies.set(VISITOR_COOKIE, visitorId, VISITOR_COOKIE_OPTIONS);
    // A shared cache (a CDN) must not keep this response, or it would hand the same visitor
    // id to everyone who asks next.
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

export const config = {
  // Not the API, not Next.js's own files, and nothing with a dot in its name: the service
  // worker, the manifest, images and icons are files, and have no language.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
