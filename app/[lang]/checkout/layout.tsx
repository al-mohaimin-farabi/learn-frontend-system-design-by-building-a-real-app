import type { Metadata } from "next";

import { getDictionary } from "@/lib/i18n/dictionary";

// The checkout page is a client component, and a client component cannot name the page.
// This layout can, and it names it in the visitor's language.
export async function generateMetadata(): Promise<Metadata> {
  const dictionary = await getDictionary();
  return { title: dictionary.checkout.title };
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
