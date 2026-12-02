import { requireAdmin } from "@/modules/admin/auth";
import { ProductEditor } from "@/modules/admin/views";

export default async function Page() {
  await requireAdmin();
  return <ProductEditor />;
}
