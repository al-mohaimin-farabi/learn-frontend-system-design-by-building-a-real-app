import { describe, expect, it } from "vitest";

import { parseErrorReport } from "./error-report";
import {
  type VitalReport,
  parseVitalReport,
  rateMetric,
  summarizeVitals,
} from "./vitals";

const goodReport = {
  name: "LCP",
  value: 1800,
  rating: "good",
  id: "v1-123",
  page: "/en/products",
  navigationType: "navigate",
  device: "mobile",
};

describe("parseVitalReport", () => {
  it("accepts a good report", () => {
    expect(parseVitalReport(goodReport)).toEqual(goodReport);
  });

  it("refuses a metric that is not a Web Vital", () => {
    expect(parseVitalReport({ ...goodReport, name: "FID" })).toBeUndefined();
  });

  it("refuses a value that is not a finite, non-negative number", () => {
    for (const value of [-1, Number.NaN, Infinity, "1800", null, 2_000_000]) {
      expect(parseVitalReport({ ...goodReport, value })).toBeUndefined();
    }
  });

  it("refuses a device or rating from outside the lists", () => {
    expect(
      parseVitalReport({ ...goodReport, device: "toaster" }),
    ).toBeUndefined();
    expect(parseVitalReport({ ...goodReport, rating: "fine" })).toBeUndefined();
  });

  it("refuses something that is not an object", () => {
    expect(parseVitalReport(null)).toBeUndefined();
    expect(parseVitalReport("LCP")).toBeUndefined();
  });

  it("cuts a page that is too long", () => {
    const parsed = parseVitalReport({
      ...goodReport,
      page: `/${"a".repeat(1000)}`,
    });
    expect(parsed?.page).toHaveLength(300);
  });
});

describe("rateMetric", () => {
  it("rates at the limits Google publishes: good is up to and including the limit", () => {
    expect(rateMetric("LCP", 2500)).toBe("good");
    expect(rateMetric("LCP", 2501)).toBe("needs-improvement");
    expect(rateMetric("LCP", 4000)).toBe("needs-improvement");
    expect(rateMetric("LCP", 4001)).toBe("poor");
    expect(rateMetric("CLS", 0.1)).toBe("good");
    expect(rateMetric("INP", 500)).toBe("needs-improvement");
  });
});

describe("summarizeVitals", () => {
  const report = (overrides: Partial<VitalReport>): VitalReport => ({
    ...(goodReport as VitalReport),
    ...overrides,
  });

  it("has nothing to show without reports", () => {
    expect(summarizeVitals([])).toEqual({
      total: 0,
      overall: {},
      byPage: [],
      byDevice: [],
    });
  });

  it("takes the p75 of each metric and rates that, not the rating of one visit", () => {
    const summary = summarizeVitals(
      [1000, 1000, 1000, 5000].map((value, index) =>
        report({ value, id: `id-${index}` }),
      ),
    );
    expect(summary.overall.LCP).toEqual({
      p75: 1000,
      count: 4,
      rating: "good",
    });

    const slower = summarizeVitals(
      [1000, 1000, 5000, 5000].map((value, index) =>
        report({ value, id: `id-${index}` }),
      ),
    );
    expect(slower.overall.LCP?.p75).toBe(5000);
    expect(slower.overall.LCP?.rating).toBe("poor");
  });

  it("puts /en/products and /es/products on one page, and the home page on /", () => {
    const summary = summarizeVitals([
      report({ page: "/en/products" }),
      report({ page: "/es/products" }),
      report({ page: "/ar" }),
    ]);
    expect(summary.byPage.map((row) => [row.label, row.reports])).toEqual([
      ["/products", 2],
      ["/", 1],
    ]);
  });

  it("splits by device and leaves out a device with no visits", () => {
    const summary = summarizeVitals([
      report({ device: "mobile" }),
      report({ device: "desktop" }),
      report({ device: "desktop" }),
    ]);
    expect(summary.byDevice.map((row) => [row.label, row.reports])).toEqual([
      ["mobile", 1],
      ["desktop", 2],
    ]);
  });
});

describe("parseErrorReport", () => {
  const goodError = {
    kind: "render",
    message: "boom",
    stack: "Error: boom",
    page: "/en/debug?x=1",
    userAgent: "test",
    timestamp: "2026-12-02T10:00:00.000Z",
  };

  it("accepts a good report and fills in what is missing", () => {
    expect(parseErrorReport({ ...goodError, stack: undefined })).toMatchObject({
      kind: "render",
      stack: "",
    });
  });

  it("refuses an unknown kind, a missing message and a bad date", () => {
    expect(parseErrorReport({ ...goodError, kind: "other" })).toBeUndefined();
    expect(parseErrorReport({ ...goodError, message: "" })).toBeUndefined();
    expect(
      parseErrorReport({ ...goodError, timestamp: "yesterday" }),
    ).toBeUndefined();
  });

  it("cuts a stack that is too long instead of refusing it", () => {
    const parsed = parseErrorReport({
      ...goodError,
      stack: "x".repeat(10_000),
    });
    expect(parsed?.stack).toHaveLength(4000);
  });
});
