// The one place that turns numbers and dates into text for the screen.
//
// The locale and the time zone are fixed. The server and the browser must write
// the same text, and they only do that if neither uses its own settings.

const LOCALE = "en-US";
const TIME_ZONE = "UTC";

export function formatPrice(amount: number) {
  return amount.toLocaleString(LOCALE, { style: "currency", currency: "USD" });
}

export function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString(LOCALE, {
    dateStyle: "medium",
    timeZone: TIME_ZONE,
  });
}

export function formatTime(isoDate: string) {
  return new Date(isoDate).toLocaleTimeString(LOCALE, {
    timeStyle: "short",
    timeZone: TIME_ZONE,
  });
}
