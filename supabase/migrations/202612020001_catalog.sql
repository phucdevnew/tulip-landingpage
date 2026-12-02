create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;
grant all on public.admins to service_role;
create policy "Admins read own membership" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create function public.is_catalog_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_catalog_admin() from public;
grant execute on function public.is_catalog_admin() to authenticated;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name text not null check (char_length(name) between 1 and 120),
  summary text not null check (char_length(summary) between 1 and 160),
  description text not null check (char_length(description) between 1 and 10000),
  image_path text,
  image_alt text not null default '' check (char_length(image_alt) <= 180),
  video_url text,
  published boolean not null default false,
  updated_at timestamptz not null default statement_timestamp()
);
alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
create policy "Visitors read published products" on public.products
  for select to anon, authenticated using (published);
create policy "Admins manage products" on public.products
  for all to authenticated using ((select public.is_catalog_admin()))
  with check ((select public.is_catalog_admin()));
create index products_published_order on public.products (updated_at desc, slug) where published;

create function public.catalog_touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
create trigger products_touch_updated_at before update on public.products
  for each row execute function public.catalog_touch_updated_at();

create table public.site_content (
  id smallint primary key check (id = 1),
  brand text not null check (char_length(brand) between 1 and 80),
  headline text not null check (char_length(headline) between 1 and 120),
  intro text not null check (char_length(intro) between 1 and 160),
  updated_at timestamptz not null default statement_timestamp()
);
insert into public.site_content (id, brand, headline, intro) values
  (1, 'Tulip', 'Khám phá bộ sưu tập Tulip', 'Xem các sản phẩm và tìm hiểu chi tiết trước khi lựa chọn.');
alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant update on public.site_content to authenticated;
create policy "Visitors read homepage" on public.site_content
  for select to anon, authenticated using (true);
create policy "Admins edit homepage" on public.site_content
  for update to authenticated using ((select public.is_catalog_admin()))
  with check ((select public.is_catalog_admin()));
create trigger site_content_touch_updated_at before update on public.site_content
  for each row execute function public.catalog_touch_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('product-images', 'product-images', true, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
create policy "Admins manage product images" on storage.objects
  for all to authenticated
  using (bucket_id = 'product-images' and (select public.is_catalog_admin()))
  with check (bucket_id = 'product-images' and (select public.is_catalog_admin()));
