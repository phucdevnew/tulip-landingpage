import { ProductGrid } from "./product-card";
import { getProducts } from "./queries";

export async function Catalog() {
  const products = await getProducts();
  return (
    <section className="section">
      <h1>Sản phẩm</h1>
      <ProductGrid products={products} />
    </section>
  );
}
