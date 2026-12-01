// The one place that turns numbers and dates into text for the screen, in the visitor's language.
//
// The time zone is fixed, and the language comes from the page's address. The server and the
// browser must write the same text, and they only do that if neither uses its own settings.

import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";

const TIME_ZONE = "UTC";

export function formatPrice(amount: number, locale: Locale) {
  return amount.toLocaleString(INTL_LOCALE[locale], {
    style: "currency",
    currency: "USD",
  });
}

export function formatDate(isoDate: string, locale: Locale) {
  return new Date(isoDate).toLocaleDateString(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeZone: TIME_ZONE,
  });
}

export function formatTime(isoDate: string, locale: Locale) {
  return new Date(isoDate).toLocaleTimeString(INTL_LOCALE[locale], {
    timeStyle: "short",
    timeZone: TIME_ZONE,
  });
}
