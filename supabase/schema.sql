-- 신명당 쇼핑몰 — Supabase 스키마
-- Supabase Dashboard → SQL Editor 에 붙여넣고 실행하세요. 여러 번 실행해도 안전합니다.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 공통 함수
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 회원 (auth.users 1:1)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text,
  phone text,
  role text not null default 'user' check (role in ('user', 'admin')),
  level text not null default 'basic' check (level in ('basic', 'silver', 'gold', 'vip')),
  points integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- 관리자 여부 (profiles RLS 재귀를 피하려고 security definer)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- 가입 시 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'nickname',
      split_part(coalesce(new.email, ''), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 일반 사용자가 자기 role/points/level 을 바꾸지 못하게 막는다.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    new.points := old.points;
    new.level := old.level;
    new.email := old.email;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_fields on public.profiles;
create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ---------------------------------------------------------------------------
-- 카테고리 / 상품
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  slug text primary key,
  name text not null,
  name_en text,
  description text,
  image_url text,
  sort_order integer not null default 0
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category_slug text references public.categories (slug),
  sub_category text,
  price integer not null check (price >= 0),
  list_price integer check (list_price is null or list_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  short_desc text,
  story text,
  maker text,
  origin text,
  options jsonb not null default '[]'::jsonb,
  badge text check (badge in ('best', 'new')),
  is_best boolean not null default false,
  is_new boolean not null default false,
  is_recommended boolean not null default false,
  is_active boolean not null default true,
  rating numeric(2, 1) not null default 0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0,
  sold_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_slug);
create index if not exists products_flags_idx on public.products (is_active, is_best, is_new, is_recommended);

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text,
  sort_order integer not null default 0
);

