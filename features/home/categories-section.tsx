import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { ALL_CATEGORIES, getCategories } from "@/features/products";
import { getProducts } from "@/lib/fake-api";
import { getDictionary } from "@/lib/i18n/dictionary";

// One link for each category in the product data, so a new category appears by itself.
export async function CategoriesSection() {
  const { home } = await getDictionary();
  const categories = getCategories(await getProducts()).filter(
    (category) => category !== ALL_CATEGORIES,
  );

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold tracking-tight">
        {home.sections.categories}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <li key={category}>
            <Button asChild variant="outline" className="h-11 px-5">
              <LocalizedLink
                href={`/products?category=${encodeURIComponent(category)}`}
              >
                {category}
              </LocalizedLink>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
