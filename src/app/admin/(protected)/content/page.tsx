import type { Metadata } from "next";
import { ContentSettings } from "@/modules/admin/views";

export const metadata: Metadata = { title: "Trang chủ" };

export default function Page() {
  return <ContentSettings />;
}
