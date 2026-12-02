import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/modules/catalog/product-card";
import { getProducts, getSite } from "@/modules/catalog/queries";

export async function Landing() {
  const [site, products] = await Promise.all([getSite(), getProducts()]);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>{site.headline}</h1>
          <p>{site.intro}</p>
          <Button asChild size="lg" className="min-h-11 px-4">
            <Link href="/products">Xem sản phẩm</Link>
          </Button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="petal" />
        </div>
      </section>
      {products.length > 0 && (
        <section className="section" aria-label="Sản phẩm mới">
          <h2>Sản phẩm mới</h2>
          <ProductGrid products={products.slice(0, 3)} heading="h3" />
        </section>
      )}
    </>
  );
}
