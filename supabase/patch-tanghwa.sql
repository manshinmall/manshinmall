-- 탱화 출력 · 주문제작 패치
-- Supabase Dashboard → SQL Editor 에 붙여넣고 실행하세요. 여러 번 실행해도 안전합니다.
-- patch-final.sql 다음에 마지막으로 실행합니다.
--
-- 하는 일
-- 1) 'tanghwa'(탱화) 카테고리를 맨 앞에 추가합니다.
-- 2) 완성작 탱화 상품(TH-1001~TH-1006)을 넣습니다. (출력·주문제작은 이 패치의 주문 테이블을 씁니다)
-- 3) tanghwa_orders 테이블: 탱화 출력 주문(kind='print')과 주문제작 상담(kind='custom')을 함께 저장합니다.
-- 4) tanghwa-files 비공개 버킷: 고객이 올린 원본 이미지/PDF를 보관합니다. (관리자와 본인만 다운로드)

-- ---------------------------------------------------------------------------
-- 1) 카테고리
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from public.categories where slug = 'tanghwa') then
    update public.categories set sort_order = sort_order + 1 where sort_order >= 0;
  end if;
end $$;

insert into public.categories (slug, name, name_en, description, image_url, sort_order)
values (
  'tanghwa',
  '탱화',
  'Tanghwa Printing & Custom',
  '원하는 탱화를 원하는 크기로 출력해 드리고, 완성작 구매와 주문제작 상담까지. 탱화 출력이 만신몰의 주력입니다.',
  '/images/tanghwa/hero.jpg',
  0
)
on conflict (slug) do update set
  name = excluded.name,
  name_en = excluded.name_en,
  description = excluded.description;

-- ---------------------------------------------------------------------------
-- 2) 완성작 탱화 상품 (출력본은 상품이 아니라 출력 주문으로 만듭니다)
-- ---------------------------------------------------------------------------
insert into public.products (code, name, category_slug, sub_category, price, list_price, stock, image_url,
  short_desc, story, maker, origin, options, badge, is_best, is_new, is_recommended,
  rating, review_count)
