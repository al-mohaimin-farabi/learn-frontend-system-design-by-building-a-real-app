import { connection } from "next/server";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { getDictionary, getLocale } from "@/lib/i18n/dictionary";
import { plural } from "@/lib/i18n/message";

import { listVitalReports } from "./store";
import {
  type MetricName,
  type MetricRow,
  type MetricSummary,
  type Rating,
  summarizeVitals,
} from "./vitals";

// The three that Google judges a page by. FCP and TTFB are stored too (see GET /api/vitals).
const SHOWN_METRICS = ["LCP", "INP", "CLS"] as const;
type ShownMetric = (typeof SHOWN_METRICS)[number];

// Colour is never the only signal: every value also says "Good", "Needs improvement" or "Poor".
// The classes are written out in full so Tailwind can find them.
const RATING_COLORS: Record<Rating, string> = {
  good: "text-rating-good",
  "needs-improvement": "text-rating-needs-improvement",
  poor: "text-rating-poor",
};

function formatValue(
  name: MetricName,
  value: number,
  locale: Locale,
  millisecondsUnit: string,
) {
  // CLS is a score with no unit and needs its decimals. The rest are whole milliseconds.
  const text = new Intl.NumberFormat(INTL_LOCALE[locale], {
    maximumFractionDigits: name === "CLS" ? 3 : 0,
  }).format(value);
  return name === "CLS" ? text : `${text} ${millisecondsUnit}`;
}

type Texts = Awaited<ReturnType<typeof getDictionary>>["monitoring"]["stats"];

function RatedValue({
  name,
  summary,
  locale,
  texts,
}: {
  name: ShownMetric;
  summary: MetricSummary | undefined;
  locale: Locale;
  texts: Texts;
}) {
  if (!summary) {
    return <span className="text-muted-foreground">{texts.noValue}</span>;
  }
  return (
    <span className={RATING_COLORS[summary.rating]}>
      <bdi className="block font-medium">
        {formatValue(name, summary.p75, locale, texts.unit)}
      </bdi>
      <span className="block text-xs">{texts.ratings[summary.rating]}</span>
    </span>
  );
}

function BreakdownTable({
  caption,
  firstColumn,
  rows,
  locale,
  texts,
}: {
  caption: string;
  firstColumn: string;
  rows: {
    label: string;
    shownAs: string;
    // A path is always written left to right, whatever the language of the page.
    direction?: "ltr";
    reports: number;
    metrics: MetricRow;
  }[];
  locale: Locale;
  texts: Texts;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">{caption}</h2>
      <Table>
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">{firstColumn}</TableHead>
            {SHOWN_METRICS.map((name) => (
              <TableHead key={name} scope="col" title={texts.metrics[name]}>
                {name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.label}>
              <TableHead scope="row" className="break-all whitespace-normal">
                <span dir={row.direction} className="block">
                  {row.shownAs}
                </span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {plural(locale, texts.reportCount, row.reports)}
                </span>
              </TableHead>
              {SHOWN_METRICS.map((name) => (
                <TableCell key={name} className="whitespace-normal">
                  <RatedValue
                    name={name}
                    summary={row.metrics[name]}
                    locale={locale}
                    texts={texts}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

// The body of /stats. It must be drawn for each request, because the numbers change with every
// visit: `await connection()` tells Next.js not to build it ahead of time.
export async function StatsView() {
  await connection();
  const locale = await getLocale();
  const { monitoring } = await getDictionary();
  const texts = monitoring.stats;
  const summary = summarizeVitals(listVitalReports());

  if (summary.total === 0) {
    return (
      <p className="rounded-xl border border-dashed p-6 text-muted-foreground">
        {texts.empty}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        {plural(locale, texts.reportCount, summary.total)}
      </p>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">{texts.overall}</h2>
        <Table>
          <TableCaption className="sr-only">{texts.overall}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{texts.metric}</TableHead>
              <TableHead scope="col">p75</TableHead>
              <TableHead scope="col">{texts.visits}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SHOWN_METRICS.map((name) => (
              <TableRow key={name}>
                <TableHead scope="row" className="whitespace-normal">
                  <span className="block">{name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {texts.metrics[name]}
                  </span>
                </TableHead>
                <TableCell>
                  <RatedValue
                    name={name}
                    summary={summary.overall[name]}
                    locale={locale}
                    texts={texts}
                  />
                </TableCell>
                <TableCell>
                  {summary.overall[name]?.count.toLocaleString(
                    INTL_LOCALE[locale],
                  ) ?? "0"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <BreakdownTable
        caption={texts.byPage}
        firstColumn={texts.page}
        rows={summary.byPage.map((row) => ({
          ...row,
          shownAs: row.label,
          direction: "ltr",
        }))}
        locale={locale}
        texts={texts}
      />
      <BreakdownTable
        caption={texts.byDevice}
        firstColumn={texts.device}
        rows={summary.byDevice.map((row) => ({
          ...row,
          shownAs: texts.devices[row.label],
        }))}
        locale={locale}
        texts={texts}
      />
    </div>
  );
}
