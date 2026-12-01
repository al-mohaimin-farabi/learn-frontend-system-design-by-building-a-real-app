import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";

// A message with several forms, one for each way a language counts. English has two ("1 item",
// "2 items"). Arabic has six (zero, one, two, few, many, other). `other` is always there.
export type PluralForms = { other: string } & Partial<
  Record<Intl.LDMLPluralRule, string>
>;

/** Fills {name} placeholders: fill("Hello {name}", { name: "Sam" }) is "Hello Sam". */
export function fill(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

/**
 * Picks the right form for a count and fills {count}. The language decides the form:
 * Intl.PluralRules knows that 1 is "one" in English, and that 3 to 10 is "few" in Arabic.
 */
export function plural(locale: Locale, forms: PluralForms, count: number) {
  const category = new Intl.PluralRules(INTL_LOCALE[locale]).select(count);
  const template = forms[category] ?? forms.other;
  return fill(template, { count: formatCount(locale, count) });
}

/** A number written the way the language writes it: 1,234 in English, ١٬٢٣٤ in Arabic. */
export function formatCount(locale: Locale, count: number) {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(count);
}
