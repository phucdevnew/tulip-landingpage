import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findCategory } from "@/modules/catalog/categories";
import { ProductDetail } from "@/modules/catalog/detail-view";
import {
  getProduct,
  getProducts,
  getSite,
  productPhotos,
} from "@/modules/catalog/queries";
import { openGraphDefaults } from "@/modules/site/seo";

type Props = PageProps<"/products/[slug]">;

// Prerender every published product so links to them prefetch in full and
// open instantly. Products published later still render on first visit.
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [product, site] = await Promise.all([
    getProduct((await params).slug),
    getSite(),
  ]);
  if (!product) notFound();
  const path = `/products/${product.slug}`;
  const images = productPhotos(product);
  const label = findCategory(product.category)?.label ?? "Sách vải quiet book";
  const title = `${product.name} – ${label}`;
  const description = `${product.summary} ${label} handmade, quiet book an toàn cho bé.`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...openGraphDefaults(site.brand),
      title,
      description,
      url: path,
      // The product's own photos; the shared preview only when it has none.
      ...(images.length && {
        images: images.map(({ url, alt }) => ({ url, alt })),
      }),
    },
  };
}

export default async function Page({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
