alter table public.products
  add column gallery_paths text[] not null default '{}',
  add constraint products_gallery_size check (cardinality(gallery_paths) <= 8);
