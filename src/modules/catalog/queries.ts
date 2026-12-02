import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { supabaseConfig } from "@/lib/supabase/config";
import type { Product, SiteContent } from "@/lib/supabase/database";
import { publicClient } from "@/lib/supabase/server";
import { IMAGE_BUCKET } from "./media";

export const CATALOG_TAG = "catalog";
export const SITE_TAG = "site-content";

const demoSite: SiteContent = {
  id: 1,
  brand: "Tulip",
  headline: "Khám phá bộ sưu tập Tulip",
  intro: "Xem các sản phẩm và tìm hiểu chi tiết trước khi lựa chọn.",
  updated_at: "2026-12-02",
};

const demo: Product[] = [
  {
    slug: "tulip-mau-hong",
    name: "Tulip hồng",
    summary: "Sản phẩm mẫu với tông hồng dịu.",
    description:
      "Nội dung minh họa cho trang chi tiết sản phẩm. Sau khi kết nối Supabase, bạn có thể tạo và xuất bản sản phẩm từ trang quản trị.",
  },
  {
    slug: "tulip-mau-trang",
    name: "Tulip trắng",
    summary: "Sản phẩm mẫu với tông trắng nhẹ.",
    description:
      "Đây là dữ liệu mẫu dùng để xem trước bố cục danh mục và trang chi tiết.",
  },
].map((item) => ({
  ...item,
  id: item.slug,
  image_path: null,
  image_alt: "",
  gallery_paths: [],
  video_url: null,
  published: true,
  updated_at: "2026-12-02",
}));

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
    ["site-content"],
    { tags: [SITE_TAG], revalidate: 300 },
  ),
);

export const getProducts = cache(
  unstable_cache(
    async () => {
      const db = publicClient();
      if (!db) return demo;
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
    ["published-products"],
    { tags: [CATALOG_TAG], revalidate: 300 },
  ),
);

export const getProduct = cache(
  unstable_cache(
    async (slug: string) => {
      if (slug.length > 80 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
        return null;
      const db = publicClient();
      if (!db) return demo.find((product) => product.slug === slug) ?? null;
      const { data, error } = await db
        .from("products")
        .select("*")
        .eq("published", true)
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw new Error("Could not load this product.");
      return data;
    },
    ["published-product"],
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

export function productPhotos(product: Product) {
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
