import type { Metadata } from "next";
import { ProductList } from "@/modules/admin/views";

export const metadata: Metadata = { title: "Sản phẩm" };

export default async function Page({
  searchParams,
}: PageProps<"/admin/products">) {
  return <ProductList page={(await searchParams).page} />;
}
