import type { Metadata } from "next";
import { Overview } from "@/modules/admin/views";

export const metadata: Metadata = { title: "Tổng quan" };

export default function Page() {
  return <Overview />;
}
