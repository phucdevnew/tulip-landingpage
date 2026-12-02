import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { getProducts, getSite } from "@/modules/catalog/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = siteUrl();
  if (url?.protocol !== "https:" || !process.env.NEXT_PUBLIC_SUPABASE_URL)
    return [];
  const [site, products] = await Promise.all([getSite(), getProducts()]);
  const newest = products[0]?.updated_at;
  return [
    {
      url: new URL("/", url).href,
      lastModified:
        newest && Date.parse(newest) > Date.parse(site.updated_at)
          ? newest
          : site.updated_at,
    },
    { url: new URL("/products", url).href, lastModified: newest },
    ...products.map((product) => ({
      url: new URL(`/products/${product.slug}`, url).href,
      lastModified: product.updated_at,
    })),
  ];
}
