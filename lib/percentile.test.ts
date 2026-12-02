import { describe, expect, it } from "vitest";

import { percentile } from "./percentile";

describe("percentile", () => {
  it("has no answer for an empty list", () => {
    expect(percentile([], 75)).toBeUndefined();
  });

  it("is the only value of a one-item list, whatever the percent", () => {
    expect(percentile([42], 0)).toBe(42);
    expect(percentile([42], 75)).toBe(42);
    expect(percentile([42], 100)).toBe(42);
  });

  it("picks the nearest rank: p75 of four values is the third", () => {
    expect(percentile([10, 20, 30, 40], 75)).toBe(30);
  });

  it("does not depend on the order of the input", () => {
    expect(percentile([40, 10, 30, 20], 75)).toBe(30);
  });

  it("does not change the list it was given", () => {
    const values = [3, 1, 2];
    percentile(values, 50);
    expect(values).toEqual([3, 1, 2]);
  });

  it("gives the smallest at 0 and the largest at 100", () => {
    expect(percentile([5, 1, 9], 0)).toBe(1);
    expect(percentile([5, 1, 9], 100)).toBe(9);
  });

  it("shows a slow quarter that the average hides", () => {
    const loadTimes = [
      1000, 1000, 1000, 1000, 1000, 1000, 1000, 6000, 6000, 6000,
    ];
    const average =
      loadTimes.reduce((sum, time) => sum + time, 0) / loadTimes.length;
    expect(average).toBe(2500);
    expect(percentile(loadTimes, 75)).toBe(6000);
  });

  it("refuses a percent outside 0 to 100", () => {
    expect(() => percentile([1], 101)).toThrow(RangeError);
    expect(() => percentile([1], -1)).toThrow(RangeError);
    expect(() => percentile([1], Number.NaN)).toThrow(RangeError);
  });
});
