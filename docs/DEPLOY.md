# Triển khai Tulip lên Netlify và Supabase

Netlify chạy Next.js và các Server Actions qua adapter OpenNext. Supabase hosted cung cấp Postgres, Auth và Storage cho production. Máy dev tiếp tục dùng Supabase local qua Docker. [Next.js trên Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)

**Thứ tự lần đầu:** kiểm tra source → chạy migration production → tạo admin → deploy Next.js → kiểm tra trên domain thật.

## 1. Chuẩn bị source và tài khoản

- Có quyền truy cập GitHub, Netlify và project Supabase hosted. Project ref dự kiến của Tulip là `lofhspldntcmafwvlrhs`. Xác nhận ref trên Dashboard nếu bạn đổi project.
- Repo dùng Node.js 22, npm và Supabase CLI v3 từ lockfile. Chạy các lệnh từ thư mục gốc của repo. Nếu đã có `.env.local` trỏ về Supabase local, giữ stack Docker chạy trong lúc build vì các trang public đọc DB khi prerender.
- Chuẩn bị GitHub repo chứa source, lockfile và toàn bộ `supabase/migrations/`. Các file env thật chỉ lưu trên máy hoặc trong cấu hình dịch vụ.

```sh
nvm use
npm ci
npm run check
npm run typecheck
npm run build
```

Netlify Free có 300 credits/tháng. Deploy production dùng 15 credits mỗi lần, còn băng thông, request và compute dùng chung phần quota còn lại. [Cách tính credits của Netlify](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/)

## 2. Chạy migration trên Supabase hosted

Trong Supabase Dashboard, kiểm tra project production đang hoạt động. Trong **Authentication**, tắt **Allow new users to sign up** vì Tulip cấp trước tài khoản admin.

Đăng nhập CLI, liên kết project và xem thay đổi dự kiến:

```sh
npx supabase login
npx supabase link --project-ref lofhspldntcmafwvlrhs
npx supabase migration list --remote
npx supabase db push --dry-run --remote
```

Nếu DB còn trống, dry run sẽ liệt kê hai migration theo thứ tự:

1. [202612020001_catalog.sql](../supabase/migrations/202612020001_catalog.sql) tạo bảng catalog, chính sách RLS và bucket `product-images`.
2. [202612020002_product_gallery.sql](../supabase/migrations/202612020002_product_gallery.sql) thêm album ảnh vào sản phẩm.

Khi đúng project và danh sách migration đúng dự kiến, chạy lệnh áp dụng rồi kiểm tra lại lịch sử:

```sh
npx supabase db push --remote
npx supabase migration list --remote
```

