import { describe, expect, it } from "vitest";

import {
  FREE_SHIPPING_FROM,
  getCartTotal,
  getPromoPercent,
  qualifiesForFreeShipping,
} from "./pricing";

const tote = { price: 24, quantity: 1 };

describe("getCartTotal", () => {
  it("is 0 for an empty cart", () => {
    expect(getCartTotal([])).toBe(0);
  });

  it("multiplies the price by the quantity", () => {
    expect(getCartTotal([{ price: 14, quantity: 3 }])).toBe(42);
  });

  it("adds up several lines", () => {
    expect(getCartTotal([tote, { price: 14, quantity: 2 }])).toBe(52);
  });

  it("does not drift on decimals: 0.1 + 0.2 is 0.3, not 0.30000000000000004", () => {
    const total = getCartTotal([
      { price: 0.1, quantity: 1 },
      { price: 0.2, quantity: 1 },
    ]);
    expect(total).toBe(0.3);
  });

  it("keeps cents exact over many items", () => {
    // 19.99 * 3 is 59.968999... as a plain float.
    expect(getCartTotal([{ price: 19.99, quantity: 3 }])).toBe(59.97);
  });
});

describe("promo codes", () => {
  const cart = [{ price: 100, quantity: 1 }];

  it("takes 15% off with SPRING15", () => {
    expect(getCartTotal(cart, "SPRING15")).toBe(85);
  });

  it("ignores case and spaces around the code", () => {
    expect(getCartTotal(cart, "  spring15 ")).toBe(85);
  });

  it("takes nothing off for an unknown or empty code", () => {
    expect(getCartTotal(cart, "NOPE")).toBe(100);
    expect(getCartTotal(cart, "")).toBe(100);
    expect(getCartTotal(cart, undefined)).toBe(100);
  });

  it("does not take anything off an empty cart", () => {
    expect(getCartTotal([], "SPRING15")).toBe(0);
  });

  it("rounds the discount to the nearest cent, half up", () => {
    // 15% of $0.10 is 1.5 cents: the discount rounds up to 2, so the total is 8 cents.
    expect(getCartTotal([{ price: 0.1, quantity: 1 }], "SPRING15")).toBe(0.08);
  });

  it("reports how many percent a code takes off", () => {
    expect(getPromoPercent("SPRING15")).toBe(15);
    expect(getPromoPercent("NOPE")).toBe(0);
    expect(getPromoPercent(undefined)).toBe(0);
  });
});

describe("qualifiesForFreeShipping", () => {
  it("is false for an empty cart", () => {
    expect(qualifiesForFreeShipping([])).toBe(false);
  });

  it("is false just under the threshold", () => {
    const justUnder = [{ price: FREE_SHIPPING_FROM - 0.01, quantity: 1 }];
    expect(qualifiesForFreeShipping(justUnder)).toBe(false);
  });

  it("is true exactly at the threshold", () => {
    const exactly = [{ price: FREE_SHIPPING_FROM, quantity: 1 }];
    expect(qualifiesForFreeShipping(exactly)).toBe(true);
  });

  it("is true above the threshold", () => {
    expect(qualifiesForFreeShipping([{ price: 30, quantity: 2 }])).toBe(true);
  });

  it("is judged after the discount: $55 with SPRING15 is $46.75", () => {
    const cart = [{ price: 55, quantity: 1 }];
    expect(qualifiesForFreeShipping(cart)).toBe(true);
    expect(qualifiesForFreeShipping(cart, "SPRING15")).toBe(false);
  });
});
