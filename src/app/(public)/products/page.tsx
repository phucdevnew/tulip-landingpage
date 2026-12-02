import type { Metadata } from "next";
import { Catalog } from "@/modules/catalog/list-view";

export const metadata: Metadata = {
  title: "Sản phẩm",
  description: "Khám phá danh mục sản phẩm và xem thông tin chi tiết.",
  alternates: { canonical: "/products" },
};

export default Catalog;
