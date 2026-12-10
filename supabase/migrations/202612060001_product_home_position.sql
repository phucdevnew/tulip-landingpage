-- Admin-chosen slot (1-4) in the homepage "featured" grid; null = not pinned.
alter table public.products
  add column home_position smallint check (home_position between 1 and 4);
