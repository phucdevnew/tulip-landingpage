import Link from "next/link";
import type { Product } from "@/lib/supabase/database";
import { PageClouds } from "@/modules/site/decor";
import {
  ArrowRight,
  Chat,
  Crown,
  Layers,
  Scissors,
  Shield,
  Wand,
} from "@/modules/site/icons";
import { absoluteUrl, breadcrumbs, jsonLd } from "@/modules/site/seo";
import { BADGES, findCategory, formatPrice } from "./categories";
import { videoEmbed } from "./media";
import { ProductArt, ProductCard } from "./product-card";
import { ProductGallery } from "./product-gallery";
import {
  getProducts,
  getSite,
  productPhotos,
  relatedProducts,
} from "./queries";

export async function ProductDetail({ product }: { product: Product }) {
  const [site, products] = await Promise.all([getSite(), getProducts()]);
  const category = findCategory(product.category);
  const price = formatPrice(product);
  const embed = product.video_url && videoEmbed(product.video_url);
  const photos = productPhotos(product);
  const [cover, ...gallery] = photos;
  const related = relatedProducts(product, products);
  const hasContact = Boolean(
    site.contact_email?.trim() ||
      site.contact_phone?.trim() ||
      site.contact_address?.trim(),
  );
  const specs = [
    ["Kích thước", product.spec_size],
    ["Số trang", product.spec_pages],
    ["Chất liệu", product.spec_material],
    ["Độ tuổi phù hợp", product.spec_age],
    ["Bảo quản", product.spec_care],
  ].filter(([, value]) => value?.trim());
  const features = [
    {
      icon: <Layers />,
      tint: "#FDE7EF",
      title: "Chất liệu mềm mại",
      text: product.spec_material?.trim() || "Vải nỉ, cotton, màu sắc hài hòa",
    },
    {
      icon: <Shield />,
      tint: "#FFE9E1",
      title: "An toàn cho bé",
      text: "Nỉ mềm, viền bo tròn, không chi tiết sắc nhọn",
    },
    {
      icon: <Scissors />,
      tint: "#FCEBF0",
      title: "Chế tác thủ công",
      text: "Cắt ghép và hoàn thiện bằng tay",
    },
    {
      icon: <Wand />,
      tint: "#EEF7D2",
      title: "Khơi nguồn sáng tạo",
      text: "Gỡ ra · Dán vào · Kể chuyện",
    },
  ];
  const badge =
    product.badge === "new" ? (
      <span className="tl-badge tl-stage-badge">{BADGES.new}</span>
    ) : product.badge === "bestseller" ? (
      <span className="tl-best tl-stage-badge">
        <Crown />
        {BADGES.bestseller}
      </span>
    ) : null;

  const path = `/products/${product.slug}`;
  const offers =
    typeof product.price !== "number"
      ? undefined
      : product.price_is_from
        ? {
            "@type": "AggregateOffer",
            lowPrice: product.price,
            priceCurrency: "VND",
          }
        : { "@type": "Offer", price: product.price, priceCurrency: "VND" };
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description || product.summary,
      category: category?.label ?? "Sách vải",
      brand: { "@type": "Brand", name: site.brand },
      material: product.spec_material?.trim() || undefined,
      audience: product.spec_age?.trim()
        ? { "@type": "PeopleAudience", audienceType: `Bé ${product.spec_age}` }
        : undefined,
      keywords: [category?.label, "quiet book", "busy book", "sách vải"]
        .filter(Boolean)
        .join(", "),
      image: photos.length
        ? photos.map((photo) => absoluteUrl(photo.url) ?? photo.url)
        : undefined,
      url: absoluteUrl(path),
      offers,
    },
    breadcrumbs([
      { name: "Trang chủ", path: "/" },
      { name: "Sản phẩm", path: "/products" },
      ...(category
        ? [{ name: category.label, path: `/products?chu-de=${category.slug}` }]
        : []),
      { name: product.name, path },
    ]),
  ];

  return (
    <article>
      <PageClouds />
      <section className="tl-wrap tl-product">
        <nav aria-label="Đường dẫn" className="tl-crumbs">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <Link href="/products">Sản phẩm</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
        <div className="tl-product-grid">
          {cover ? (
            <ProductGallery
              key={product.id}
              photos={[cover, ...gallery]}
              badge={badge}
            />
          ) : (
            <div className="tl-gallery">
              <div className="tl-stage">
                {badge}
                <ProductArt product={product} sizes="470px" />
              </div>
            </div>
          )}
          <div className="tl-product-info">
            <div className="tl-product-head">
              {category && (
                <Link
                  href={`/products?chu-de=${category.slug}`}
                  className="tl-eyebrow"
                >
                  Chủ đề {category.name}
                </Link>
              )}
              <h1>{product.name}</h1>
              {price && <span className="tl-product-price">{price}</span>}
              <p className="tl-product-description">{product.description}</p>
            </div>
            <div className="tl-actions">
              <Link href="/products" className="tl-btn tl-btn-dark tl-btn-grow">
                Khám phá thêm sản phẩm
                <ArrowRight />
              </Link>
              {hasContact && (
                <a href="#lien-he" className="tl-btn tl-btn-light">
                  <Chat />
                  Liên hệ Tulip
                </a>
              )}
            </div>
            <ul className="tl-features">
              {features.map((feature) => (
                <li key={feature.title}>
                  <span
                    className="tl-feature-icon"
                    style={{ background: feature.tint }}
                  >
                    {feature.icon}
                  </span>
                  <span>
                    <strong>{feature.title}</strong>
                    <span>{feature.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {embed && (
        <section
          className="tl-wrap tl-product-section"
          aria-labelledby="video-title"
        >
          <h2 id="video-title">Video sản phẩm</h2>
          <iframe
            className="tl-video"
            src={embed}
            title={`Video: ${product.name}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </section>
      )}

      {specs.length > 0 && (
        <section
          className="tl-wrap tl-product-section"
          aria-labelledby="specs-title"
        >
          <div className="tl-specs">
            <div>
              <h2 id="specs-title">Thông tin sản phẩm</h2>
              <p>
                Gợi ý: cho bé chơi cùng người lớn ở những lần đầu để làm quen
                với từng trò chơi.
              </p>
            </div>
            <dl>
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section
          className="tl-wrap tl-product-section tl-related"
          aria-labelledby="related-title"
        >
          <div className="tl-related-head">
            <h2 id="related-title">Có thể bé cũng thích</h2>
            <Link href="/products" className="tl-text-link">
              Xem tất cả
              <ArrowRight />
            </Link>
          </div>
          <ul className="tl-grid">
            {related.map((item) => (
              <li key={item.id}>
                <ProductCard product={item} variant="related" />
              </li>
            ))}
          </ul>
        </section>
      )}
      <script type="application/ld+json">{jsonLd(schema)}</script>
    </article>
  );
}
