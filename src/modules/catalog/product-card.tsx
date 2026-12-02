import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import type { Product } from "@/lib/supabase/database";
import { productPhotos } from "./queries";

export function ProductPhoto({
  photo,
}: {
  photo?: { url: string; alt: string };
}) {
  return (
    <div className="product-photo">
      {photo ? (
        <Image
          src={photo.url}
          alt={photo.alt}
          fill
          sizes="(max-width: 720px) 100vw, 360px"
        />
      ) : (
        <span aria-hidden="true" className="petal" />
      )}
    </div>
  );
}

export function ProductGrid({
  products,
  heading: Heading = "h2",
}: {
  products: Product[];
  heading?: "h2" | "h3";
}) {
  if (!products.length)
    return (
      <p className="muted">Danh mục sẽ được cập nhật khi có sản phẩm mới.</p>
    );
  return (
    <ul className="product-grid">
      {products.map((product) => (
        <li key={product.id}>
          <Link
            className="group product-card"
            href={`/products/${product.slug}`}
          >
            <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow group-hover:shadow-md">
              <ProductPhoto photo={productPhotos(product)[0]} />
              <CardContent className="space-y-1 p-4">
                <Heading className="m-0 text-lg font-semibold">
                  {product.name}
                </Heading>
                <p className="m-0 text-muted-foreground">{product.summary}</p>
              </CardContent>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}
