import { afterEach, describe, expect, it, vi } from "vitest";

import { bucketOf, isEnabled } from "./flags";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("bucketOf", () => {
  it("gives the same visitor the same bucket every time", () => {
    expect(bucketOf("newCheckout", "visitor-1")).toBe(
      bucketOf("newCheckout", "visitor-1"),
    );
  });

  it("is a whole number from 0 to 99", () => {
    for (let visitor = 0; visitor < 500; visitor++) {
      const bucket = bucketOf("newCheckout", `visitor-${visitor}`);
      expect(Number.isInteger(bucket)).toBe(true);
      expect(bucket).toBeGreaterThanOrEqual(0);
      expect(bucket).toBeLessThan(100);
    }
  });

  it("spreads visitors about evenly: a 20% rollout reaches about 20%", () => {
    const visitors = 5000;
    let inRollout = 0;
    for (let visitor = 0; visitor < visitors; visitor++) {
      if (bucketOf("newCheckout", `visitor-${visitor}`) < 20) inRollout++;
    }
    expect(inRollout / visitors).toBeGreaterThan(0.17);
    expect(inRollout / visitors).toBeLessThan(0.23);
  });
});

describe("isEnabled", () => {
  it("is off for everyone by default (config/flags.json)", () => {
    expect(isEnabled("newCheckout", "visitor-1")).toBe(false);
  });

  it("is on for everyone when the variable says on, even with no visitor id", () => {
    vi.stubEnv("FLAG_NEW_CHECKOUT", "on");
    expect(isEnabled("newCheckout", "visitor-1")).toBe(true);
    expect(isEnabled("newCheckout", undefined)).toBe(true);
  });

  it("is off for everyone when the variable says off", () => {
    vi.stubEnv("FLAG_NEW_CHECKOUT", "off");
    expect(isEnabled("newCheckout", "visitor-1")).toBe(false);
  });

  it("keeps the first group in when a rollout grows from 10% to 20%", () => {
    const visitors = Array.from(
      { length: 1000 },
      (_, index) => `visitor-${index}`,
    );

    vi.stubEnv("FLAG_NEW_CHECKOUT", "10");
    const atTen = visitors.filter((id) => isEnabled("newCheckout", id));
    vi.stubEnv("FLAG_NEW_CHECKOUT", "20");
    const atTwenty = visitors.filter((id) => isEnabled("newCheckout", id));

    expect(atTen.length).toBeGreaterThan(0);
    expect(atTwenty.length).toBeGreaterThan(atTen.length);
    expect(atTen.every((id) => atTwenty.includes(id))).toBe(true);
  });

  it("keeps a visitor with no id out of a partial rollout", () => {
    vi.stubEnv("FLAG_NEW_CHECKOUT", "50");
    expect(isEnabled("newCheckout", undefined)).toBe(false);
  });

  it("ignores a typo instead of turning the flag on for everyone", () => {
    vi.stubEnv("FLAG_NEW_CHECKOUT", "yes");
    // The warning it writes is expected.
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(isEnabled("newCheckout", "visitor-1")).toBe(false);
  });
});
