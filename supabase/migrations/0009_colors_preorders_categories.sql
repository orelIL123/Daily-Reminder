-- 0009 — colours per product, pre-orders ("coming soon"), category icons, new categories

-- category icons (chosen in the admin) ----------------------------------------
alter table public.categories add column if not exists icon text not null default '';

update public.categories set name_en = 'Oversized T-Shirts', name_he = 'טישרט אוברסייז' where slug = 'tees';

insert into public.categories (slug, name_he, name_en, sort_order, is_active, show_in_nav) values
  ('jeans', 'ג׳ינסים', 'Jeans', 8, true, true),
  ('underwear', 'תחתונים', 'Underwear', 12, true, true),
  ('luggage', 'מזוודות', 'Luggage', 13, true, true)
on conflict (slug) do nothing;

update public.categories c set icon = v.icon, sort_order = v.ord from (values
  ('tees', 'tee', 1), ('layered-tees', 'layered', 2), ('tzitzit', 'tzitzit', 3), ('hoodies', 'hoodie', 4),
  ('sweatshirts', 'sweatshirt', 5), ('outerwear', 'jacket', 6), ('pants', 'pants', 7), ('jeans', 'jeans', 8),
  ('hats', 'cap', 9), ('kippot', 'kippah', 10), ('shoes', 'sneaker', 11), ('underwear', 'underwear', 12), ('luggage', 'luggage', 13)
) as v(slug, icon, ord) where c.slug = v.slug and c.icon = '';

-- pre-order + colour swatches on products ----------------------------------------
alter table public.products add column if not exists preorder boolean not null default false;
alter table public.products add column if not exists color_hex jsonb not null default '{}'::jsonb;

-- photos per colour: '' = the product's main photos ---------------------------------
alter table public.product_images add column if not exists color text not null default '';
drop index if exists public.product_images_one_main_view;
create unique index if not exists product_images_one_view_per_color on public.product_images(product_id, view, color) where view <> 'detail';

-- pre-order requests (written by /api/preorder with the server key) -----------------
create table if not exists public.preorders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  name text not null,
  phone text not null,
  size text not null default '',
  color text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'done', 'cancelled')),
  admin_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists preorders_created_at on public.preorders(created_at desc);
alter table public.preorders enable row level security;
create policy "admins read preorders" on public.preorders for select using ((select private.is_admin()));
create policy "admins update preorders" on public.preorders for update using ((select private.is_admin()));
create policy "admins delete preorders" on public.preorders for delete using ((select private.is_admin()));
