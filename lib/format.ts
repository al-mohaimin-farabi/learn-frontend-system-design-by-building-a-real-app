// The one place that turns numbers and dates into text for the screen.

export function formatPrice(amount: number) {
  return amount.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
}

export function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString();
}

export function formatTime(isoDate: string) {
  return new Date(isoDate).toLocaleTimeString();
}
