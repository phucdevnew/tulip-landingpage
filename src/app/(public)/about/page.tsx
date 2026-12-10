import type { Metadata } from "next";
import { About } from "@/modules/about/view";

const TITLE = "Câu chuyện Tulip – Sách vải handmade cho bé";
const DESCRIPTION =
  "Tulip cắt ghép thủ công từng cuốn sách vải (quiet book, busy book) để bé gỡ, dán và tự kể chuyện. Đồ chơi giáo dục không màn hình, an toàn cho mẹ và bé.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/about" },
};

export default About;
