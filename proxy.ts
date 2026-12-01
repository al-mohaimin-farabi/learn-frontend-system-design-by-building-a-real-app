import { type NextRequest, NextResponse } from "next/server";

import { LOCALES, LOCALE_COOKIE } from "@/lib/i18n/config";
import { pickLocale } from "@/lib/i18n/negotiate";

// Runs before a page is chosen. An address without a language (/products) is sent to the
// right one (/es/products), picked from the visitor's saved choice or their browser's languages.
// Addresses that already have a language pass through untouched.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const locale = pickLocale(
    request.headers.get("accept-language"),
    request.cookies.get(LOCALE_COOKIE)?.value,
  );
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;

  // Temporary (307), not permanent: the answer depends on who is asking.
  const response = NextResponse.redirect(url);
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = {
  // Not the API, not Next.js's own files, and nothing with a dot in its name: the service
  // worker, the manifest, images and icons are files, and have no language.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
