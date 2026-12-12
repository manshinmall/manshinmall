-- 만신몰 쇼핑몰 — 추가 스키마 (쇼핑 기능 연동용)
-- 실행 순서: supabase/schema.sql → supabase/seed.sql → 이 파일 → supabase/seed-shop.sql
-- Supabase Dashboard → SQL Editor 에 붙여넣고 실행하세요. 여러 번 실행해도 안전합니다.
--
-- 이 파일이 하는 일
--   1) 기존 테이블 보완 (profiles, orders, reviews, inquiries, notices)
--   2) 새 테이블 8개 (coupons, user_coupons, points_history, claims, faqs, banners, home_sections, site_settings)
--   3) 회원 통계 뷰 (member_overview)
--   4) 권한(GRANT) · RLS 정책 · 인덱스

-- ===========================================================================
-- 1. 기존 테이블 보완
-- ===========================================================================

-- profiles -------------------------------------------------------------------
-- 관리자 화면은 premium / general / wholesale 레벨을 씁니다.
-- 기존 check 제약(level)을 이름에 의존하지 않고 모두 제거한 뒤 새로 겁니다.
do $$
declare found_constraint record;
begin
  for found_constraint in
    select conname
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%level%'
  loop
    execute format('alter table public.profiles drop constraint %I', found_constraint.conname);
  end loop;
end
$$;

alter table public.profiles drop constraint if exists profiles_level_values;
alter table public.profiles add constraint profiles_level_values
  check (level in ('basic', 'general', 'silver', 'premium', 'gold', 'vip', 'wholesale'));

-- 회원 상태: 활성 / 휴면 / 차단
alter table public.profiles add column if not exists status text not null default 'active';
alter table public.profiles drop constraint if exists profiles_status_values;
alter table public.profiles add constraint profiles_status_values
  check (status in ('active', 'dormant', 'blocked'));

-- 탈퇴 시각 (마이페이지 > 회원 탈퇴)
alter table public.profiles add column if not exists withdrawn_at timestamptz;

-- 일반 회원이 스스로 status 를 바꾸지 못하게 막는 함수 (schema.sql 의 함수를 대체)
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
    new.status := old.status;
  end if;
  return new;
end;
$$;

-- notices --------------------------------------------------------------------
alter table public.notices add column if not exists updated_at timestamptz not null default now();

drop trigger if exists notices_touch_updated_at on public.notices;
create trigger notices_touch_updated_at
  before update on public.notices
  for each row execute function public.touch_updated_at();

-- ===========================================================================
-- 2. 새 테이블
-- ===========================================================================

-- 쿠폰 정의 (관리자 > 프로모션 관리) -----------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique,
  name text not null,
  type text not null default 'fixed' check (type in ('fixed', 'percent')),
  value integer not null check (value > 0),
  min_order integer not null default 0 check (min_order >= 0),
  max_discount integer check (max_discount is null or max_discount >= 0),
  target text not null default '전체회원',
  starts_at date,
  ends_at date,
  is_active boolean not null default true,
  issued_count integer not null default 0,
  used_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coupons_percent_range check (type <> 'percent' or value between 1 and 100),
  constraint coupons_period_order check (starts_at is null or ends_at is null or starts_at <= ends_at)
);

create index if not exists coupons_active_idx on public.coupons (is_active, ends_at);

drop trigger if exists coupons_touch_updated_at on public.coupons;
create trigger coupons_touch_updated_at
  before update on public.coupons
  for each row execute function public.touch_updated_at();

-- 회원별 발급 쿠폰 (마이페이지 > 쿠폰) ---------------------------------------
create table if not exists public.user_coupons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  coupon_id uuid not null references public.coupons (id) on delete cascade,
  used_at timestamptz,
  order_id uuid references public.orders (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, coupon_id)
);

create index if not exists user_coupons_user_idx on public.user_coupons (user_id, used_at);

-- 적립금 내역 (마이페이지 > 적립금) ------------------------------------------
create table if not exists public.points_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount integer not null,
  reason text not null,
  order_id uuid references public.orders (id) on delete set null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists points_history_user_idx on public.points_history (user_id, created_at desc);

