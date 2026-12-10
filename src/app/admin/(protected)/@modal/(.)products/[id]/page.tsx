import { RouteModal } from "@/modules/admin/route-modal";
import { loadProduct, ProductEditor } from "@/modules/admin/views";

// Opened from inside the admin: the form shows in a modal over the page.
export default async function Page({
  params,
}: PageProps<"/admin/products/[id]">) {
  const product = await loadProduct((await params).id);
  return (
    <RouteModal title="Sửa sản phẩm" description={product.name}>
      <ProductEditor product={product} inModal />
    </RouteModal>
  );
}
