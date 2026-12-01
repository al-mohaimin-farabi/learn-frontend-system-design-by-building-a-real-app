import type { Product } from "@/lib/fake-api";

// The one place that knows how the product list's filters look in the URL:
// /products?category=Home&sort=price-asc
//
// The values in the address are always these English words, in every language, so a link
// shared from the Spanish page works on the Arabic one. The words shown on the buttons are
// different: they live in the message files (products.toolbar).

export const ALL_CATEGORIES = "All";

export const SORT_VALUES = ["best", "price-asc", "price-desc", "name"] as const;

export type SortValue = (typeof SORT_VALUES)[number];
export type QuickSort = Exclude<SortValue, "best">;

export const DEFAULT_SORT: SortValue = "best";

export type ProductFilters = { category: string; sort: SortValue };

export function getCategories(products: Product[]) {
  return [
    ALL_CATEGORIES,
    ...new Set(products.map((product) => product.category)),
  ];
}

// Anyone can type anything into a URL, so only values we know are accepted.
// Anything else quietly becomes the default instead of breaking the page.
export function parseFilters(
  params: { get(name: string): string | null },
  categories: string[],
): ProductFilters {
  const category = params.get("category");
  const sort = params.get("sort");
  return {
    category:
      category && categories.includes(category) ? category : ALL_CATEGORIES,
    sort: SORT_VALUES.find((value) => value === sort) ?? DEFAULT_SORT,
  };
}

// Default values are left out, so the plain list keeps its short address.
export function filtersToHref(filters: ProductFilters) {
  const params = new URLSearchParams();
  if (filters.category !== ALL_CATEGORIES)
    params.set("category", filters.category);
  if (filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort);
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export function filterByCategory(products: Product[], category: string) {
  return products.filter(
    (product) => category === ALL_CATEGORIES || product.category === category,
  );
}

export function sortProducts(products: Product[], sort: QuickSort) {
  const sorted = [...products];
  if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
  if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
  return sorted;
}
