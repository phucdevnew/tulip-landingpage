import type { Product, SiteContent } from "@/lib/supabase/database";

// Sample content shown when Supabase is not configured, taken from the design.

export const demoSite: SiteContent = {
  id: 1,
  brand: "Tulip Store",
  headline: "Chạm vào tuổi thơ, mở ra thế giới diệu kỳ.",
  intro:
    "Từ những mảnh vải mềm mại, Tulip tạo nên một thế giới đầy sắc màu, nơi đôi tay nhỏ được tự do khám phá, trí tưởng tượng được bay xa và mỗi khoảnh khắc vui chơi đều trở thành một kỷ niệm đáng yêu.",
  contact_email: "xinchao@tulip.vn",
  contact_phone: "0901 234 567",
  contact_address: "25 Trần Phú, Hải Châu, Đà Nẵng",
  updated_at: "2026-12-04",
};

const noSpecs = {
  spec_size: "",
  spec_pages: "",
  spec_material: "",
  spec_age: "",
  spec_care: "",
};

const items: Array<
  Pick<
    Product,
    | "slug"
    | "name"
    | "summary"
    | "description"
    | "category"
    | "price"
    | "price_is_from"
    | "badge"
  > &
    Partial<Product>
> = [
  {
    slug: "ngoi-nha-bup-be-xinh",
    name: "Ngôi nhà búp bê xinh",
    summary: "Dọn phòng, bày tiệc và đưa búp bê đi khắp các căn phòng nhỏ.",
    description:
      "Cả một ngôi nhà búp bê nằm gọn trong cuốn sách vải. Bé đưa búp bê đi qua phòng ngủ, nhà bếp, phòng khách và khu vườn: chọn váy trong tủ, mở tủ lạnh lấy đồ ăn, bày bánh cho bữa tiệc, tắm bong bóng rồi chúc búp bê ngủ ngon. Các mảnh nỉ bám nhẹ lên trang, gỡ ra dán lại bao nhiêu lần cũng được.",
    category: "nha-bup-be",
    price: 380000,
    price_is_from: false,
    badge: "new",
    spec_size: "20 × 20 cm",
    spec_pages: "8 trang (4 trò chơi)",
    spec_material: "Vải nỉ, cotton",
    spec_age: "2 – 6 tuổi",
    spec_care: "Lau nhẹ bằng khăn ẩm, không ngâm nước",
  },
  {
    slug: "mot-ngay-cua-bup-be",
    name: "Một ngày của búp bê",
    summary: "Thay váy, đọc truyện và chúc búp bê ngủ ngon.",
    description:
      "Từ lúc thức dậy đến giờ đi ngủ, bé cùng búp bê trải qua một ngày thật trọn vẹn: chọn váy, ăn sáng, đọc truyện và đắp chăn dưới bầu trời sao.",
    category: "nha-bup-be",
    price: 340000,
    price_is_from: false,
    badge: null,
  },
  {
    slug: "lau-dai-cong-chua",
    name: "Lâu đài công chúa",
    summary: "Mở cổng lâu đài, thắp đèn tháp và đón công chúa trở về.",
    description:
      "Một tòa lâu đài cổ tích bằng nỉ với cổng mở được, những ngọn tháp nhỏ và cờ bay phấp phới. Bé thắp đèn, kéo cầu và đón nàng công chúa trở về nhà.",
    category: "lau-dai-co-tich",
    price: 390000,
    price_is_from: false,
    badge: "bestseller",
  },
  {
    slug: "vu-hoi-trong-lau-dai",
    name: "Vũ hội trong lâu đài",
    summary: "Chọn vương miện, treo đèn chùm và mời hoàng tử khiêu vũ.",
    description:
      "Đêm vũ hội đã đến! Bé chọn vương miện, treo đèn chùm, bày tiệc ngọt và mời hoàng tử cùng công chúa bước vào điệu nhảy đầu tiên.",
    category: "lau-dai-co-tich",
    price: 360000,
    price_is_from: false,
    badge: null,
  },
  {
    slug: "tu-vay-cua-bup-be",
    name: "Tủ váy của búp bê",
    summary: "Phối váy, mũ và giày cho búp bê theo từng dịp.",
    description:
      "Một tủ quần áo nhỏ đầy váy áo, mũ và giày bằng nỉ. Bé tự phối đồ cho búp bê đi chơi, đi tiệc hay đi ngủ.",
    category: "thoi-trang-bup-be",
    price: 320000,
    price_is_from: false,
    badge: "bestseller",
  },
  {
    slug: "tiem-may-ti-hon",
    name: "Tiệm may tí hon",
    summary: "Chọn vải, gắn nơ và hoàn thiện chiếc váy đầu tiên.",
    description:
      "Bé trở thành thợ may tí hon: chọn vải, cắt dáng, gắn nơ và trang trí để hoàn thiện chiếc váy đầu tiên cho búp bê.",
    category: "thoi-trang-bup-be",
    price: 330000,
    price_is_from: false,
    badge: "new",
  },
  {
    slug: "sach-vai-mang-ten-be",
    name: "Sách vải mang tên bé",
    summary: "Tên bé, màu bé thích và nhân vật bé thương, làm riêng một cuốn.",
    description:
      "Mỗi cuốn được làm riêng: tên của bé trên bìa, màu sắc bé yêu thích và những nhân vật bé thương nhất. Một món quà chỉ dành cho một em bé.",
    category: "sach-vai-dat-rieng",
    price: 450000,
    price_is_from: true,
    badge: "bestseller",
  },
  {
    slug: "album-gia-dinh-bang-vai",
    name: "Album gia đình bằng vải",
    summary: "Ba mẹ, ông bà và cả thú cưng, cùng nằm trong một cuốn sách nỉ.",
    description:
      "Cả nhà cùng hiện diện trong một cuốn sách nỉ: ba mẹ, ông bà, anh chị em và cả thú cưng. Bé gọi tên từng người và kể chuyện về gia đình mình.",
    category: "sach-vai-dat-rieng",
    price: 480000,
    price_is_from: true,
    badge: null,
  },
];

