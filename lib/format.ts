// The one place that turns numbers and dates into text for the screen, in the visitor's language.
//
// The time zone is fixed, and the language comes from the page's address. The server and the
// browser must write the same text, and they only do that if neither uses its own settings.

import { DIRECTIONS, INTL_LOCALE, type Locale } from "@/lib/i18n/config";

const TIME_ZONE = "UTC";

// These two characters wrap text in a left-to-right "isolate": inside it the letters and symbols
// keep their own order, and outside it the line keeps its direction.
const LEFT_TO_RIGHT_ISOLATE_START = "\u2066";
const ISOLATE_END = "\u2069";
// Invisible marks that Intl adds to say which way a number runs.
const DIRECTION_MARKS = /[\u200e\u200f]/g;

export function formatPrice(amount: number, locale: Locale) {
  const text = amount.toLocaleString(INTL_LOCALE[locale], {
    style: "currency",
    currency: "USD",
  });
  if (DIRECTIONS[locale] === "ltr") return text;

  // The Arabic text for a dollar price contains English letters ("US$"). In a right-to-left
  // line the rules for mixed text split them from the "$" and the price reads "$US 11.00".
  // Keeping the whole price as one left-to-right piece prevents that. The direction mark at
  // the start of the text is dropped because the isolate makes it unnecessary.
  return `${LEFT_TO_RIGHT_ISOLATE_START}${text.replace(DIRECTION_MARKS, "")}${ISOLATE_END}`;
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
