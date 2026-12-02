"use client";

import { useReportWebVitals } from "next/web-vitals";

import { sendJson } from "./send-json";
import { type DeviceBucket, type VitalReport, isMetricName } from "./vitals";

type Metric = Parameters<Parameters<typeof useReportWebVitals>[0]>[0];

// The same widths as Tailwind's sm and lg breakpoints, so "mobile" means what the layout means.
// navigator.connection could add "slow network", but only Chromium has it, and a network
// is not a device, so it is left out.
function getDeviceBucket(): DeviceBucket {
  if (window.innerWidth < 640) return "mobile";
  return window.innerWidth < 1024 ? "tablet" : "desktop";
}

// Declared outside the component: useReportWebVitals must get the same function every time,
// or it would report each metric again on every render.
function sendMetric(metric: Metric) {
  // Next.js also reports its own timings (hydration, render). Those are not Web Vitals.
  if (!isMetricName(metric.name)) return;

  const report: VitalReport = {
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    id: metric.id,
    // No query string: ?delay=2000 and ?fail=50 would split one page into many.
    page: window.location.pathname,
    navigationType: metric.navigationType,
    device: getDeviceBucket(),
  };
  sendJson("/api/vitals", report);
}

// Mounted once in the root layout. It draws nothing: it listens to the browser's
// performance measurements and passes each one to our server.
export function WebVitalsReporter() {
  useReportWebVitals(sendMetric);
  return null;
}
