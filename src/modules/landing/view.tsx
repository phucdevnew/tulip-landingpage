import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CATEGORIES } from "@/modules/catalog/categories";
import { ProductCard } from "@/modules/catalog/product-card";
import { getProducts, getSite, pickFeatured } from "@/modules/catalog/queries";
import { Decor } from "@/modules/site/decor";
import { LANDING_STRIPS, LANDING_WORLD } from "@/modules/site/decor-markup";
import { ArrowRight, Check } from "@/modules/site/icons";
import { PauseOffscreen } from "@/modules/site/pause-offscreen";
import { jsonLd, organization, website } from "@/modules/site/seo";
import { RiverShimmer } from "./river";

const CRAWLERS = [
  "/tulip/e4f6d93cbbc0c94ce3295a5067ab9287.webp",
  "/tulip/e9dd32883676d0b3a3c830e0dc9605ff.webp",
];

/** Splits the headline after its first comma so it reads on two lines. */
function headlineLines(headline: string) {
  const index = headline.indexOf(", ");
  return index > 0
    ? [headline.slice(0, index + 1), headline.slice(index + 2)]
    : [headline];
}

export function SeeAll({ href }: { href: string }) {
  return (
    <Link href={href} className="tl-see-all tl-pinked">
      Xem tất cả
      <span className="tl-see-all-arrow" aria-hidden="true">
        <ArrowRight size={16} strokeWidth="2.4" />
      </span>
    </Link>
  );
}

function SectionHead({
  id,
  children,
  href,
  crawl = false,
}: {
  id: string;
  children: ReactNode;
  href: string;
  crawl?: boolean;
}) {
  return (
    <div className="tl-section-head">
      <h2 id={id}>
        {children}
        {crawl &&
          CRAWLERS.map((src, index) => (
            <span
              key={src}
              className="crawl2"
              aria-hidden="true"
              style={{ animationDelay: `${index * -18}s` }}
            >
              <span className="crawl2-bug">
                <span
                  className="walkf"
                  style={
                    {
                      "--sprite": `url(${src})`,
                      animationDelay: `${index * -0.3}s`,
                    } as CSSProperties
                  }
                />
              </span>
            </span>
          ))}
      </h2>
      <SeeAll href={href} />
    </div>
  );
}

const PROMISES = [
  "Chất liệu mềm mại, màu sắc hài hòa",
  "Cắt ghép thủ công, chăm chút từng chi tiết",
  "Thiết kế đáng yêu, khơi nguồn sáng tạo",
];

