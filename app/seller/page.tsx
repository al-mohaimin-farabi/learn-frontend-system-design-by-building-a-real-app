import { InventoryTable } from "@/components/inventory-table";

export default function SellerPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Seller inventory</h1>
      <InventoryTable />
    </div>
  );
}
