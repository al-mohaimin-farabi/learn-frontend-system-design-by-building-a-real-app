import type { Metadata } from "next";

import { SearchBox } from "@/components/search-box";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { products } = await getDictionary();
  return { title: products.titles.search };
}

export default async function SearchPage() {
  const { products } = await getDictionary();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">
        {products.titles.search}
      </h1>
      <SearchBox />
    </div>
  );
}