export async function Landing() {
  const [site, products] = await Promise.all([getSite(), getProducts()]);
  const featured = pickFeatured(products);
  return (
    <div className="tl-land">
      <div className="tl-land-bg" aria-hidden="true" />
      <Decor className="tl-world" html={LANDING_WORLD} />
      <RiverShimmer />
      <PauseOffscreen selector=".tl-world .w-band, .tl-world .w-critters > *, .tl-world .w-river" />

      <section className="tl-land-hero" aria-labelledby="hero-title">
        <div className="tl-hero-copy">
          <h1 id="hero-title">
            <span className="tl-kicker">
              Sách vải quiet book · busy book handmade cho bé
            </span>
            {headlineLines(site.headline).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>
          <p>{site.intro}</p>
          <div className="tl-actions">
            <Link href="/products" className="tl-btn tl-btn-dark">
              Khám phá thế giới Tulip
              <ArrowRight />
            </Link>
            <Link href="/about" className="tl-btn tl-btn-light">
              Câu chuyện của chúng mình
            </Link>
          </div>
        </div>
      </section>
      <Decor className="tl-strip" html={LANDING_STRIPS[0]} />

      <section className="tl-land-featured" aria-labelledby="featured-title">
        <SectionHead id="featured-title" href="/products" crawl>
          Mỗi món quà nhỏ, một câu chuyện riêng
        </SectionHead>
        {featured.length ? (
          <ul className="tl-featured-grid">
            {featured.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} variant="featured" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="tl-empty">
            Các cuốn sách vải mới sẽ sớm có mặt tại đây.
          </p>
        )}
      </section>

      <Decor className="tl-strip" html={LANDING_STRIPS[1]} />
      <div className="tl-gap" style={{ height: 300 }} />

      <section className="tl-land-story" aria-labelledby="story-title">
        <div className="tl-story-sticker">
          <div className="tl-story felt tl-pinked">
            <Image
              src="/tulip/d513c8df5542681f9ac7bbbca9bf06ca.svg"
              alt="Ba trang sách nỉ: phòng khách, phòng tắm và khu vườn, mỗi trang có một búp bê nỉ"
              width={600}
              height={300}
              className="tl-story-art"
            />
            <div className="tl-story-copy">
              <span className="tl-script">Câu chuyện của Tulip</span>
              <h2 id="story-title">
                Mọi thứ bắt đầu từ một cuốn sách mà bé có thể thật sự
                chơi&nbsp;cùng.
              </h2>
              <p>
                Mỗi trang sách mở ra một thế giới nhỏ, nơi bé tự viết nên câu
                chuyện của riêng mình. Buổi sáng, búp bê thức dậy trong căn
                phòng xinh xắn. Bé mở tủ lạnh, chuẩn bị đồ ăn rồi bày những
                chiếc bánh ngọt cho một bữa tiệc đáng yêu. Với những mảnh nỉ có
                thể tháo dán linh hoạt, mỗi lần mở sách là một câu chuyện mới,
                được kể bằng đôi tay nhỏ và trí tưởng tượng không giới hạn.
              </p>
              <Link
                href="/about"
                className="tl-story-link"
                aria-label="Mỗi lần mở sách là một câu chuyện mới. Đọc câu chuyện của Tulip"
              >
                <span className="tl-pinked">
                  Mỗi lần mở sách là một câu chuyện mới.
                  <span className="tl-see-all-arrow" aria-hidden="true">
                    <ArrowRight size={16} strokeWidth="2.4" />
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Decor className="tl-strip" html={LANDING_STRIPS[2]} />
      <div className="tl-gap" style={{ height: 240 }} />

      <section
        id="chu-de"
        className="tl-land-themes"
        aria-labelledby="themes-title"
      >
        <SectionHead id="themes-title" href="/products">
          Ghé thăm từng ngôi nhà chủ đề
        </SectionHead>
        <ul className="tl-houses">
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/products?chu-de=${category.slug}`}
                className="tl-house"
              >
                <span
                  className="tl-house-art"
                  style={{ aspectRatio: category.houseRatio }}
                >
                  <Image
                    src={category.house}
                    alt=""
                    fill
                    sizes="(max-width: 860px) 45vw, 263px"
                  />
                </span>
                <span className="tl-house-name">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Decor className="tl-strip" html={LANDING_STRIPS[3]} />
      <div className="tl-gap" style={{ height: 220 }} />

      <section className="tl-land-handmade" aria-labelledby="handmade-title">
        <div className="tl-handmade-art">
          <Image
            src="/tulip/94710a8fb03bd27b3d9ee95b8c8e49d0.svg"
            alt="Minh họa mảnh vải nỉ, chiếc kéo, hoa nhỏ và trái tim cắt ghép"
            width={600}
            height={480}
          />
        </div>
        <div className="tl-panel tl-handmade-copy">
          <h2 id="handmade-title">
            Tulip mong mỗi em bé đều có một tuổi thơ đủ sắc màu để tưởng tượng,
            đủ yêu thương để lớn&nbsp;lên.
          </h2>
          <p>
            Mỗi cuốn sách vải của Tulip bắt đầu từ một ý tưởng nhỏ. Qua từng
            đường cắt, từng mảnh vải được ghép lại tỉ mỉ, những ngôi nhà, nàng
            công chúa và thế giới cổ tích dần hiện lên. Tulip gửi gắm vào mỗi
            trang sách một chút yêu thương, để đôi tay nhỏ của bé có thể khám
            phá, sáng tạo và kể nên những câu chuyện của riêng mình.
          </p>
          <ul className="tl-checks">
            {PROMISES.map((promise) => (
              <li key={promise}>
                <span className="tl-check-icon">
                  <Check />
                </span>
                {promise}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Decor className="tl-strip tl-strip-last" html={LANDING_STRIPS[4]} />
      <div className="tl-gap" style={{ height: 330 }} />
      <script type="application/ld+json">
        {jsonLd([organization(site), website(site)])}
      </script>
    </div>
  );
}