values
  ('TH-1001', '신중 탱화 (완성작)', 'tanghwa', '탱화·불화', 430000, 490000, 3, '/images/tanghwa/hero.jpg',
   '광목 바탕에 채색한 신중 탱화 완성작. 같은 그림을 원하는 크기로 출력 주문할 수도 있습니다.',
   '전통 채색으로 그린 신중 탱화 완성작입니다. 채색 후 열흘 이상 건조해 색이 고르게 자리 잡았습니다. 액자는 포함되지 않으며, 표구와 액자 제작은 상담으로 도와드립니다. 이 그림을 다른 크기로 출력하고 싶으면 탱화 출력 주문에서 원본 파일을 올려 크기와 재질을 고르세요.',
   '묵운 화방', '대한민국',
   '[{"name":"크기","values":[{"label":"족자형 60×90cm","extra":0},{"label":"액자형 90×120cm","extra":120000}]},{"name":"마감","values":[{"label":"출력만","extra":0},{"label":"전통 표구","extra":90000}]}]'::jsonb,
   null, true, false, true, 4.8, 29),
  ('TH-1002', '산신 탱화 (완성작)', 'tanghwa', '탱화·불화', 480000, 540000, 2, 'https://media.base44.com/images/public/6b14cbba7fab6555b9958199/9c3bc95ea350fe62b8e205c86e026a53_generated_16000df7.png',
   '산신을 모신 탱화 완성작. 원하시는 크기로 출력 주문도 가능합니다.',
   '묵운 화방에서 채색한 산신 탱화 완성작입니다. 주문 후 검수를 거쳐 안전하게 포장해 발송합니다. 다른 크기나 재질로 출력하고 싶으면 탱화 출력 주문을 이용해 주세요.',
   '묵운 화방', '대한민국',
   '[{"name":"크기","values":[{"label":"족자형 60×90cm","extra":0},{"label":"액자형 90×120cm","extra":120000}]}]'::jsonb,
   null, false, false, true, 4.7, 18),
  ('TH-1003', '용왕 탱화 (완성작)', 'tanghwa', '탱화·불화', 520000, 580000, 2, '/images/tanghwa/hero.jpg',
   '물가 의례와 가정을 지키는 용왕 탱화 완성작. 출력 주문으로 크기 맞춤도 됩니다.',
   '용왕을 상징하는 탱화 완성작입니다. 천연 안료를 사용해 오래 두어도 색이 선명합니다. 크기를 바꿔 출력하고 싶으면 탱화 출력 주문에서 파일을 올려 주문해 주세요.',
   '묵운 화방', '대한민국',
   '[{"name":"크기","values":[{"label":"족자형 60×90cm","extra":0},{"label":"액자형 90×120cm","extra":130000}]}]'::jsonb,
   'new', false, true, false, 4.8, 11),
  ('TH-1004', '동자 탱화 (완성작)', 'tanghwa', '탱화·불화', 390000, 440000, 4, 'https://media.base44.com/images/public/6b14cbba7fab6555b9958199/9c3bc95ea350fe62b8e305c86e026a53_generated_16000df7.png',
   '동자신을 그린 탱화 완성작. 신당과 가정에 두기 좋은 크기입니다.',
   '동자의 맑은 인상을 담은 탱화 완성작입니다. 채색 후 충분히 건조해 발송합니다. 더 큰 크기로 출력하고 싶으면 탱화 출력 주문을 이용해 주세요.',
   '묵운 화방', '대한민국',
   '[{"name":"크기","values":[{"label":"족자형 60×90cm","extra":0},{"label":"액자형 90×120cm","extra":110000}]}]'::jsonb,
   null, false, false, false, 4.6, 9),
  ('TH-1005', '선녀 탱화 (완성작)', 'tanghwa', '탱화·불화', 450000, 510000, 3, '/images/tanghwa/hero.jpg',
   '선녀를 그린 탱화 완성작. 부드러운 채색이 공간을 환하게 합니다.',
   '하늘의 선녀를 그린 탱화 완성작입니다. 비단 바탕의 질감을 살린 채색으로 제작했습니다. 원하는 크기로 출력하려면 탱화 출력 주문에서 원본을 보내 주세요.',
   '묵운 화방', '대한민국',
   '[{"name":"크기","values":[{"label":"족자형 60×90cm","extra":0},{"label":"액자형 90×120cm","extra":120000}]}]'::jsonb,
   null, false, false, true, 4.7, 14),
  ('TH-1006', '탱화 출력 견본 세트 (완성작)', 'tanghwa', '탱화·불화', 39000, 49000, 30, '/images/tanghwa/hero.jpg',
   '재질별 출력 견본을 모아둔 세트. 주문 전 색감과 질감을 먼저 확인할 수 있습니다.',
   '광목천, 비단천, 폴리 소재 출력 견본을 한 세트로 구성했습니다. 실제 출력 색감과 질감을 확인한 뒤 큰 탱화 출력을 주문하시는 분들이 많이 찾습니다. 견본 그림은 무작위로 발송됩니다.',
   '만신몰 출력실', '대한민국',
   '[{"name":"구성","values":[{"label":"견본 6종 세트","extra":0}]}]'::jsonb,
   'new', false, true, false, 4.9, 42)
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------
-- 3) 탱화 주문 (출력 주문 + 주문제작 상담)
-- ---------------------------------------------------------------------------
create table if not exists public.tanghwa_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  kind text not null check (kind in ('print', 'custom')),
  status text not null default 'requested'
    check (status in ('requested', 'consulting', 'quoted', 'confirmed', 'producing', 'shipped', 'delivered', 'cancelled')),
  product_id uuid references public.products (id) on delete set null,
  title text not null,
  buyer_name text not null,
  buyer_email text,
  buyer_phone text not null,
  width_cm numeric(8, 2) check (width_cm is null or width_cm > 0),
  height_cm numeric(8, 2) check (height_cm is null or height_cm > 0),
  material text,
  mount_type text,
  qty integer not null default 1 check (qty > 0 and qty <= 99),
  motif text,
  desired_date date,
  notes text,
  contact_method text,
  -- 고객이 올린 파일: [{path, name, size, type}]
  file_urls jsonb not null default '[]'::jsonb,
  -- 관리자만 정하는 확정 견적. 일반 사용자는 넣을 수 없습니다(아래 트리거).
  quoted_price integer check (quoted_price is null or quoted_price >= 0),
  answer text,
  admin_memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tanghwa_orders_user_idx on public.tanghwa_orders (user_id, created_at desc);
