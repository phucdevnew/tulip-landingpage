import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabaseConfig } from "@/lib/supabase/config";
import type { Product } from "@/lib/supabase/database";
import {
  MAX_GALLERY_IMAGES,
  MAX_IMAGE_UPLOAD_BYTES,
} from "@/modules/catalog/media";
import { productPhotos } from "@/modules/catalog/queries";
import { ActionForm } from "./action-form";
import {
  deleteProduct,
  saveProduct,
  saveSite,
  signIn,
  signOut,
} from "./actions";
import { requireAdmin } from "./auth";

export function LoginView() {
  return (
    <section className="section narrow">
      <h1>Đăng nhập quản trị</h1>
      {supabaseConfig() ? (
        <ActionForm action={signIn} label="Đăng nhập">
          <label htmlFor="email">
            Email
            <Input
              type="email"
              id="email"
              name="email"
              autoComplete="username"
              maxLength={254}
              required
            />
          </label>
          <label htmlFor="password">
            Mật khẩu
            <Input
              type="password"
              id="password"
              name="password"
              autoComplete="current-password"
              maxLength={256}
              required
            />
          </label>
        </ActionForm>
      ) : (
        <p>Cấu hình Supabase và chạy lệnh seed admin để bật đăng nhập.</p>
      )}
    </section>
  );
}

