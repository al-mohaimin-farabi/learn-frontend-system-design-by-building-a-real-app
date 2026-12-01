import { DEFAULT_LOCALE, type Locale, isLocale } from "@/lib/i18n/config";

// Picks the language for a visitor who did not choose one in the address.
// 1. Their saved choice (the cookie), because it is the clearest signal.
// 2. The languages their browser asks for, in the order they prefer them.
// 3. The default.
// The browser sends something like "es-MX,es;q=0.9,en;q=0.5": a list of languages, each
// with a preference from 0 to 1 (1 when omitted).
export function pickLocale(
  acceptLanguage: string | null,
  savedLocale?: string,
): Locale {
  if (isLocale(savedLocale)) return savedLocale;

  const preferences = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...parameters] = part.trim().split(";");
      const quality = parameters
        .map((parameter) => parameter.trim())
        .find((parameter) => parameter.startsWith("q="));
      return {
        // "es-MX" is Spanish, whatever the region: only the first part matters here.
        language: tag.split("-")[0].toLowerCase(),
        quality: quality ? Number(quality.slice(2)) : 1,
      };
    })
    .filter((preference) => preference.quality > 0)
    .sort((first, second) => second.quality - first.quality);

  for (const { language } of preferences) {
    if (isLocale(language)) return language;
  }
  return DEFAULT_LOCALE;
}
