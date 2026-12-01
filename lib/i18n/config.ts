// The languages the shop speaks, and the facts about each one. One home for them, so adding
// a language means adding it here, writing its message files, and nothing else.

export const LOCALES = ["en", "es", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

// Remembers the visitor's choice, so a bare address such as /products opens in their language.
export const LOCALE_COOKIE = "NEXT_LOCALE";

// Each language is written in its own letters, so people can find theirs without
// reading the current one.
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  es: "Español",
  ar: "العربية",
};

// The tag Intl uses to format numbers and dates. It is more specific than the language:
// Spanish as written in Spain, Arabic as written in Egypt (which uses Arabic-Indic digits
// and the Gregorian calendar; the plain "ar" and some other regions differ).
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-US",
  es: "es-ES",
  ar: "ar-EG",
};

// Arabic is written from right to left. The page, its layout and its text all follow this.
export const DIRECTIONS: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr",
  es: "ltr",
  ar: "rtl",
};

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.some((locale) => locale === value);
}
