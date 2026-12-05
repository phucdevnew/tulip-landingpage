import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findCategory } from "@/modules/catalog/categories";
import { ProductDetail } from "@/modules/catalog/detail-view";
import { getProduct, productPhotos } from "@/modules/catalog/queries";

type Props = PageProps<"/products/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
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
      type: "website",
      title,
      description,
      url: path,
      locale: "vi_VN",
      images: images.length
        ? images.map(({ url, alt }) => ({ url, alt }))
        : undefined,
    },
  };
}

export default async function Page({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
