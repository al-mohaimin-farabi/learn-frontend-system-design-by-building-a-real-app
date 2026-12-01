import type { Metadata } from "next";

import { getDictionary } from "@/lib/i18n/dictionary";

// The cart page is a client component, and a client component cannot name the page.
// This layout can, and it names it in the visitor's language.
export async function generateMetadata(): Promise<Metadata> {
  const dictionary = await getDictionary();
  return { title: dictionary.cart.title };
}

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
