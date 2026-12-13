import { findCategory, formatPrice } from "@/modules/catalog/categories";
import { getProducts, productPhotos } from "@/modules/catalog/queries";
import { type SearchItem, searchFields } from "@/modules/catalog/search";

// Rebuilt at most every 5 minutes, and sooner when an admin save revalidates
// the catalog tag that getProducts is cached under.
export const revalidate = 300;

/** Published products in the compact form the header search filters in the browser. */
export async function GET() {
  const products = await getProducts();
  const items: SearchItem[] = products.map((product) => ({
    name: product.name,
    href: `/products/${product.slug}`,
    theme: findCategory(product.category)?.name ?? null,
    price: formatPrice(product),
    image:
      productPhotos(product)[0]?.url ??
      findCategory(product.category)?.art ??
      null,
    fields: searchFields(product),
  }));
  return Response.json(items, {
    headers: {
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}
