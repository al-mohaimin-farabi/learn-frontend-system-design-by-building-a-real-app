import { type Locale, LOCALES } from "@/lib/i18n/config";

// Every page of the shop lives under its language: /en/products, /es/products.
// This turns a path inside the shop ("/products?sort=price") into the address for a language.
export function localizeHref(locale: Locale, href: string) {
  if (href === "/") return `/${locale}`;
  return `/${locale}${href}`;
}

/** The same page in another language: /en/products/tote-bag -> /es/products/tote-bag. */
export function switchLocaleInPath(pathname: string, locale: Locale) {
  const [, first, ...rest] = pathname.split("/");
  const hasLocale = LOCALES.some((candidate) => candidate === first);
  const pathWithoutLocale = hasLocale ? rest : [first, ...rest];
  const tail = pathWithoutLocale.filter(Boolean).join("/");
  return tail ? `/${locale}/${tail}` : `/${locale}`;
}
