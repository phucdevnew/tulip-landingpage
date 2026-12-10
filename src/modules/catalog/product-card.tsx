import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/supabase/database";
import { ArrowRight, Crown } from "@/modules/site/icons";
import { BADGES, findCategory, formatPrice } from "./categories";
import { productPhotos } from "./queries";

/** The product's first photo, or its theme illustration when it has none. */
export function ProductArt({
  product,
  sizes,
}: {
  product: Product;
  sizes: string;
}) {
  const src =
    productPhotos(product)[0]?.url ?? findCategory(product.category)?.art;
  if (!src) return <span className="tl-art" />;
  const vector = src.endsWith(".svg");
  return (
    <span className={vector ? "tl-art" : "tl-art tl-art-photo"}>
      <Image src={src} alt="" fill sizes={sizes} />
    </span>
  );
}

export function BestsellerBadge() {
  return (
    <span className="tl-best">
      <Crown />
      {BADGES.bestseller}
    </span>
  );
}

type Variant = "featured" | "listing" | "related";

export function ProductCard({
  product,
  variant,
  heading: Heading = "h3",
}: {
  product: Product;
  variant: Variant;
  heading?: "h2" | "h3";
}) {
  const category = findCategory(product.category);
  const price = formatPrice(product);
  const badges = variant !== "related";
  // The admin's colour wins; featured cards otherwise use their theme's tint.
  const well =
    product.card_color ?? (variant === "featured" ? category?.well : undefined);
  return (
    <article className={`tl-card tl-card-${variant}`}>
      <Link href={`/products/${product.slug}`} className="tl-card-link">
        <div
          className="tl-card-well"
          style={well ? { background: well } : undefined}
        >
          {badges && product.badge === "new" && (
            <span className="tl-badge">{BADGES.new}</span>
          )}
          <ProductArt
            product={product}
            sizes="(max-width: 860px) 40vw, 240px"
          />
        </div>
        <div className="tl-card-body">
          {category && <span className="tl-eyebrow">{category.name}</span>}
          <Heading className="tl-card-title">{product.name}</Heading>
          {variant === "listing" && (
            <p className="tl-card-summary">{product.summary}</p>
          )}
          {(price || variant === "featured") && (
            <div className="tl-card-foot">
              <span className="tl-price">{price}</span>
              {variant === "featured" && (
                <span className="tl-go" aria-hidden="true">
                  <ArrowRight />
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
      {badges && product.badge === "bestseller" && <BestsellerBadge />}
    </article>
  );
}
