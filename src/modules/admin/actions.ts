"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";
import { CATEGORY_SLUGS } from "@/modules/catalog/categories";
import {
  HOME_SLOTS,
  IMAGE_BUCKET,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_PRODUCT_PHOTOS,
  videoEmbed,
} from "@/modules/catalog/media";
import { CATALOG_TAG, SITE_TAG } from "@/modules/catalog/queries";
import { requireAdmin } from "./auth";

/** `redirectTo`: where the form sends the admin after showing `success`. */
type FormState = { error?: string; success?: string; redirectTo?: string };
const text = (max: number) => z.string().trim().min(1).max(max);
const loginFields = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(256),
});
const optional = (max: number) => z.string().trim().max(max);
const contentFields = z.object({
  brand: text(80),
  headline: text(120),
  intro: text(300),
});
const contactFields = z.object({
  contact_email: optional(254).pipe(z.union([z.literal(""), z.email()])),
  contact_phone: optional(40),
  contact_address: optional(200),
});
const productFields = z.object({
  slug: text(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: text(120),
  summary: text(160),
  description: text(10000),
  image_alt: z.string().trim().max(180),
  video_url: z.string().trim().max(500),
  category: z
    .union([z.literal(""), z.enum(CATEGORY_SLUGS)])
    .transform((value) => value || null),
  // Accepts "380000", "380.000" or "380.000đ"; empty means no price shown.
  price: z
    .string()
    .trim()
    .transform((value) => value.replace(/[.,\s]|đ$/gi, ""))
    .pipe(z.union([z.literal(""), z.string().regex(/^\d{1,10}$/)]))
    .transform((value) => (value ? Number(value) : null))
    .refine((value) => value === null || value <= 1_000_000_000),
  badge: z
    .union([z.literal(""), z.enum(["new", "bestseller"])])
    .transform((value) => value || null),
  card_color: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.union([z.literal(""), z.string().regex(/^#[0-9a-f]{6}$/)]))
    .transform((value) => value || null),
  home_position: z
    .string()
    .regex(new RegExp(`^[1-${HOME_SLOTS}]?$`))
    .transform((value) => (value ? Number(value) : null)),
  spec_size: optional(80),
  spec_pages: optional(80),
  spec_material: optional(80),
  spec_age: optional(80),
  spec_care: optional(160),
});
const imageTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const db = await sessionClient();
  if (!db) return { error: "Cần cấu hình Supabase trước khi đăng nhập." };
  const parsed = loginFields.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  const denied = { error: "Email, mật khẩu hoặc quyền quản trị không hợp lệ." };
  if (!parsed.success) return denied;
  const { data, error } = await db.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return denied;
  const { data: admin } = await db
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await db.auth.signOut({ scope: "local" });
    return denied;
  }
  redirect("/admin");
}

export async function signOut() {
  const db = await sessionClient();
  await db?.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

async function updateSite(
  values: z.infer<typeof contentFields> | z.infer<typeof contactFields>,
) {
  const db = await requireAdmin();
  const { data, error } = await db
    .from("site_content")
    .update(values)
    .eq("id", 1)
    .select("id")
    .maybeSingle();
  if (error || !data) return false;
  updateTag(SITE_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return true;
}

export async function saveContent(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const fields = contentFields.safeParse(Object.fromEntries(form));
  if (!fields.success) return { error: "Kiểm tra lại nội dung trang chủ." };
  return (await updateSite(fields.data))
    ? { success: "Đã lưu nội dung trang chủ." }
    : { error: "Không thể lưu nội dung trang chủ." };
}

export async function saveContact(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const fields = contactFields.safeParse(Object.fromEntries(form));
  if (!fields.success) return { error: "Kiểm tra lại email liên hệ." };
  return (await updateSite(fields.data))
    ? { success: "Đã lưu thông tin liên hệ." }
    : { error: "Không thể lưu thông tin liên hệ." };
}

/** Sets which product sits in each homepage slot (`slot_1`…`slot_N`, "" = empty). */
export async function saveHomeSlots(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const db = await requireAdmin();
  const picks: (string | null)[] = [];
  for (let slot = 1; slot <= HOME_SLOTS; slot++) {
    const value = form.get(`slot_${slot}`);
    if (value === null || value === "") picks.push(null);
    else if (typeof value === "string" && z.uuid().safeParse(value).success)
      picks.push(value);
    else return { error: "Lựa chọn không hợp lệ. Tải lại trang và thử lại." };
  }
  const chosen = picks.filter((id) => id !== null);
  if (new Set(chosen).size !== chosen.length)
    return { error: "Mỗi sản phẩm chỉ được đặt ở một vị trí." };

  const { data: pinned, error } = await db
    .from("products")
    .select("id,home_position")
    .not("home_position", "is", null);
  if (error) return { error: "Không thể tải vị trí hiện tại." };
  const target = new Map(
    picks.flatMap((id, index) => (id ? [[id, index + 1] as const] : [])),
  );
  // Only touch products whose slot actually changes.
  const changes = new Map<string, number | null>();
  for (const product of pinned) {
    const slot = target.get(product.id) ?? null;
    if (slot !== product.home_position) changes.set(product.id, slot);
  }
  for (const [id, slot] of target) {
    if (!pinned.some((p) => p.id === id && p.home_position === slot))
      changes.set(id, slot);
  }
  if (!changes.size) return { success: "Không có thay đổi." };

  const results = await Promise.all(
    [...changes].map(([id, slot]) =>
      db
        .from("products")
        .update({ home_position: slot })
        .eq("id", id)
        .select("id")
        .maybeSingle(),
    ),
  );
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  if (results.some((result) => result.error || !result.data))
    return {
      error: "Không lưu được hết. Tải lại trang để xem vị trí hiện tại.",
    };
  return { success: "Đã lưu sản phẩm nổi bật." };
}

export async function saveProduct(
  id: string | null,
  revision: string | null,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const db = await requireAdmin();
  if (id && !z.uuid().safeParse(id).success)
    return { error: "Sản phẩm không hợp lệ." };
  const parsed = productFields.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return {
      error:
        "Kiểm tra các trường bắt buộc, slug (chữ thường, số, dấu gạch ngang) và giá (chỉ gồm số).",
    };
  const { video_url, ...fields } = parsed.data;
  const video = video_url ? videoEmbed(video_url) : null;
  if (video_url && !video)
    return { error: "Dùng URL HTTPS của video YouTube hoặc Vimeo công khai." };

  let previousImage: string | null = null;
  let previousGallery: string[] = [];
  if (id) {
    const { data, error } = await db
      .from("products")
      .select("image_path,gallery_paths,updated_at")
      .eq("id", id)
      .maybeSingle();
    if (error || !data || data.updated_at !== revision) {
      return { error: "Sản phẩm đã thay đổi. Tải lại trang trước khi lưu." };
    }
    previousImage = data.image_path;
    previousGallery = data.gallery_paths;
  }
  const saved = [...(previousImage ? [previousImage] : []), ...previousGallery];
  const removedPhotos = new Set(form.getAll("remove_photo"));
  const kept = saved.filter((path) => !removedPhotos.has(path));
  // Keep each file's position in `images` so `main_image=new:<index>` matches.
  const uploads = form
    .getAll("images")
    .flatMap((file, index) =>
      file instanceof File && file.size > 0
        ? [{ file, index, extension: imageTypes.get(file.type) }]
        : [],
    );
  if (kept.length + uploads.length > MAX_PRODUCT_PHOTOS) {
    return { error: `Mỗi sản phẩm có tối đa ${MAX_PRODUCT_PHOTOS} ảnh.` };
  }
  if (
    uploads.reduce((total, { file }) => total + file.size, 0) >
    MAX_IMAGE_UPLOAD_BYTES
  ) {
    return { error: "Tổng dung lượng ảnh mới tối đa 4 MB mỗi lần lưu." };
  }
  if (uploads.some(({ extension }) => !extension)) {
    return { error: "Ảnh phải là JPG, PNG, WebP hoặc AVIF." };
  }

  const storage = db.storage.from(IMAGE_BUCKET);
  const uploaded: string[] = [];
  const uploadedAt = new Map<number, string>();
  for (const { file, index, extension } of uploads) {
    const path = `${crypto.randomUUID()}.${extension}`;
    uploaded.push(path);
    const { error } = await storage.upload(path, file, {
      contentType: file.type,
    });
    if (error) {
      await storage.remove(uploaded);
      return { error: "Không thể tải ảnh lên. Hãy thử lại." };
    }
    uploadedAt.set(index, path);
  }
  const photos = [...kept, ...uploaded];
  const choice = form.get("main_image");
  const chosen =
    typeof choice !== "string"
      ? undefined
      : choice.startsWith("new:")
        ? uploadedAt.get(Number(choice.slice(4)))
        : kept.find((path) => path === choice);
  // Without a valid choice, keep the current main image, else take the first.
  const image =
    chosen ??
    (previousImage && kept.includes(previousImage) ? previousImage : null) ??
    photos[0] ??
    null;
  const gallery = photos.filter((path) => path !== image);
  const values = {
    ...fields,
    price_is_from: form.has("price_is_from"),
    published: form.has("published"),
    image_path: image,
    gallery_paths: gallery,
    video_url: video,
  };
  const query =
    id && revision
      ? db
          .from("products")
          .update(values)
          .eq("id", id)
          .eq("updated_at", revision)
      : db.from("products").insert(values);
  const { data, error } = await query.select("id").maybeSingle();
  if (error || !data) {
    // Clean up only if the database definitely rejected the write or matched no row.
    if (
      uploaded.length &&
      (!error || error.code === "23505" || error.code === "23514")
    )
      await storage.remove(uploaded);
    return {
      error:
        error?.code === "23505"
          ? "Slug đã được dùng."
          : "Không thể lưu. Tải lại trang và thử lại.",
    };
  }

  // One product per homepage slot: the newly saved product takes it over.
  if (fields.home_position !== null) {
    await db
      .from("products")
      .update({ home_position: null })
      .eq("home_position", fields.home_position)
      .neq("id", data.id);
  }

  const retained = new Set([image, ...gallery]);
  const removed = [
    ...(previousImage ? [previousImage] : []),
    ...previousGallery,
  ].filter((path) => !retained.has(path));
  if (removed.length) await storage.remove(removed);
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return {
    success: id ? "Đã lưu sản phẩm." : "Đã thêm sản phẩm.",
    redirectTo: "/admin/products",
  };
}

export async function deleteProduct(
  id: string,
  revision: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const db = await requireAdmin();
  if (!z.uuid().safeParse(id).success || !form.has("confirm"))
    return { error: "Xác nhận trước khi xóa." };
  const { data, error } = await db
    .from("products")
    .delete()
    .eq("id", id)
    .eq("updated_at", revision)
    .select("image_path,gallery_paths")
    .maybeSingle();
  if (error || !data)
    return { error: "Không thể xóa. Tải lại trang và thử lại." };
  const images = data.image_path
    ? [data.image_path, ...data.gallery_paths]
    : data.gallery_paths;
  if (images.length) await db.storage.from(IMAGE_BUCKET).remove(images);
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  // Redirect on the server: re-rendering the deleted product's page first
  // would 404. The list page shows the toast from `?toast=deleted`.
  redirect("/admin/products?toast=deleted");
}