CLI v3 dùng `--remote` để chọn project hosted. Nếu bạn từng chạy SQL thủ công trên project này, hãy kiểm tra schema và migration history trước khi push. SQL Editor thay đổi schema mà không ghi lịch sử migration CLI. [Hướng dẫn migration](https://supabase.com/docs/guides/deployment/database-migrations) · [Supabase CLI v3](https://supabase.com/docs/guides/local-development/cli/migrating-to-v3)

## 3. Tạo tài khoản admin production

Tạo `.env.seed.production` ở thư mục gốc. Điền secret key của project hosted và thông tin tài khoản riêng. Mật khẩu cần ít nhất 12 ký tự.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://lofhspldntcmafwvlrhs.supabase.co
SUPABASE_SECRET_KEY=<secret-key-production>
ADMIN_EMAIL=<email-admin-production>
ADMIN_PASSWORD=<mat-khau-production>
```

Chạy lệnh sau trên máy của bạn. `env -u` gỡ các biến trùng tên đã export trong shell để lệnh đọc đúng file production.

```sh
env -u NEXT_PUBLIC_SUPABASE_URL -u SUPABASE_SECRET_KEY \
  -u ADMIN_EMAIL -u ADMIN_PASSWORD \
  node --env-file=.env.seed.production --experimental-strip-types scripts/seed-admin.ts
```

Khi thấy `Admin account is ready.`, tài khoản đã được tạo và gán quyền. Có thể chạy lại nếu bước gán quyền lỗi. Chạy lại giữ nguyên mật khẩu đã thiết lập. File seed được Git ignore. Giữ secret key và mật khẩu trong môi trường chạy seed.

## 4. Deploy Next.js lên Netlify

1. Push source lên GitHub. Trong Netlify, chọn **Add new project → Import an existing project**, kết nối GitHub rồi chọn repo và nhánh production.
2. Giữ base directory là thư mục gốc của repo. [netlify.toml](../netlify.toml) đặt build command là `npm run build` và publish directory là `.next`. Netlify đọc Node.js 22 từ [.nvmrc](../.nvmrc) và tự cấu hình adapter Next.js.
3. Thêm ba biến dưới đây trong phần **Environment variables**, với giá trị cho **Production**. Để chúng có hiệu lực ở cả build và runtime. Dùng publishable key của project Supabase đã chạy migration.
4. Bấm **Deploy**. Kiểm tra URL `*.netlify.app` trước khi gắn domain riêng. Khi muốn gắn domain đã mua, vào **Domain management → Add a domain → Add a domain you already own**, rồi đặt DNS theo hướng dẫn Netlify. Đổi `SITE_URL` sang domain chính và redeploy.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://lofhspldntcmafwvlrhs.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key-production>
SITE_URL=https://<domain-chinh-cua-website>
```

`SITE_URL` là origin HTTPS, ví dụ `https://tulip.example.com` hoặc URL production `https://ten-site.netlify.app`. Chỉ ba biến trên cần có trên Netlify. Nếu dùng Deploy Preview, cấu hình Supabase riêng và để trống `SITE_URL` để preview ở chế độ noindex. [Deploy từ Git](https://docs.netlify.com/start/quickstarts/deploy-from-repository/) · [Biến môi trường](https://docs.netlify.com/build/environment-variables/get-started/) · [Gắn domain](https://docs.netlify.com/manage/domains/manage-domains/assign-a-domain-to-your-site-app/)

## 5. Kiểm tra sau khi deploy

- [ ] Mở `/` và `/products` trên domain production.
- [ ] Mở `/admin` trong cửa sổ ẩn danh và xác nhận khách được chuyển tới trang đăng nhập.
- [ ] Đăng nhập bằng tài khoản production. Tạo một bản nháp và xác nhận URL sản phẩm trả 404 với khách.
- [ ] Thêm ảnh, xuất bản sản phẩm và xác nhận danh mục, trang chi tiết và slider đều hiển thị. Tổng dung lượng ảnh mới tối đa 4 MB mỗi lần lưu.
- [ ] Mở **Network** trong trình duyệt, tải lại trang sản phẩm và kiểm tra request `/_next/image` trả ảnh. Netlify chuyển request này sang Image CDN. Danh mục, ảnh chính và thumbnail dùng `next/image` với kích cỡ riêng. File gốc vẫn nằm trong Supabase Storage. [Netlify Image CDN](https://docs.netlify.com/build/image-cdn/overview/)
- [ ] Mở `/robots.txt` và `/sitemap.xml`. Sitemap phải dùng domain chính, có sản phẩm đã xuất bản và loại trang admin.

Ba sản phẩm mẫu và 24 ảnh demo nằm trong Supabase local. Migration tạo schema và bucket production. Để có nội dung khi mở bán, tạo sản phẩm thật và tải ảnh trong trang admin production.

## Những lần phát hành tiếp theo

Nếu có thay đổi DB, tạo migration mới trong `supabase/migrations/` và chạy `npx supabase migration up` trên local để kiểm thử. Với thay đổi bổ sung cột hoặc bảng tương thích ngược, dry run và áp dụng migration hosted trước khi deploy app cần schema mới. Nếu Netlify tự deploy khi push nhánh production, áp dụng migration trước khi merge. Với thay đổi xóa hoặc đổi tên dữ liệu đang dùng, tách thành các lần phát hành để phiên bản cũ và mới đều chạy được khi chuyển tiếp.

| Hiện tượng                                         | Kiểm tra                                                                                                                                                                                                          |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build lỗi tải catalog hoặc Data API trả `PGRST205` | Kiểm tra URL, publishable key và `npx supabase migration list --remote` trên đúng project.                                                                                                                        |
| Đăng nhập admin không thành công                   | Kiểm tra đã seed vào project hosted và Netlify đang dùng cùng URL Supabase ở runtime.                                                                                                                             |
| Sitemap trống hoặc sai domain                      | Kiểm tra `SITE_URL` HTTPS ở môi trường Production, sau đó redeploy.                                                                                                                                               |
| Ảnh trả lỗi trên Netlify                           | Kiểm tra `NEXT_PUBLIC_SUPABASE_URL` lúc build và xác nhận ảnh gốc truy cập được trong bucket `product-images`. [Netlify Image CDN](https://docs.netlify.com/build/image-cdn/overview/)                            |
| Upload báo 413                                     | Nén ảnh hoặc chia nhiều lần lưu. Netlify Functions có giới hạn hiệu dụng khoảng 4,5 MB cho request nhị phân. [Giới hạn Netlify Functions](https://docs.netlify.com/build/functions/configuration/#default-values) |
