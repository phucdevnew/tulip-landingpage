import type { Metadata } from "next";
import { ContactSettings } from "@/modules/admin/views";

export const metadata: Metadata = { title: "Liên hệ" };

export default function Page() {
  return <ContactSettings />;
}
