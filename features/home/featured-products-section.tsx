import { ProductList } from "@/features/products";
import { getProducts } from "@/lib/fake-api";
import { getDictionary } from "@/lib/i18n/dictionary";
import { fill } from "@/lib/i18n/message";

// The first `count` products, or the first `count` of one category. The category is the
// English word used in the product data and in the address (/products?category=Home).
export async function FeaturedProductsSection({
  count,
  category,
}: {
  count: number;
  category?: string;
}) {
  const { home } = await getDictionary();
  const products = (await getProducts())
    .filter((product) => !category || product.category === category)
    .slice(0, count);

  // A category with no products would leave a heading above nothing.
  if (products.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold tracking-tight">
        {category
          ? fill(home.sections.featuredIn, { category })
          : home.sections.featured}
      </h2>
      <ProductList products={products} />
    </section>
  );
}
