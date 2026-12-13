import type { Metadata } from "next";
import { findCategory } from "@/modules/catalog/categories";
import { Catalog } from "@/modules/catalog/list-view";
import { getSite } from "@/modules/catalog/queries";
import { openGraphDefaults } from "@/modules/site/seo";

// Kept under ~155 characters so search results show it whole.
const DESCRIPTION =
  "Tất cả sách vải handmade của Tulip: quiet book, busy book, nhà búp bê, công chúa, thời trang thay đồ búp bê. Đồ chơi giáo dục an toàn cho bé.";

export async function generateMetadata({
  searchParams,
}: PageProps<"/products">): Promise<Metadata> {
  const [params, site] = await Promise.all([searchParams, getSite()]);
  const category = findCategory(
    typeof params["chu-de"] === "string" ? params["chu-de"] : undefined,
  );
  // Only the plain list and each theme page are indexed; searches, sorts and
  // later pages point search engines back to them.
  const variant = ["q", "sap-xep", "trang"].some((key) => params[key]);
  const path = category ? `/products?chu-de=${category.slug}` : "/products";
  const title = category?.seoTitle ?? "Sách vải quiet book, busy book cho bé";
  const description = category?.seoDescription ?? DESCRIPTION;
  return {
    title,
    description,
    alternates: { canonical: path },
    // Leave robots unset otherwise, so the site-wide setting still applies.
    ...(variant && { robots: { index: false, follow: true } }),
    openGraph: {
      ...openGraphDefaults(site.brand),
      title,
      description,
      url: path,
      images: [
        {
          url: "/tulip/products-og.png",
          width: 1733,
          height: 907,
          alt: "Kệ trưng bày bộ sưu tập sách vải handmade của Tulip Store",
        },
      ],
    },
  };
}

export default function Page({ searchParams }: PageProps<"/products">) {
  return <Catalog searchParams={searchParams} />;
}