-- 취소·교환·반품 신청 (마이페이지 > 취소/교환/반품) ---------------------------
create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  order_item_id uuid references public.order_items (id) on delete set null,
  user_id uuid references auth.users (id) on delete set null,
  type text not null check (type in ('cancel', 'exchange', 'return')),
  reason text not null,
  status text not null default 'requested'
    check (status in ('requested', 'approved', 'rejected', 'completed')),
  answer text,
  answered_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists claims_order_idx on public.claims (order_id, created_at desc);
create index if not exists claims_user_idx on public.claims (user_id, created_at desc);

-- 자주 묻는 질문 (고객센터 > FAQ) --------------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text,
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists faqs_sort_idx on public.faqs (is_published, sort_order);

-- 배너 (관리자 > 디자인 관리) ------------------------------------------------
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_url text,
  link_url text,
  placement text not null default 'main_top',
  starts_at date,
  ends_at date,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists banners_placement_idx on public.banners (placement, is_visible, sort_order);

-- 홈 화면 섹션 노출 설정 (관리자 > 디자인 관리) ------------------------------
create table if not exists public.home_sections (
  id text primary key,
  name text not null,
  is_visible boolean not null default true,
  sort_order integer not null default 0
);

-- 쇼핑몰 기본 정보·정책 (관리자 > 쇼핑몰 설정). 1행만 존재합니다.
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  shop_name text not null default '만신몰',
  domain text,
  phone text,
  email text,
  address text,
  business_no text,
  mail_order_no text,
  ceo text,
  shipping_fee integer not null default 3500 check (shipping_fee >= 0),
  free_shipping integer not null default 50000 check (free_shipping >= 0),
  return_period integer not null default 7 check (return_period >= 0),
  return_policy text,
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_touch_updated_at on public.site_settings;
create trigger site_settings_touch_updated_at
  before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ===========================================================================
-- 3. 기존 테이블에 새 컬럼 추가
-- ===========================================================================

-- 주문: 결제수단, 배송정보, 쿠폰·적립금, 비회원 조회 -------------------------
alter table public.orders
  add column if not exists buyer_email text,
  add column if not exists pay_method text,
  add column if not exists courier text,
  add column if not exists tracking_no text,
  add column if not exists coupon_id uuid references public.coupons (id) on delete set null,
  add column if not exists coupon_discount integer not null default 0 check (coupon_discount >= 0),
  add column if not exists points_used integer not null default 0 check (points_used >= 0),
  add column if not exists guest_password_hash text;

create index if not exists orders_courier_idx on public.orders (tracking_no);

-- 후기: 제목, 도움돼요 수, 주문 연결 ----------------------------------------
alter table public.reviews
  add column if not exists title text,
  add column if not exists helpful_count integer not null default 0 check (helpful_count >= 0),
  add column if not exists order_item_id uuid references public.order_items (id) on delete set null;

create index if not exists reviews_order_item_idx on public.reviews (order_item_id);

-- 문의: 상품 문의, 비밀글 비밀번호, 수정 시각 ---------------------------------
alter table public.inquiries
  add column if not exists product_id uuid references public.products (id) on delete set null,
  add column if not exists product_name text,
  add column if not exists secret_password_hash text,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists inquiries_product_idx on public.inquiries (product_id, created_at desc);

drop trigger if exists inquiries_touch_updated_at on public.inquiries;
create trigger inquiries_touch_updated_at
  before update on public.inquiries
  for each row execute function public.touch_updated_at();

-- ===========================================================================
-- 4. 회원 통계 뷰 (관리자 > 회원 관리)
--    security_invoker: 조회하는 사람의 RLS 를 그대로 적용합니다.
-- ===========================================================================
create or replace view public.member_overview
with (security_invoker = true)
as
select
  p.id,
  p.email,
  p.name,
  p.phone,
  p.role,
  p.level,
  p.status,
  p.points,
  p.created_at,
  coalesce(sum(o.total) filter (where o.status not in ('cancelled', 'refunded')), 0)::int as total_spent,
  count(o.id) filter (where o.status not in ('cancelled', 'refunded'))::int as order_count
