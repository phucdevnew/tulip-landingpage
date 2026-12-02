# Tulip

Website giới thiệu sản phẩm tiếng Việt với Next.js App Router, TypeScript, Biome và Supabase. Giao diện dùng shadcn/ui và Tailwind CSS. Có trang chủ, danh mục, chi tiết theo slug và khu vực quản trị.

## Phát triển với Supabase local

Khởi động Docker Desktop hoặc một runtime tương thích Docker. Sau đó chạy:

```sh
nvm use
npm ci
npm run db:start
npm run db:env
npm run seed:admin
npm run dev
```

Mở `http://localhost:3000`. Đăng nhập tại `/admin/login` bằng `ADMIN_EMAIL` và `ADMIN_PASSWORD` trong `.env.local`. Supabase Studio chạy tại `http://127.0.0.1:54323`. Lệnh `db:start` dùng mạng Docker riêng, tải images và áp dụng migration khi khởi động lần đầu. `db:env` tạo cấu hình loopback và mật khẩu ngẫu nhiên nếu chưa có `.env.local`.

Khi có migration mới, dùng `npx supabase migration up --local`. Chạy `npm run db:stop` để dừng stack và giữ dữ liệu local. Nếu muốn xem bản mẫu mà không chạy Docker, dùng môi trường không đặt hai biến kết nối Supabase. Khi đó website hiển thị dữ liệu minh họa và khóa đăng nhập.

## Supabase hosted cho production

Xem [hướng dẫn triển khai production](docs/DEPLOY.md) để chạy migration hosted, seed admin và deploy Next.js lên Netlify.

Quản trị hỗ trợ đổi thương hiệu, tiêu đề và giới thiệu trang chủ, tạo/sửa/xóa sản phẩm, xuất bản hoặc đưa về nháp, tải ảnh bìa và album tối đa 8 ảnh JPG/PNG/WebP/AVIF, và nhúng video YouTube/Vimeo công khai qua URL. Tổng dung lượng ảnh mới tối đa 4 MB mỗi lần lưu. Ảnh nằm trong bucket công khai và có thể xem khi biết URL, kể cả ảnh gắn với bản nháp. Dữ liệu sản phẩm nháp chỉ admin truy cập được.

## Cấu trúc

- `src/app/` chứa route, layout và metadata theo App Router.
- `src/modules/landing/` chứa trang chủ.
- `src/modules/catalog/` chứa danh mục, chi tiết, media và truy vấn public.
- `src/modules/admin/` chứa màn hình quản trị, kiểm tra quyền và Server Actions.
- `src/components/ui/` chứa các component shadcn/ui dùng chung. Thêm component từ registry bằng `npx shadcn add <component>`.
- `src/lib/` chứa cấu hình dùng chung và Supabase clients. `src/proxy.ts` đồng bộ cookie phiên admin.
- `supabase/migrations/` lưu schema, quyền và Storage policy. `scripts/` chứa lệnh bootstrap tài khoản admin.

## Kiểm tra

```sh
npm run check
npm run typecheck
npm run build
npm start
```

Các trang public render trên server, có canonical và metadata theo nội dung. Trang chi tiết có dữ liệu có cấu trúc `Product`. Sitemap chỉ chứa sản phẩm đã xuất bản, được bật khi có Supabase và site URL HTTPS. Route admin được đánh dấu noindex.
