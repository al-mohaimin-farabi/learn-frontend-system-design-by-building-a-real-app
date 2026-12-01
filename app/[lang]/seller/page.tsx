import type { Metadata } from "next";

import { InventoryTable } from "@/components/inventory-table";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { products } = await getDictionary();
  return { title: products.titles.seller };
}

export default async function SellerPage() {
  const { products } = await getDictionary();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">
        {products.titles.seller}
      </h1>
      <InventoryTable />
    </div>
  );
}
