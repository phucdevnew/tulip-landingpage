import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { supabaseConfig } from "@/lib/supabase/config";
import type { Product } from "@/lib/supabase/database";
import { publicClient } from "@/lib/supabase/server";
import { CATEGORIES } from "./categories";
import { demoArt, demoProducts, demoSite } from "./demo";
import { HOME_SLOTS, IMAGE_BUCKET } from "./media";

export const CATALOG_TAG = "catalog";
export const SITE_TAG = "site-content";

export const getSite = cache(
  unstable_cache(
    async () => {
      const db = publicClient();
      if (!db) return demoSite;
      const { data, error } = await db
        .from("site_content")
        .select("*")
        .eq("id", 1)
        .single();
      if (error) throw new Error("Could not load site content.");
      return data;
    },
    ["site-content-v2"],
    { tags: [SITE_TAG], revalidate: 300 },
  ),
);

export const getProducts = cache(
  unstable_cache(
    async () => {
      const db = publicClient();
      if (!db) return demoProducts;
      const pageSize = 500;
      const products: Product[] = [];
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await db
          .from("products")
          .select("*")
          .eq("published", true)
          .order("updated_at", { ascending: false })
          .order("slug")
          .range(offset, offset + pageSize - 1);
        if (error) throw new Error("Could not load the catalog.");
        products.push(...data);
        if (data.length < pageSize) return products;
      }
    },
    ["published-products-v2"],
    { tags: [CATALOG_TAG], revalidate: 300 },
  ),
);

export const getProduct = cache(
  unstable_cache(
    async (slug: string) => {
      if (slug.length > 80 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
        return null;
      const db = publicClient();
      if (!db)
        return demoProducts.find((product) => product.slug === slug) ?? null;
      const { data, error } = await db
        .from("products")
        .select("*")
        .eq("published", true)
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw new Error("Could not load this product.");
      return data;
    },
    ["published-product-v2"],
    { tags: [CATALOG_TAG], revalidate: 300 },
  ),
);

export function productImage(path: string | null) {
  const config = supabaseConfig();
  if (!config || !path || !/^[a-f0-9-]+\.(jpg|png|webp|avif)$/.test(path))
    return null;
  return new URL(
    `/storage/v1/object/public/${IMAGE_BUCKET}/${path}`,
    config.url,
  ).href;
}

export type Photo = { path: string; url: string; alt: string };

export function productPhotos(product: Product): Photo[] {
  if (!supabaseConfig()) {
    return (demoArt[product.slug] ?? []).map(({ url, alt }, index) => ({
      path: url,
      url,
      alt:
        alt ??
        (index === 0
          ? `Minh họa sách vải ${product.name}`
          : `${product.name} – ảnh ${index + 1}`),
    }));
  }
  const paths = [
    ...(product.image_path ? [product.image_path] : []),
    ...(product.gallery_paths ?? []),
  ];
  return paths.flatMap((path, index) => {
    const url = productImage(path);
    if (!url) return [];
    const alt =
      path === product.image_path
        ? product.image_alt || product.name
        : `${product.name} – ảnh ${index + 1}`;
    return [{ path, url, alt }];
  });
}

/**
 * The products the admin pinned to the homepage, by slot. With none pinned:
 * the newest product of each theme first, then the newest of the rest.
 */
export function pickFeatured(products: Product[], count = HOME_SLOTS) {
  const pinned = products
    .filter((product) => product.home_position !== null)
    .sort((a, b) => (a.home_position ?? 0) - (b.home_position ?? 0));
  if (pinned.length) return pinned.slice(0, count);
  const picked = CATEGORIES.flatMap(({ slug }) => {
    const product = products.find((item) => item.category === slug);
    return product ? [product] : [];
  });
  const rest = products.filter((product) => !picked.includes(product));
  return [...picked, ...rest].slice(0, count);
}

/** Other products, same theme first. */
export function relatedProducts(product: Product, products: Product[]) {
  const others = products.filter((item) => item.id !== product.id);
  return [
    ...others.filter(
      (item) => item.category && item.category === product.category,
    ),
    ...others.filter(
      (item) => !item.category || item.category !== product.category,
    ),
  ].slice(0, 4);
}
