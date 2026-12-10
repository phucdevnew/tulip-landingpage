import { ArrowLeft, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { supabaseConfig } from "@/lib/supabase/config";
import type { Product } from "@/lib/supabase/database";
import { BADGES, CATEGORIES, formatPrice } from "@/modules/catalog/categories";
import {
  HOME_SLOTS,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_PRODUCT_PHOTOS,
} from "@/modules/catalog/media";
import { productPhotos } from "@/modules/catalog/queries";
import { ActionForm } from "./action-form";
import {
  deleteProduct,
  saveContact,
  saveContent,
  saveHomeSlots,
  saveProduct,
  signIn,
} from "./actions";
import { requireAdmin } from "./auth";
import { CardColorField, PhotoPicker } from "./product-fields";
import { PageHead } from "./shell";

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

const updatedAt = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

function Empty() {
  return <span className="text-muted-foreground">–</span>;
}

function StatusBadge({ published }: { published: boolean }) {
  return (
    <Badge variant={published ? "secondary" : "outline"}>
      {published ? "Đã xuất bản" : "Bản nháp"}
    </Badge>
  );
}

const addProduct = (
  <Button asChild>
    <Link href="/admin/products/new">
      <Plus aria-hidden="true" />
      Thêm sản phẩm
    </Link>
  </Button>
);

export async function Overview() {
  const db = await requireAdmin();
  const count = () =>
    db.from("products").select("id", { count: "exact", head: true });
  const [total, published, unpriced, catalog, recent] = await Promise.all([
    count(),
    count().eq("published", true),
    count().is("price", null),
    db
      .from("products")
      .select("id,name,published,home_position")
      .order("name")
      .limit(500),
    db
      .from("products")
      .select("id,name,published,updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);
  if (
    total.error ||
    published.error ||
    unpriced.error ||
    catalog.error ||
    recent.error
  )
    throw new Error("Could not load the overview.");
  const all = total.count ?? 0;
  const live = published.count ?? 0;
  const stats = [
    { label: "Tổng sản phẩm", value: all, href: "/admin/products" },
    { label: "Đã xuất bản", value: live, href: "/admin/products" },
    { label: "Bản nháp", value: all - live, href: "/admin/products" },
    {
      label: "Chưa có giá",
      value: unpriced.count ?? 0,
      href: "/admin/products",
    },
  ];
  const slots = Array.from({ length: HOME_SLOTS }, (_, index) => index + 1);

  return (
    <>
      <PageHead
        title="Tổng quan"
        description="Tình hình sản phẩm và những gì đang hiện trên trang chủ."
        action={addProduct}
      />
      <ul className="admin-stats" aria-label="Số liệu sản phẩm">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link href={stat.href} className="admin-stat">
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </Link>
          </li>
        ))}
      </ul>
      <div className="admin-grid">
        <Card>
          <CardHeader>
            <h2>Sản phẩm nổi bật ở trang chủ</h2>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {catalog.data.some((product) => product.home_position)
                ? "Trang chủ chỉ hiện các sản phẩm đã xuất bản được đặt ở đây, theo thứ tự vị trí."
                : "Chưa chọn sản phẩm nào, trang chủ đang tự lấy sản phẩm mới nhất của từng chủ đề."}
            </p>
            <ActionForm action={saveHomeSlots} label="Lưu sản phẩm nổi bật">
              <ol className="admin-slots">
                {slots.map((slot) => {
                  const current = catalog.data.find(
                    (item) => item.home_position === slot,
                  );
                  return (
                    <li key={slot}>
                      <label
                        htmlFor={`slot-${slot}`}
                        className="admin-slot-field"
                      >
                        <span className="admin-slot-no" aria-hidden="true">
                          {slot}
                        </span>
                        <span className="sr-only">Vị trí {slot}</span>
                        <NativeSelect
                          id={`slot-${slot}`}
                          name={`slot_${slot}`}
                          defaultValue={current?.id ?? ""}
                        >
                          <option value="">Trống</option>
                          {catalog.data.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.published
                                ? product.name
                                : `${product.name} (bản nháp)`}
                            </option>
                          ))}
                        </NativeSelect>
                      </label>
                      {current && !current.published && (
                        <Badge variant="outline">Bản nháp, chưa hiện</Badge>
                      )}
                    </li>
                  );
                })}
              </ol>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="bar">
              <h2>Vừa cập nhật</h2>
              <Link href="/admin/products" className="text-sm">
                Xem tất cả
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recent.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Chưa có sản phẩm nào.
              </p>
            ) : (
              <ul className="admin-recent">
                {recent.data.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="admin-recent-name"
                    >
                      {product.name}
                    </Link>
                    <small>
                      {updatedAt.format(new Date(product.updated_at))}
                    </small>
                    <StatusBadge published={product.published} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export async function ProductList({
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
  const products = await db
    .from("products")
    .select("id,name,published,badge,home_position,price,price_is_from")
    .order("updated_at", { ascending: false })
    .order("id")
    .range(start, start + pageSize);
  if (products.error) throw new Error("Could not load the products.");

  return (
    <>
      <PageHead
        title="Sản phẩm"
        description="Thêm, sửa, xuất bản và chọn sản phẩm hiện ở trang chủ."
        action={addProduct}
      />
      <Card>
        <CardContent>
          {!products.data.length && <p>Không có sản phẩm ở trang này.</p>}
          {products.data.length > 0 && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Tên</th>
                    <th scope="col" className="text-right">
                      Giá
                    </th>
                    <th scope="col">Nhãn</th>
                    <th scope="col">Trang chủ</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col">
                      <span className="sr-only">Thao tác</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.data.slice(0, pageSize).map((product) => (
                    <tr key={product.id}>
                      <td>
                        <Link href={`/admin/products/${product.id}`}>
                          {product.name}
                        </Link>
                      </td>
                      <td className="text-right tabular-nums">
                        {formatPrice(product) ?? <Empty />}
                      </td>
                      <td>
                        {product.badge ? (
                          <Badge
                            className={
                              product.badge === "bestseller"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-pink-100 text-pink-900"
                            }
                          >
                            {BADGES[product.badge]}
                          </Badge>
                        ) : (
                          <Empty />
                        )}
                      </td>
                      <td>
                        {product.home_position ? (
                          <Badge className="bg-sky-100 text-sky-900">
                            Vị trí {product.home_position}
                          </Badge>
                        ) : (
                          <Empty />
                        )}
                      </td>
                      <td>
                        <StatusBadge published={product.published} />
                      </td>
                      <td>
                        <Button asChild variant="outline" size="sm">
                          <Link
                            href={`/admin/products/${product.id}`}
                            aria-label={`Sửa ${product.name}`}
                          >
                            <Pencil aria-hidden="true" />
                            Sửa
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(page > 1 || products.data.length > pageSize) && (
            <nav aria-label="Phân trang sản phẩm" className="bar mt-4">
              {page > 1 && (
                <Link href={`/admin/products?page=${page - 1}`}>
                  Trang trước
                </Link>
              )}
              <span>Trang {page}</span>
              {products.data.length > pageSize && (
                <Link href={`/admin/products?page=${page + 1}`}>Trang sau</Link>
              )}
            </nav>
          )}
        </CardContent>
      </Card>
    </>
  );
}

async function loadSite() {
  const db = await requireAdmin();
  const { data, error } = await db
    .from("site_content")
    .select("*")
    .eq("id", 1)
    .single();
  if (error) throw new Error("Could not load the site content.");
  return data;
}

export async function ContentSettings() {
  const content = await loadSite();
  return (
    <>
      <PageHead
        title="Trang chủ"
        description="Tên thương hiệu và phần giới thiệu ở đầu trang chủ."
      />
      <Card className="admin-form-card">
        <CardContent>
          <ActionForm action={saveContent} label="Lưu trang chủ">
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
                maxLength={300}
                rows={5}
                defaultValue={content.intro}
              />
            </label>
          </ActionForm>
        </CardContent>
      </Card>
    </>
  );
}

export async function ContactSettings() {
  const content = await loadSite();
  return (
    <>
      <PageHead
        title="Liên hệ"
        description="Thông tin liên hệ hiện ở chân trang. Mục nào để trống sẽ được ẩn."
      />
      <Card className="admin-form-card">
        <CardContent>
          <ActionForm action={saveContact} label="Lưu liên hệ">
            <label htmlFor="contact-email">
              Email liên hệ
              <Input
                id="contact-email"
                type="email"
                name="contact_email"
                maxLength={254}
                defaultValue={content.contact_email}
              />
            </label>
            <label htmlFor="contact-phone">
              Số điện thoại
              <Input
                id="contact-phone"
                type="tel"
                name="contact_phone"
                maxLength={40}
                defaultValue={content.contact_phone}
              />
            </label>
            <label htmlFor="contact-address">
              Địa chỉ
              <Input
                id="contact-address"
                name="contact_address"
                maxLength={200}
                defaultValue={content.contact_address}
              />
            </label>
          </ActionForm>
        </CardContent>
      </Card>
    </>
  );
}

/** Loads a product for the editor; a missing or malformed id is a 404. */
export async function loadProduct(id: string) {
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
  return data;
}

export async function EditProduct({ id }: { id: string }) {
  return <ProductEditor product={await loadProduct(id)} />;
}

const SPEC_FIELDS = [
  {
    name: "spec_size",
    label: "Kích thước",
    max: 80,
    placeholder: "20 × 20 cm",
  },
  {
    name: "spec_pages",
    label: "Số trang",
    max: 80,
    placeholder: "8 trang (4 trò chơi)",
  },
  {
    name: "spec_material",
    label: "Chất liệu",
    max: 80,
    placeholder: "Vải nỉ, cotton",
  },
  {
    name: "spec_age",
    label: "Độ tuổi phù hợp",
    max: 80,
    placeholder: "2 – 6 tuổi",
  },
  {
    name: "spec_care",
    label: "Bảo quản",
    max: 160,
    placeholder: "Lau nhẹ bằng khăn ẩm, không ngâm nước",
  },
] as const;

/**
 * The product form. As a page it has its own back link and title; inside the
 * modal (`inModal`) the dialog supplies the title and close button.
 */
export function ProductEditor({
  product,
  inModal = false,
}: {
  product?: Product;
  inModal?: boolean;
}) {
  return (
    <div className="admin-editor">
      {!inModal && (
        <>
          <Link href="/admin/products" className="admin-back">
            <ArrowLeft aria-hidden="true" size={16} />
            Danh sách sản phẩm
          </Link>
          <PageHead
            title={product ? "Sửa sản phẩm" : "Thêm sản phẩm"}
            description={product?.name}
          />
        </>
      )}
      <Card>
        <CardContent>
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
                Dùng chữ thường, số và dấu gạch ngang. Đổi slug sẽ đổi URL sản
                phẩm.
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
            <label htmlFor="category">
              Chủ đề
              <NativeSelect
                id="category"
                name="category"
                defaultValue={product?.category ?? ""}
              >
                <option value="">Chưa chọn</option>
                {CATEGORIES.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </NativeSelect>
            </label>
            <label htmlFor="price">
              Giá (đồng)
              <Input
                id="price"
                name="price"
                inputMode="numeric"
                maxLength={16}
                placeholder="380000"
                aria-describedby="price-help"
                defaultValue={product?.price ?? ""}
              />
              <small id="price-help">
                Để trống nếu chưa muốn hiển thị giá.
              </small>
            </label>
            <label className="checkbox" htmlFor="price-is-from">
              <Checkbox
                id="price-is-from"
                name="price_is_from"
                defaultChecked={product?.price_is_from}
              />{" "}
              Giá khởi điểm (hiển thị “Từ …”)
            </label>
            <label htmlFor="badge">
              Nhãn
              <NativeSelect
                id="badge"
                name="badge"
                defaultValue={product?.badge ?? ""}
              >
                <option value="">Không có</option>
                {Object.entries(BADGES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </label>
            <label htmlFor="home-position">
              Hiển thị ở trang chủ
              <NativeSelect
                id="home-position"
                name="home_position"
                aria-describedby="home-position-help"
                defaultValue={product?.home_position ?? ""}
              >
                <option value="">Không hiển thị</option>
                {Array.from(
                  { length: HOME_SLOTS },
                  (_, index) => index + 1,
                ).map((slot) => (
                  <option key={slot} value={slot}>
                    Vị trí {slot}
                  </option>
                ))}
              </NativeSelect>
              <small id="home-position-help">
                Mục “Mỗi món quà nhỏ, một câu chuyện riêng” chỉ hiện các sản
                phẩm đã xuất bản được chọn vị trí. Chọn vị trí đang có sản phẩm
                khác sẽ thay sản phẩm đó. Khi chưa chọn sản phẩm nào, trang chủ
                tự lấy sản phẩm mới nhất của từng chủ đề.
              </small>
            </label>
            <CardColorField initial={product?.card_color ?? null} />
            <fieldset className="w-full space-y-3">
              <legend className="mb-2 font-semibold">Thông tin sản phẩm</legend>
              {SPEC_FIELDS.map((field) => (
                <label key={field.name} htmlFor={field.name}>
                  {field.label}
                  <Input
                    id={field.name}
                    name={field.name}
                    maxLength={field.max}
                    placeholder={field.placeholder}
                    defaultValue={product?.[field.name]}
                  />
                </label>
              ))}
            </fieldset>
            <PhotoPicker
              saved={product ? productPhotos(product) : []}
              main={product?.image_path ?? null}
              max={MAX_PRODUCT_PHOTOS}
            />
            <label htmlFor="image-alt">
              Mô tả ảnh chính
              <Input
                id="image-alt"
                name="image_alt"
                maxLength={180}
                aria-describedby="image-alt-help"
                defaultValue={product?.image_alt}
              />
              <small id="image-alt-help">
                Dành cho trình đọc màn hình. Cập nhật lại khi đổi ảnh chính; để
                trống sẽ dùng tên sản phẩm.
              </small>
            </label>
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
        </CardContent>
      </Card>
      {product && (
        <Card className="admin-danger">
          <CardHeader>
            <h2>Xóa sản phẩm</h2>
          </CardHeader>
          <CardContent>
            <ActionForm
              action={deleteProduct.bind(null, product.id, product.updated_at)}
              label="Xóa sản phẩm"
              danger
            >
              <label className="checkbox" htmlFor="confirm-delete">
                <Checkbox id="confirm-delete" name="confirm" required /> Xác
                nhận xóa vĩnh viễn
              </label>
            </ActionForm>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
