import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/modules/catalog/detail-view";
import { getProduct, productPhotos } from "@/modules/catalog/queries";

type Props = PageProps<"/products/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const path = `/products/${product.slug}`;
  const images = productPhotos(product);
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: product.name,
      description: product.summary,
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