from public.profiles p
left join public.orders o on o.user_id = p.id
group by p.id;

-- ===========================================================================
-- 5. 권한과 RLS
-- ===========================================================================
grant select on public.coupons, public.faqs, public.banners, public.home_sections, public.site_settings
  to anon, authenticated;
grant insert, update, delete on
  public.coupons, public.faqs, public.banners, public.home_sections, public.site_settings
  to authenticated;
grant select, insert, update, delete on public.user_coupons, public.points_history, public.claims
  to authenticated;
grant select on public.member_overview to authenticated;

-- 후기는 비회원도 읽을 수 있어야 합니다 (support/reviews 는 공개 페이지).
grant select on public.reviews to anon;

alter table public.coupons enable row level security;
alter table public.user_coupons enable row level security;
alter table public.points_history enable row level security;
alter table public.claims enable row level security;
alter table public.faqs enable row level security;
alter table public.banners enable row level security;
alter table public.home_sections enable row level security;
alter table public.site_settings enable row level security;

-- 쿠폰 정의: 누구나 읽고, 관리자만 씁니다.
drop policy if exists coupons_read on public.coupons;
create policy coupons_read on public.coupons for select using (true);
drop policy if exists coupons_admin_write on public.coupons;
create policy coupons_admin_write on public.coupons
  for all using (public.is_admin()) with check (public.is_admin());

-- 발급 쿠폰: 본인 것만 조회·사용 처리, 발급은 관리자.
drop policy if exists user_coupons_read_own on public.user_coupons;
create policy user_coupons_read_own on public.user_coupons
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists user_coupons_use_own on public.user_coupons;
create policy user_coupons_use_own on public.user_coupons
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists user_coupons_admin_all on public.user_coupons;
create policy user_coupons_admin_all on public.user_coupons
  for all using (public.is_admin()) with check (public.is_admin());

-- 적립금 내역: 본인 조회, 쓰기는 관리자(또는 이후 서버 함수).
drop policy if exists points_history_read_own on public.points_history;
create policy points_history_read_own on public.points_history
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists points_history_admin_all on public.points_history;
create policy points_history_admin_all on public.points_history
  for all using (public.is_admin()) with check (public.is_admin());

-- 클레임: 본인 주문에만 신청, 상태 변경은 관리자.
drop policy if exists claims_read_own on public.claims;
create policy claims_read_own on public.claims
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists claims_insert_own on public.claims;
create policy claims_insert_own on public.claims
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists claims_admin_update on public.claims;
create policy claims_admin_update on public.claims
  for update using (public.is_admin()) with check (public.is_admin());

-- FAQ / 배너 / 홈 섹션 / 설정: 읽기는 모두, 쓰기는 관리자.
drop policy if exists faqs_read on public.faqs;
create policy faqs_read on public.faqs for select using (is_published or public.is_admin());
drop policy if exists faqs_admin_write on public.faqs;
create policy faqs_admin_write on public.faqs
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists banners_read on public.banners;
create policy banners_read on public.banners for select using (is_visible or public.is_admin());
drop policy if exists banners_admin_write on public.banners;
create policy banners_admin_write on public.banners
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists home_sections_read on public.home_sections;
create policy home_sections_read on public.home_sections for select using (true);
drop policy if exists home_sections_admin_write on public.home_sections;
create policy home_sections_admin_write on public.home_sections
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists site_settings_read on public.site_settings;
create policy site_settings_read on public.site_settings for select using (true);
drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_write on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ===========================================================================
-- 6. 문의 공개 범위
--    고객센터 문의 목록은 비밀글이 아닌 글을 공개합니다.
--    비밀글(is_secret = true)은 작성자와 관리자만 읽습니다.
-- ===========================================================================
drop policy if exists inquiries_public_read on public.inquiries;
create policy inquiries_public_read on public.inquiries
  for select using (is_secret = false);
