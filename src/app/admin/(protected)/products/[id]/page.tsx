import { EditProduct } from "@/modules/admin/views";

export default async function Page({
  params,
}: PageProps<"/admin/products/[id]">) {
  return <EditProduct id={(await params).id} />;
}
