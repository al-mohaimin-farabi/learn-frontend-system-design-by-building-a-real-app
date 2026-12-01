import { notFound } from "next/navigation";
import { lang } from "next/root-params";

import { type Locale, isLocale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/messages/en";

// Only the language being shown is loaded, and only on the server, so the other languages
// never reach the browser.
const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("@/lib/i18n/messages/en").then((module) => module.default),
  es: () => import("@/lib/i18n/messages/es").then((module) => module.default),
  ar: () => import("@/lib/i18n/messages/ar").then((module) => module.default),
};

/** The language in the address (/es/products is "es"), readable by any Server Component. */
export async function getLocale(): Promise<Locale> {
  const locale = await lang();
  // An address like /xx/products has no language behind it.
  if (!isLocale(locale)) notFound();
  return locale;
}

export async function getDictionary() {
  return loaders[await getLocale()]();
}
