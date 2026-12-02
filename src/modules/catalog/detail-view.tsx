import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteUrl } from "@/lib/site-url";
import type { Product } from "@/lib/supabase/database";
import { videoEmbed } from "./media";
import { ProductPhoto } from "./product-card";
import { ProductGallery } from "./product-gallery";
import { productPhotos } from "./queries";

export function ProductDetail({ product }: { product: Product }) {
  const embed = product.video_url && videoEmbed(product.video_url);
  const photos = productPhotos(product);
  const [cover, ...gallery] = photos;
  const url = siteUrl();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    image: photos.length ? photos.map(({ url }) => url) : undefined,
    url: url ? new URL(`/products/${product.slug}`, url).href : undefined,
  };

  return (
    <article className="section">
      <nav aria-label="Đường dẫn">
        <Button asChild variant="outline">
          <Link href="/products">Danh mục sản phẩm</Link>
        </Button>
      </nav>
      <div className="detail">
        {cover ? (
          <ProductGallery key={product.id} photos={[cover, ...gallery]} />
        ) : (
          <ProductPhoto />
        )}
        <div>
          <h1>{product.name}</h1>
          <p className="summary">{product.summary}</p>
          <div className="description">{product.description}</div>
        </div>
      </div>
      {embed && (
        <section className="section">
          <h2>Video sản phẩm</h2>
          <iframe
            className="video"
            src={embed}
            title={`Video: ${product.name}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </section>
      )}
      <script type="application/ld+json">
        {JSON.stringify(schema).replace(/</g, "\\u003c")}
      </script>
    </article>
  );
}
