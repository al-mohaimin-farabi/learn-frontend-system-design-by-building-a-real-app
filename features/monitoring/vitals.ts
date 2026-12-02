import { LOCALES } from "@/lib/i18n/config";
import { percentile } from "@/lib/percentile";

// Web Vitals: numbers the browser measures about how a page felt to one real visitor.
// This file is the shape of a report, the check for it, and the sums the stats page shows.
// The browser only needs the names and the types; the server needs all of it.

export const METRIC_NAMES = ["LCP", "INP", "CLS", "FCP", "TTFB"] as const;
export type MetricName = (typeof METRIC_NAMES)[number];

export const RATINGS = ["good", "needs-improvement", "poor"] as const;
export type Rating = (typeof RATINGS)[number];

// A coarse bucket from the width of the window, so a slow group can be found without
// recording anything that identifies a person or a phone model.
export const DEVICE_BUCKETS = ["mobile", "tablet", "desktop"] as const;
export type DeviceBucket = (typeof DEVICE_BUCKETS)[number];

export type VitalReport = {
  name: MetricName;
  /** Milliseconds, except CLS, which has no unit. */
  value: number;
  rating: Rating;
  /** Unique for one metric on one page load. */
  id: string;
  /** The path, without the query string. */
  page: string;
  navigationType: string;
  device: DeviceBucket;
};

export function isMetricName(name: string): name is MetricName {
  return METRIC_NAMES.some((known) => known === name);
}

// The limits Google publishes for "good" and "poor". Between them is "needs improvement".
const THRESHOLDS: Record<MetricName, { good: number; poor: number }> = {
  LCP: { good: 2500, poor: 4000 },
  INP: { good: 200, poor: 500 },
  CLS: { good: 0.1, poor: 0.25 },
  FCP: { good: 1800, poor: 3000 },
  TTFB: { good: 800, poor: 1800 },
};

export function rateMetric(name: MetricName, value: number): Rating {
  const { good, poor } = THRESHOLDS[name];
  if (value <= good) return "good";
  return value <= poor ? "needs-improvement" : "poor";
}

function readText(value: unknown, maxLength: number) {
  return typeof value === "string" && value
    ? value.slice(0, maxLength)
    : undefined;
}

/** Returns a clean report, or undefined when the body is not one. */
export function parseVitalReport(body: unknown): VitalReport | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const input = body as Record<string, unknown>;

  const name = METRIC_NAMES.find((known) => known === input.name);
  const rating = RATINGS.find((known) => known === input.rating);
  const device = DEVICE_BUCKETS.find((known) => known === input.device);
  const id = readText(input.id, 100);
  const page = readText(input.page, 300);
  const navigationType = readText(input.navigationType, 30);
  const value = input.value;

  if (!name || !rating || !device || !id || !page || !navigationType) {
    return undefined;
  }
  // A metric is a duration or a score: never negative, never NaN or Infinity (which JSON
  // cannot even carry), and nothing near a million is a real measurement.
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  if (value < 0 || value > 1_000_000) return undefined;

  return { name, value, rating, id, page, navigationType, device };
}

export type MetricSummary = {
  /** The 75th percentile. */
  p75: number;
  /** How many visits it is made of. */
  count: number;
  rating: Rating;
};

/** One row of the stats page: a summary for each metric that has data. */
export type MetricRow = Partial<Record<MetricName, MetricSummary>>;

export type VitalsSummary = {
  total: number;
  overall: MetricRow;
  /** The busiest pages first. The language in the address is dropped, so /en/cart and /es/cart are one page. */
  byPage: { label: string; reports: number; metrics: MetricRow }[];
  byDevice: { label: DeviceBucket; reports: number; metrics: MetricRow }[];
};

const MAX_PAGES_SHOWN = 10;

function summarizeMetrics(reports: VitalReport[]): MetricRow {
  const row: MetricRow = {};
  for (const name of METRIC_NAMES) {
    const values = reports
      .filter((report) => report.name === name)
      .map((report) => report.value);
    const p75 = percentile(values, 75);
    if (p75 !== undefined) {
      row[name] = { p75, count: values.length, rating: rateMetric(name, p75) };
    }
  }
  return row;
}

function pageWithoutLocale(page: string) {
  const locale = LOCALES.find(
    (code) => page === `/${code}` || page.startsWith(`/${code}/`),
  );
  return (locale ? page.slice(locale.length + 1) : page) || "/";
}

function groupBy(
  reports: VitalReport[],
  keyOf: (report: VitalReport) => string,
) {
  const groups = new Map<string, VitalReport[]>();
  for (const report of reports) {
    const key = keyOf(report);
    groups.set(key, [...(groups.get(key) ?? []), report]);
  }
  return [...groups];
}

export function summarizeVitals(reports: VitalReport[]): VitalsSummary {
  return {
    total: reports.length,
    overall: summarizeMetrics(reports),
    byPage: groupBy(reports, (report) => pageWithoutLocale(report.page))
      .map(([label, group]) => ({
        label,
        reports: group.length,
        metrics: summarizeMetrics(group),
      }))
      .sort((first, second) => second.reports - first.reports)
      .slice(0, MAX_PAGES_SHOWN),
    byDevice: DEVICE_BUCKETS.flatMap((label) => {
      const group = reports.filter((report) => report.device === label);
      return group.length
        ? [{ label, reports: group.length, metrics: summarizeMetrics(group) }]
        : [];
    }),
  };
}
