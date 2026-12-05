"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";
import { CATEGORY_SLUGS } from "@/modules/catalog/categories";
import {
  IMAGE_BUCKET,
  MAX_GALLERY_IMAGES,
  MAX_IMAGE_UPLOAD_BYTES,
  videoEmbed,
} from "@/modules/catalog/media";
import { CATALOG_TAG, SITE_TAG } from "@/modules/catalog/queries";
import { requireAdmin } from "./auth";

type FormState = { error?: string; success?: string };
const text = (max: number) => z.string().trim().min(1).max(max);
const loginFields = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(256),
});
const optional = (max: number) => z.string().trim().max(max);
const siteFields = z.object({
  brand: text(80),
  headline: text(120),
  intro: text(300),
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

export async function saveSite(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const db = await requireAdmin();
  const fields = siteFields.safeParse(Object.fromEntries(form));
  if (!fields.success)
    return { error: "Kiểm tra lại nội dung trang chủ và email liên hệ." };
  const { data, error } = await db
    .from("site_content")
    .update(fields.data)
    .eq("id", 1)
    .select("id")
    .maybeSingle();
  if (error || !data) return { error: "Không thể lưu nội dung trang chủ." };
  updateTag(SITE_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return { success: "Đã lưu nội dung trang chủ." };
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
  let image = form.has("remove_image") ? null : previousImage;
  const removedGallery = new Set(form.getAll("remove_gallery"));
  const gallery = previousGallery.filter((path) => !removedGallery.has(path));
  const imageFile = form.get("image");
  const coverFile =
    imageFile instanceof File && imageFile.size > 0 ? imageFile : null;
  const galleryFiles = form
    .getAll("gallery_images")
    .filter((file): file is File => file instanceof File && file.size > 0);
  if (gallery.length + galleryFiles.length > MAX_GALLERY_IMAGES) {
    return { error: `Mỗi album chứa tối đa ${MAX_GALLERY_IMAGES} ảnh.` };
  }
  if (coverFile && !fields.image_alt) {
    return { error: "Nhập mô tả thay thế cho ảnh bìa." };
  }
  const files = coverFile ? [coverFile, ...galleryFiles] : galleryFiles;
  if (
    files.reduce((total, file) => total + file.size, 0) > MAX_IMAGE_UPLOAD_BYTES
  ) {
    return { error: "Tổng dung lượng ảnh mới tối đa 4 MB mỗi lần lưu." };
  }
  const uploads = files.map((file) => ({
    file,
    extension: imageTypes.get(file.type),
  }));
  if (uploads.some(({ extension }) => !extension)) {
    return { error: "Ảnh phải là JPG, PNG, WebP hoặc AVIF." };
  }

  const storage = db.storage.from(IMAGE_BUCKET);
  const uploaded: string[] = [];
  for (const { file, extension } of uploads) {
    const path = `${crypto.randomUUID()}.${extension}`;
    uploaded.push(path);
    const { error } = await storage.upload(path, file, {
      contentType: file.type,
    });
    if (error) {
      await storage.remove(uploaded);
      return { error: "Không thể tải ảnh lên. Hãy thử lại." };
    }
    if (file === coverFile) image = path;
    else gallery.push(path);
  }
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

  const retained = new Set([image, ...gallery]);
  const removed = [
    ...(previousImage ? [previousImage] : []),
    ...previousGallery,
  ].filter((path) => !retained.has(path));
  if (removed.length) await storage.remove(removed);
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  redirect("/admin");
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
  redirect("/admin");
}
