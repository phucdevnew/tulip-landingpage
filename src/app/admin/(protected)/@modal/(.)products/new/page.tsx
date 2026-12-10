import { RouteModal } from "@/modules/admin/route-modal";
import { ProductEditor } from "@/modules/admin/views";

// Opened from inside the admin: the form shows in a modal over the page.
export default function Page() {
  return (
    <RouteModal title="Thêm sản phẩm">
      <ProductEditor inModal />
    </RouteModal>
  );
}