create index if not exists tanghwa_orders_status_idx on public.tanghwa_orders (status, created_at desc);
create index if not exists tanghwa_orders_kind_idx on public.tanghwa_orders (kind, created_at desc);

drop trigger if exists tanghwa_orders_touch_updated_at on public.tanghwa_orders;
create trigger tanghwa_orders_touch_updated_at
  before update on public.tanghwa_orders
  for each row execute function public.touch_updated_at();

-- 일반 사용자는 상태·견적·답변을 바꿀 수 없습니다.
create or replace function public.protect_tanghwa_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.status := 'requested';
      new.quoted_price := null;
      new.answer := null;
      new.admin_memo := null;
    else
      -- 본인이 접수 취소하는 경우만 상태를 바꿀 수 있습니다.
      if new.status is distinct from old.status and new.status <> 'cancelled' then
        new.status := old.status;
      end if;
      new.quoted_price := old.quoted_price;
      new.answer := old.answer;
      new.admin_memo := old.admin_memo;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists tanghwa_orders_protect_fields on public.tanghwa_orders;
create trigger tanghwa_orders_protect_fields
  before insert or update on public.tanghwa_orders
  for each row execute function public.protect_tanghwa_fields();

grant select, insert, update, delete on public.tanghwa_orders to authenticated;
grant insert on public.tanghwa_orders to anon;

alter table public.tanghwa_orders enable row level security;

drop policy if exists tanghwa_orders_select_own_or_admin on public.tanghwa_orders;
create policy tanghwa_orders_select_own_or_admin on public.tanghwa_orders
  for select using (user_id = auth.uid() or public.is_admin());

-- 비회원은 본인 주문을 만들 수 없습니다(user_id null). 회원은 자기 주문만 만듭니다.
drop policy if exists tanghwa_orders_insert_any on public.tanghwa_orders;
create policy tanghwa_orders_insert_any on public.tanghwa_orders
  for insert with check (user_id is null or user_id = auth.uid());

-- 수정은 본인(취소 등 보호 트리거가 막음)과 관리자만 합니다.
drop policy if exists tanghwa_orders_update_own_or_admin on public.tanghwa_orders;
create policy tanghwa_orders_update_own_or_admin on public.tanghwa_orders
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists tanghwa_orders_admin_delete on public.tanghwa_orders;
create policy tanghwa_orders_admin_delete on public.tanghwa_orders
  for delete using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4) 파일 저장소: tanghwa-files (비공개 버킷, 최대 20MB, 이미지/PDF만)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tanghwa-files', 'tanghwa-files', false, 20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 20971520,
  allowed_mime_types = excluded.allowed_mime_types;

-- 업로드: 로그인 회원은 자기 폴더(user_id/...)에만, 비회원은 guest/ 폴더에만 올립니다.
drop policy if exists "tanghwa-files insert own" on storage.objects;
create policy "tanghwa-files insert own" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'tanghwa-files'
    and (
      public.is_admin()
      or (auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text)
      or (auth.uid() is null and (storage.foldername(name))[1] = 'guest')
    )
  );

-- 다운로드: 본인 파일과 관리자만 읽습니다. (관리자 화면은 서명 URL로 엽니다)
drop policy if exists "tanghwa-files select own" on storage.objects;
create policy "tanghwa-files select own" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'tanghwa-files'
    and (
      public.is_admin()
      or (auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text)
    )
  );

drop policy if exists "tanghwa-files admin delete" on storage.objects;
create policy "tanghwa-files admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'tanghwa-files' and public.is_admin());
