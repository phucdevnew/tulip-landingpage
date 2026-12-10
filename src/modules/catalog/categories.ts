export const CATEGORIES = [
  {
    slug: "nha-bup-be",
    name: "Nhà búp bê",
    house: "/tulip/ce0b2fb782a3728c35ccc68095bc11d0.webp",
    houseRatio: "560 / 445",
    art: "/tulip/2d8041ae19f69117e74544be66679f6c.svg",
    well: "linear-gradient(160deg, #FFF0F5 0%, #FDE3EC 100%)",
    /** Product-type phrase used in product page titles. */
    label: "Sách vải nhà búp bê",
    seoTitle: "Dollhouse quiet book – Sách vải nhà búp bê cho bé",
    seoDescription:
      "Dollhouse quiet book bằng vải nỉ: bé dọn phòng, bày tiệc và đưa búp bê đi khắp ngôi nhà nhỏ. Sách vải handmade, đồ chơi giáo dục an toàn cho bé.",
    intro:
      "Dollhouse quiet book: cả một ngôi nhà búp bê trong cuốn sách vải, để bé dọn phòng, bày tiệc và tự kể chuyện.",
  },
  {
    slug: "lau-dai-co-tich",
    name: "Lâu đài cổ tích",
    house: "/tulip/4d39776d1284bde8165d8cd016d2fab0.webp",
    houseRatio: "560 / 454",
    art: "/tulip/72bab66c6382b283f0a567cae36552ce.svg",
    well: "linear-gradient(160deg, #FFF3E8 0%, #FDE6D8 100%)",
    /** Product-type phrase used in product page titles. */
    label: "Sách vải công chúa",
    seoTitle: "Sách vải công chúa – Quiet book lâu đài cổ tích",
    seoDescription:
      "Sách vải công chúa với lâu đài cổ tích, vương miện và vũ hội. Quiet book handmade bằng nỉ, đồ chơi thông minh cho bé thích nhập vai.",
    intro:
      "Sách vải công chúa: mở cổng lâu đài, chọn vương miện và tự viết tiếp câu chuyện cổ tích của bé.",
  },
  {
    slug: "thoi-trang-bup-be",
    name: "Thời trang búp bê",
    house: "/tulip/144494ab55b81d81a32c91b098d77c7b.webp",
    houseRatio: "560 / 431",
    art: "/tulip/598699b22ac0d092bb9f9ed0bef329e9.svg",
    well: "linear-gradient(160deg, #E9F3FC 0%, #DCEAF8 100%)",
    /** Product-type phrase used in product page titles. */
    label: "Sách vải thời trang",
    seoTitle: "Sách vải thời trang – Busy book thay đồ búp bê",
    seoDescription:
      "Sách vải thời trang cho bé thay đồ búp bê: phối váy, mũ, giày bằng nỉ. Busy book handmade giúp bé khéo tay và sáng tạo.",
    intro:
      "Sách vải thời trang: busy book thay đồ búp bê, phối váy, mũ và giày cho từng dịp.",
  },
  {
    slug: "sach-vai-dat-rieng",
    name: "Sách vải đặt riêng",
    house: "/tulip/df08839111f4e2e7f9b794b5b8de2141.webp",
    houseRatio: "560 / 441",
    art: "/tulip/d76b55894ae6d1f7d4ca88c2f6de9ee1.svg",
    well: "linear-gradient(160deg, #FFF8DE 0%, #FDEFD0 100%)",
    /** Product-type phrase used in product page titles. */
    label: "Sách vải đặt riêng",
    seoTitle: "Sách vải đặt riêng theo tên bé – Quiet book làm riêng",
    seoDescription:
      "Sách vải đặt riêng với tên bé, màu bé thích và nhân vật bé thương. Quiet book handmade làm riêng, món quà ý nghĩa cho mẹ và bé.",
    intro:
      "Sách vải đặt riêng: tên bé, màu bé thích và nhân vật bé thương, làm riêng một cuốn.",
  },
] as const;

export type Category = (typeof CATEGORIES)[number];
export type CategorySlug = Category["slug"];

export const CATEGORY_SLUGS = CATEGORIES.map(({ slug }) => slug) as [
  CategorySlug,
  ...CategorySlug[],
];

export function findCategory(slug: string | null | undefined) {
  return CATEGORIES.find((category) => category.slug === slug);
}

export const BADGES = { new: "Mới", bestseller: "Bán chạy" } as const;
export type BadgeKey = keyof typeof BADGES;

const vnd = new Intl.NumberFormat("vi-VN");

export function formatPrice(product: {
  price: number | null;
  price_is_from: boolean;
}) {
  if (typeof product.price !== "number") return null;
  return `${product.price_is_from ? "Từ " : ""}${vnd.format(product.price)}đ`;
}