export async function Dashboard({
  page: requestedPage,
}: {
  page?: string | string[];
}) {
  const db = await requireAdmin();
  const page =
    typeof requestedPage === "string" && /^[1-9][0-9]{0,5}$/.test(requestedPage)
      ? Number(requestedPage)
      : 1;
  const pageSize = 30;
  const start = (page - 1) * pageSize;
  const [site, products] = await Promise.all([
    db.from("site_content").select("*").eq("id", 1).single(),
    db
      .from("products")
      .select("id,name,published")
      .order("updated_at", { ascending: false })
      .order("id")
      .range(start, start + pageSize),
  ]);
  if (site.error || products.error)
    throw new Error("Could not load the dashboard.");
  const content = site.data;

  return (
    <div className="section">
      <div className="bar">
        <h1>Quản trị</h1>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            Đăng xuất
          </Button>
        </form>
      </div>
      <div className="admin-grid">
        <Card>
          <CardHeader>
            <h2>Nội dung trang chủ</h2>
          </CardHeader>
          <CardContent>
            <ActionForm action={saveSite} label="Lưu trang chủ">
              <label htmlFor="brand">
                Tên thương hiệu
                <Input
                  id="brand"
                  name="brand"
                  required
                  maxLength={80}
                  defaultValue={content.brand}
                />
              </label>
              <label htmlFor="headline">
                Tiêu đề
                <Input
                  id="headline"
                  name="headline"
                  required
                  maxLength={120}
                  defaultValue={content.headline}
                />
              </label>
              <label htmlFor="intro">
                Giới thiệu
                <Textarea
                  id="intro"
                  name="intro"
                  required
                  maxLength={160}
                  rows={3}
                  defaultValue={content.intro}
                />
              </label>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="bar">
              <h2>Sản phẩm</h2>
              <Button asChild>
                <Link href="/admin/products/new">Thêm sản phẩm</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {!products.data.length && <p>Không có sản phẩm ở trang này.</p>}
            <ul className="admin-list">
              {products.data.slice(0, pageSize).map((product) => (
                <li key={product.id}>
                  <Link href={`/admin/products/${product.id}`}>
                    {product.name}
                  </Link>
                  <Badge variant={product.published ? "secondary" : "outline"}>
                    {product.published ? "Đã xuất bản" : "Bản nháp"}
                  </Badge>
                </li>
              ))}
            </ul>
            {(page > 1 || products.data.length > pageSize) && (
              <nav aria-label="Phân trang sản phẩm" className="bar">
                {page > 1 && (
                  <Link href={`/admin?page=${page - 1}`}>Trang trước</Link>
                )}
                <span>Trang {page}</span>
                {products.data.length > pageSize && (
                  <Link href={`/admin?page=${page + 1}`}>Trang sau</Link>
                )}
              </nav>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export async function EditProduct({ id }: { id: string }) {
  const db = await requireAdmin();
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    notFound();
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load the product editor.");
  if (!data) notFound();
  return <ProductEditor product={data} />;
}

export function ProductEditor({ product }: { product?: Product }) {
  const gallery = product
    ? productPhotos(product).filter(
        (photo) => photo.path !== product.image_path,
      )
    : [];
  return (
    <section className="section narrow">
      <Link href="/admin">Về trang quản trị</Link>
      <h1>{product ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
      <ActionForm
        action={saveProduct.bind(
          null,
          product?.id ?? null,
          product?.updated_at ?? null,
        )}
        label="Lưu sản phẩm"
        uploadLimitBytes={MAX_IMAGE_UPLOAD_BYTES}
      >
        <label htmlFor="product-name">
          Tên
          <Input
            id="product-name"
            name="name"
            required
            maxLength={120}
            defaultValue={product?.name}
          />
        </label>
        <label htmlFor="slug">
          Slug
          <Input
            id="slug"
            aria-describedby="slug-help"
            name="slug"
            required
            maxLength={80}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            placeholder="ten-san-pham"
            defaultValue={product?.slug}
          />
          <small id="slug-help">
            Dùng chữ thường, số và dấu gạch ngang. Đổi slug sẽ đổi URL sản phẩm.
          </small>
        </label>
        <label htmlFor="summary">
          Tóm tắt
          <Textarea
            id="summary"
            name="summary"
            required
            maxLength={160}
            rows={2}
            defaultValue={product?.summary}
          />
        </label>
        <label htmlFor="description">
          Mô tả
          <Textarea
            id="description"
            name="description"
            required
            maxLength={10000}
            rows={6}
            defaultValue={product?.description}
          />
        </label>
        <label htmlFor="image">
          Ảnh bìa
          <Input
            id="image"
            aria-describedby="image-help"
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/avif"
          />
          <small id="image-help">JPG, PNG, WebP hoặc AVIF.</small>
        </label>
        <label htmlFor="image-alt">
          Mô tả ảnh
          <Input
            id="image-alt"
            name="image_alt"
            maxLength={180}
            defaultValue={product?.image_alt}
          />
        </label>
        {product?.image_path && (
          <label className="checkbox" htmlFor="remove-image">
            <Checkbox id="remove-image" name="remove_image" /> Gỡ ảnh bìa
          </label>
        )}
        <div className="w-full space-y-3">
          <label htmlFor="gallery-images">
            Thêm ảnh vào album
            <Input
              id="gallery-images"
              aria-describedby="gallery-help"
              type="file"
              name="gallery_images"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
            />
            <small id="gallery-help">
              Chọn nhiều ảnh cùng lúc, tối đa {MAX_GALLERY_IMAGES} ảnh trong
              album. Tổng dung lượng ảnh mới, kể cả ảnh bìa, tối đa 4 MB mỗi lần
              lưu.
            </small>
          </label>
          {gallery.length > 0 && (
            <ul
              aria-label="Ảnh trong album"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3"
            >
              {gallery.map((photo, index) => (
                <li key={photo.path} className="space-y-2">
                  <div className="product-photo rounded-lg">
                    <Image src={photo.url} alt={photo.alt} fill sizes="180px" />
                  </div>
                  <label
                    className="checkbox"
                    htmlFor={`remove-gallery-${index}`}
                  >
                    <Checkbox
                      id={`remove-gallery-${index}`}
                      name="remove_gallery"
                      value={photo.path}
                    />
                    Gỡ ảnh {index + 1}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
        <label htmlFor="video-url">
          URL video
          <Input
            id="video-url"
            aria-describedby="video-help"
            type="url"
            name="video_url"
            maxLength={500}
            defaultValue={product?.video_url ?? ""}
          />
          <small id="video-help">
            Hỗ trợ video YouTube và Vimeo công khai.
          </small>
        </label>
        <label className="checkbox" htmlFor="published">
          <Checkbox
            id="published"
            name="published"
            defaultChecked={product?.published}
          />{" "}
          Xuất bản sản phẩm
        </label>
      </ActionForm>
      {product && (
        <section className="section">
          <h2>Xóa sản phẩm</h2>
          <ActionForm
            action={deleteProduct.bind(null, product.id, product.updated_at)}
            label="Xóa sản phẩm"
            danger
          >
            <label className="checkbox" htmlFor="confirm-delete">
              <Checkbox id="confirm-delete" name="confirm" required /> Xác nhận
              xóa vĩnh viễn
            </label>
          </ActionForm>
        </section>
      )}
    </section>
  );
}
