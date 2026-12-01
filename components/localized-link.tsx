"use client";

import Link from "next/link";

import { useLocale } from "@/components/i18n-provider";
import { localizeHref } from "@/lib/i18n/href";

// A link inside the shop that stays in the visitor's language: href="/products" goes to
// /es/products when the page is Spanish. Use it instead of next/link for every address
// inside the shop; it is next/link underneath, so prefetching and client navigation still work.
export function LocalizedLink({
  href,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "href"> & { href: string }) {
  const locale = useLocale();
  return <Link href={localizeHref(locale, href)} {...props} />;
}
