-- Optional background colour for a product's card (the well behind its
-- image). Null keeps the design's default for each card style.
alter table public.products
  add column card_color text check (card_color ~ '^#[0-9a-f]{6}$');
