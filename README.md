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

Giao diện public theo thiết kế minh họa "Tulip — Website sách vải": trang chủ (`/`), danh sách có lọc theo chủ đề, tìm kiếm không dấu, sắp xếp theo giá và phân trang (`/products`), chi tiết sản phẩm (`/products/[slug]`) và câu chuyện thương hiệu (`/about`). Từ 1200px trở xuống trang chủ chuyển sang bố cục mobile với các dải tranh xếp chồng. Website chỉ giới thiệu sản phẩm, không có giỏ hàng; khách liên hệ qua thông tin ở chân trang.

Quản trị (`/admin`) chia thành các mục Tổng quan (số liệu sản phẩm, 4 vị trí ở trang chủ, sản phẩm vừa cập nhật), Sản phẩm, Trang chủ và Liên hệ. Quản trị hỗ trợ đổi thương hiệu, tiêu đề, giới thiệu và thông tin liên hệ (email, điện thoại, địa chỉ; mục để trống sẽ ẩn khỏi chân trang), tạo/sửa/xóa sản phẩm kèm chủ đề, giá (có tùy chọn "Từ …"), nhãn Mới/Bán chạy (hiện thành cột trong danh sách quản trị), vị trí 1–4 ở mục sản phẩm nổi bật trên trang chủ (khi chưa chọn sản phẩm nào, trang chủ tự lấy sản phẩm mới nhất của từng chủ đề), màu nền card và thông số (kích thước, số trang, chất liệu, độ tuổi, bảo quản), xuất bản hoặc đưa về nháp, tải tối đa 9 ảnh JPG/PNG/WebP/AVIF và chọn một ảnh làm ảnh chính (hiện trên card, đứng đầu album), và nhúng video YouTube/Vimeo công khai qua URL. Tổng dung lượng ảnh mới tối đa 4 MB mỗi lần lưu. Ảnh nằm trong bucket công khai và có thể xem khi biết URL, kể cả ảnh gắn với bản nháp. Dữ liệu sản phẩm nháp chỉ admin truy cập được.

## Cấu trúc

- `src/app/` chứa route, layout và metadata theo App Router.
- `src/modules/landing/` chứa trang chủ, `src/modules/about/` chứa trang câu chuyện.
- `src/modules/catalog/` chứa danh mục, chi tiết, chủ đề (`categories.ts`), dữ liệu mẫu (`demo.ts`), media và truy vấn public.
- `src/modules/site/` chứa header, footer, font và lớp trang trí. `decor-markup.ts` là markup tĩnh (nền thế giới, sinh vật chuyển động, mây) trích từ bản thiết kế; ảnh tương ứng nằm trong `public/tulip/`.
- `src/app/(public)/tulip.css` chứa toàn bộ style public, gói trong lớp `.tl` để không ảnh hưởng trang quản trị.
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
