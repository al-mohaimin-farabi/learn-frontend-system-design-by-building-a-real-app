import { SearchBox } from "@/components/search-box";

export const metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Search</h1>
      <SearchBox />
    </div>
  );
}
