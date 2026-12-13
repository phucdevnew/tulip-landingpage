import type { Metadata } from "next";
import { About } from "@/modules/about/view";
import { getSite } from "@/modules/catalog/queries";
import { openGraphDefaults } from "@/modules/site/seo";

const TITLE = "Câu chuyện Tulip – Sách vải handmade cho bé";
const DESCRIPTION =
  "Tulip cắt ghép thủ công từng cuốn sách vải (quiet book, busy book) để bé gỡ, dán và tự kể chuyện. Đồ chơi giáo dục không màn hình, an toàn cho mẹ và bé.";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/about" },
    openGraph: {
      ...openGraphDefaults(site.brand),
      title: TITLE,
      description: DESCRIPTION,
      url: "/about",
      images: [
        {
          url: "/tulip/about-og.png",
          width: 1733,
          height: 907,
          alt: "Câu chuyện Tulip Store và góc làm sách vải thủ công",
        },
      ],
    },
  };
}

export default About;
