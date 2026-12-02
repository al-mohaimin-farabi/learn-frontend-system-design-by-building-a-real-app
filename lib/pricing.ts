// The one place that decides what a cart costs. Pure functions with no React and no browser,
// so a test can call them directly (pricing.test.ts) and the cart page, the checkout and any
// future server check all get the same answer.
//
// Money is added up in whole cents. Prices are written in dollars (19.99), and decimals
// like that cannot be stored exactly in a JavaScript number: 0.1 + 0.2 is 0.30000000000000004.
// A total that is off by a fraction of a cent shows up as "$0.30" on screen but fails an
// equality check, and sums of many lines drift further. Whole cents never drift.

export type PricedLine = { price: number; quantity: number };

// A visitor reaches free shipping AT this amount (the delivery note says "over", loosely).
// In dollars, because that is how the shop talks about it.
export const FREE_SHIPPING_FROM = 50;

// The sale codes the shop accepts, and the percent each takes off the whole cart.
// The promo banner (/api/promo) advertises SPRING15.
const PROMO_PERCENT: Record<string, number> = { SPRING15: 15 };

function toCents(dollars: number) {
  return Math.round(dollars * 100);
}

function getSubtotalCents(items: PricedLine[]) {
  // Each line is rounded on its own, so the lines on screen add up to the total on screen.
  return items.reduce(
    (sum, item) => sum + toCents(item.price) * item.quantity,
    0,
  );
}

/** How many percent a code takes off. An unknown or empty code takes off nothing. */
export function getPromoPercent(code: string | undefined) {
  return PROMO_PERCENT[code?.trim().toUpperCase() ?? ""] ?? 0;
}

function getTotalCents(items: PricedLine[], promoCode?: string) {
  const subtotal = getSubtotalCents(items);
  // The discount is rounded to the nearest cent, half up, like a till would.
  const discount = Math.round((subtotal * getPromoPercent(promoCode)) / 100);
  return subtotal - discount;
}

/** What the shopper pays for the goods, in dollars. */
export function getCartTotal(items: PricedLine[], promoCode?: string) {
  return getTotalCents(items, promoCode) / 100;
}

/** Free shipping is judged on what is paid after the discount, not on the full price. */
export function qualifiesForFreeShipping(
  items: PricedLine[],
  promoCode?: string,
) {
  return getTotalCents(items, promoCode) >= toCents(FREE_SHIPPING_FROM);
}