export const demoProducts: Product[] = items.map((item) => ({
  ...noSpecs,
  ...item,
  id: item.slug,
  image_path: null,
  image_alt: "",
  gallery_paths: [],
  card_color: null,
  home_position: null,
  video_url: null,
  published: true,
  updated_at: "2026-12-04",
}));

const art = (hash: string) => `/tulip/${hash}`;

export const demoArt: Record<string, Array<{ url: string; alt?: string }>> = {
  "ngoi-nha-bup-be-xinh": [
    { url: art("2d8041ae19f69117e74544be66679f6c.svg") },
    {
      url: art("c943a1dae6e9feb62732ea7f04adcc31.svg"),
      alt: "Trang phòng ngủ và tủ váy của búp bê",
    },
    {
      url: art("eb1fffc6fa9cab50e6c24c9d5a62752f.svg"),
      alt: "Trang nhà bếp và bữa tiệc",
    },
    {
      url: art("922cfaa0b7e1a25ca6bce6f8605ca745.svg"),
      alt: "Trang phòng khách và phòng tắm",
    },
    {
      url: art("7fd8a3e0262975ab8abbbe5060c26580.svg"),
      alt: "Trang khu vườn và giờ đi ngủ",
    },
  ],
  "mot-ngay-cua-bup-be": [{ url: art("9fe9235d31610110bdf5341f30b81b0f.svg") }],
  "lau-dai-cong-chua": [{ url: art("72bab66c6382b283f0a567cae36552ce.svg") }],
  "vu-hoi-trong-lau-dai": [
    { url: art("cc6415b66501c81fd0fd984279354ec2.svg") },
  ],
  "tu-vay-cua-bup-be": [{ url: art("598699b22ac0d092bb9f9ed0bef329e9.svg") }],
  "tiem-may-ti-hon": [{ url: art("505aaabf63d49c361c302f40f747ca9b.svg") }],
  "sach-vai-mang-ten-be": [
    { url: art("d76b55894ae6d1f7d4ca88c2f6de9ee1.svg") },
  ],
  "album-gia-dinh-bang-vai": [
    { url: art("318a67b8b4515d32623d120bd3c2f555.svg") },
  ],
};