create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- 주문 (무통장 입금 확인)
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'preparing', 'shipping', 'delivered', 'cancelled', 'refunded')),
  subtotal integer not null default 0 check (subtotal >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  discount integer not null default 0 check (discount >= 0),
  total integer not null default 0 check (total >= 0),
  receiver_name text not null,
  receiver_phone text not null,
  zipcode text,
  address1 text not null,
  address2 text,
  memo text,
  depositor_name text,
  paid_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name text not null,
  option text,
  unit_price integer not null check (unit_price >= 0),
  qty integer not null check (qty > 0),
  image_url text
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- 주문 금액은 서버(트리거)에서 다시 계산해 클라이언트 조작을 막는다.
create or replace function public.set_order_total()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.total := greatest(new.subtotal + new.shipping_fee - new.discount, 0);
  return new;
end;
$$;

drop trigger if exists orders_set_total on public.orders;
create trigger orders_set_total
  before insert or update of subtotal, shipping_fee, discount on public.orders
  for each row execute function public.set_order_total();

-- ---------------------------------------------------------------------------
-- 후기
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  author_name text not null default '고객',
  rating integer not null check (rating between 1 and 5),
  body text not null,
  images jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists reviews_product_idx on public.reviews (product_id, created_at desc);
create index if not exists reviews_user_idx on public.reviews (user_id, created_at desc);

-- 후기 통계를 상품에 반영
create or replace function public.sync_product_review_stats(target uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.products p
  set rating = coalesce((
        select round(avg(r.rating)::numeric, 1)
        from public.reviews r
        where r.product_id = target and r.is_published
      ), 0),
      review_count = (
        select count(*) from public.reviews r
        where r.product_id = target and r.is_published
      )
  where p.id = target;
$$;

create or replace function public.reviews_sync_stats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.sync_product_review_stats(old.product_id);
    return old;
  end if;
  perform public.sync_product_review_stats(new.product_id);
  if tg_op = 'UPDATE' and new.product_id <> old.product_id then
    perform public.sync_product_review_stats(old.product_id);
  end if;
  return new;
end;
$$;

drop trigger if exists reviews_sync_stats on public.reviews;
create trigger reviews_sync_stats
  after insert or update or delete on public.reviews
  for each row execute function public.reviews_sync_stats();

-- ---------------------------------------------------------------------------
-- 공지 / 1:1 문의
-- ---------------------------------------------------------------------------
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body jsonb not null default '[]'::jsonb,
  category text,
  is_pinned boolean not null default false,
  views integer not null default 0,
  published_at date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists notices_published_idx on public.notices (is_pinned desc, published_at desc);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  author_name text not null,
  email text,
  phone text,
  category text,
  title text not null,
  body text not null,
  answer text,
  status text not null default 'open' check (status in ('open', 'answered')),
  is_secret boolean not null default false,
  created_at timestamptz not null default now(),
  answered_at timestamptz
);

create index if not exists inquiries_user_idx on public.inquiries (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 찜 / 배송지
-- ---------------------------------------------------------------------------
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text,
  receiver_name text not null,
  phone text not null,
  zipcode text,
  address1 text not null,
  address2 text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists addresses_user_idx on public.addresses (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 권한 (RLS 가 실제 접근을 제한한다)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_images, public.notices to anon, authenticated;
grant select, insert on public.inquiries to anon;
grant select, insert, update, delete on
  public.profiles, public.orders, public.order_items, public.reviews,
  public.inquiries, public.wishlists, public.addresses
  to authenticated;
grant insert, update, delete on
  public.categories, public.products, public.product_images, public.notices
  to authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.notices enable row level security;
alter table public.inquiries enable row level security;
alter table public.wishlists enable row level security;
alter table public.addresses enable row level security;

-- profiles -----------------------------------------------------------------
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- 카탈로그: 누구나 읽고, 관리자만 쓴다 --------------------------------------
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_read on public.products;
create policy products_read on public.products for select using (true);
drop policy if exists products_admin_write on public.products;
create policy products_admin_write on public.products
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists product_images_read on public.product_images;
create policy product_images_read on public.product_images for select using (true);
drop policy if exists product_images_admin_write on public.product_images;
create policy product_images_admin_write on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists notices_read on public.notices;
create policy notices_read on public.notices for select using (true);
drop policy if exists notices_admin_write on public.notices;
create policy notices_admin_write on public.notices
  for all using (public.is_admin()) with check (public.is_admin());

-- 후기 --------------------------------------------------------------------
drop policy if exists reviews_read on public.reviews;
create policy reviews_read on public.reviews
  for select using (is_published or user_id = auth.uid() or public.is_admin());

drop policy if exists reviews_insert_own on public.reviews;
create policy reviews_insert_own on public.reviews
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists reviews_update_own on public.reviews;
create policy reviews_update_own on public.reviews
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists reviews_delete_own on public.reviews;
create policy reviews_delete_own on public.reviews
  for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- 주문 --------------------------------------------------------------------
drop policy if exists orders_select_own_or_admin on public.orders;
create policy orders_select_own_or_admin on public.orders
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists orders_insert_own on public.orders;
create policy orders_insert_own on public.orders
  for insert to authenticated with check (user_id = auth.uid() and status = 'pending');

drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_items_select_own_or_admin on public.order_items;
create policy order_items_select_own_or_admin on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists order_items_insert_own on public.order_items;
create policy order_items_insert_own on public.order_items
  for insert to authenticated with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- 문의: 본인 것과 관리자만 조회, 비회원 문의는 작성만 -------------------------
drop policy if exists inquiries_select_own_or_admin on public.inquiries;
create policy inquiries_select_own_or_admin on public.inquiries
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists inquiries_insert_any on public.inquiries;
create policy inquiries_insert_any on public.inquiries
  for insert with check (user_id is null or user_id = auth.uid());

drop policy if exists inquiries_admin_update on public.inquiries;
create policy inquiries_admin_update on public.inquiries
  for update using (public.is_admin()) with check (public.is_admin());

-- 찜 / 배송지: 본인만 -------------------------------------------------------
drop policy if exists wishlists_own on public.wishlists;
create policy wishlists_own on public.wishlists
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists addresses_own on public.addresses;
create policy addresses_own on public.addresses
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 이미지 저장소 (public 버킷, 업로드는 관리자만)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "product-images public read" on storage.objects;
create policy "product-images public read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product-images admin insert" on storage.objects;
create policy "product-images admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product-images admin update" on storage.objects;
create policy "product-images admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product-images admin delete" on storage.objects;
create policy "product-images admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
