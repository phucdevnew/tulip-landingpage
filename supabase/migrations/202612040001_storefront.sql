-- Storefront fields for the illustrated Tulip design: theme, price, badge and
-- product specifications on products; contact details and a longer intro on
-- the homepage content.
alter table public.products
  add column category text
    check (category in ('nha-bup-be', 'lau-dai-co-tich', 'thoi-trang-bup-be', 'sach-vai-dat-rieng')),
  add column price integer check (price between 0 and 1000000000),
  add column price_is_from boolean not null default false,
  add column badge text check (badge in ('new', 'bestseller')),
  add column spec_size text not null default '' check (char_length(spec_size) <= 80),
  add column spec_pages text not null default '' check (char_length(spec_pages) <= 80),
  add column spec_material text not null default '' check (char_length(spec_material) <= 80),
  add column spec_age text not null default '' check (char_length(spec_age) <= 80),
  add column spec_care text not null default '' check (char_length(spec_care) <= 160);

alter table public.site_content
  drop constraint site_content_intro_check,
  add constraint site_content_intro_check check (char_length(intro) between 1 and 300),
  add column contact_email text not null default '' check (char_length(contact_email) <= 254),
  add column contact_phone text not null default '' check (char_length(contact_phone) <= 40),
  add column contact_address text not null default '' check (char_length(contact_address) <= 200);

-- Replace the original placeholder copy only if nobody has edited it yet.
update public.site_content
set
  brand = 'Tulip Store',
  headline = 'Chạm vào tuổi thơ, mở ra thế giới diệu kỳ.',
  intro = 'Từ những mảnh vải mềm mại, Tulip tạo nên một thế giới đầy sắc màu, nơi đôi tay nhỏ được tự do khám phá, trí tưởng tượng được bay xa và mỗi khoảnh khắc vui chơi đều trở thành một kỷ niệm đáng yêu.'
where id = 1
  and brand = 'Tulip'
  and headline = 'Khám phá bộ sưu tập Tulip'
  and intro = 'Xem các sản phẩm và tìm hiểu chi tiết trước khi lựa chọn.';
