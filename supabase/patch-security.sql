-- 만신몰 — 보안 패치
-- 실행 순서: schema.sql → schema-shop.sql → patch-*.sql → patch-security.sql (마지막)
-- 여러 번 실행해도 안전합니다.
--
-- 이 파일이 하는 일
--   1. 위험한 함수 삭제
--   2. 회원·후기·쿠폰 위조 방지
--   3. 주문 금액과 비회원 주문 검증
--   4. 문의 개인정보 숨김
--   5. 이미지 업로드 제한
--   6. 내부 함수 실행 권한 정리

-- ===========================================================================
-- 1) 위험한 함수 삭제
--    이름 + 휴대폰만으로 남의 비밀번호를 바꿀 수 있던 함수입니다.
--    비밀번호 재설정은 이메일 링크로만 합니다.
-- ===========================================================================
drop function if exists public.reset_password_by_identity(text, text, text);

-- ===========================================================================
-- 2) 회원 정보 보호
--    일반 회원은 role·적립금·등급·이메일·상태·탈퇴일을 바꿀 수 없습니다.
--    시스템 함수만 'app.system_update' 표시로 이 제한을 통과합니다.
-- ===========================================================================
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(current_setting('app.system_update', true), '') = 'on' then
    return new;
  end if;
  if not public.is_admin() then
    new.role := old.role;
    new.points := old.points;
    new.level := old.level;
    new.email := old.email;
    new.status := old.status;
    new.withdrawn_at := old.withdrawn_at;
  end if;
  return new;
end;
$$;

alter table public.profiles drop constraint if exists profiles_points_nonneg;
alter table public.profiles add constraint profiles_points_nonneg check (points >= 0);

-- ===========================================================================
-- 3) 후기 위조 방지
--    작성자 이름은 프로필 이름으로 고정하고, 공개 여부는 관리자만 바꿉니다.
-- ===========================================================================
create or replace function public.guard_review_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.user_id is not null then
      new.author_name := coalesce(
        (select p.name from public.profiles p where p.id = new.user_id),
        '고객'
      );
    end if;
    if not public.is_admin() then
      new.is_published := true;
      new.helpful_count := 0;
    end if;
    return new;
  end if;

  if not public.is_admin() then
    new.user_id := old.user_id;
    new.author_name := old.author_name;
    new.is_published := old.is_published;
    new.helpful_count := old.helpful_count;
  end if;
  return new;
end;
$$;

drop trigger if exists reviews_guard_write on public.reviews;
create trigger reviews_guard_write
  before insert or update on public.reviews
  for each row execute function public.guard_review_write();

-- ===========================================================================
-- 4) 쿠폰 위조 방지
--    사용자는 보유 쿠폰의 소유자·쿠폰·주문 연결을 바꾸지 못합니다.
-- ===========================================================================
create or replace function public.guard_user_coupon_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  new.user_id := old.user_id;
  new.coupon_id := old.coupon_id;
  new.created_at := old.created_at;

  if new.order_id is not null and not exists (
    select 1 from public.orders o
    where o.id = new.order_id and o.user_id = auth.uid()
  ) then
    new.order_id := old.order_id;
  end if;

  if old.used_at is not null then
    new.used_at := old.used_at;
  end if;

  return new;
end;
$$;

drop trigger if exists user_coupons_guard on public.user_coupons;
create trigger user_coupons_guard
  before update on public.user_coupons
  for each row execute function public.guard_user_coupon_update();

-- ===========================================================================
-- 4-1) 주문 항목은 본인 주문이 아직 입금대기일 때만 추가
-- ===========================================================================
drop policy if exists order_items_insert_own on public.order_items;
create policy order_items_insert_own on public.order_items
  for insert to authenticated with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
        and o.status = 'pending'
    )
  );

-- ===========================================================================
-- 5) 클레임은 본인 주문에만
-- ===========================================================================
drop policy if exists claims_insert_own on public.claims;
create policy claims_insert_own on public.claims
  for insert to authenticated with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.orders o
      where o.id = claims.order_id and o.user_id = auth.uid()
    )
  );

-- ===========================================================================
-- 6) 주문 금액 검증
--    쿠폰 할인은 쿠폰 정의로 다시 계산합니다.
--    적립금은 보유량까지만 인정합니다.
--    할인 총액은 쿠폰 + 적립금을 넘을 수 없습니다.
-- ===========================================================================
create or replace function public.guard_order_amounts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  available_points integer := 0;
  coupon_ok boolean := false;
  coupon_row public.coupons%rowtype;
begin
  new.subtotal := greatest(coalesce(new.subtotal, 0), 0);
  new.shipping_fee := greatest(coalesce(new.shipping_fee, 0), 0);
  new.points_used := greatest(coalesce(new.points_used, 0), 0);

  if new.coupon_id is not null then
    select exists (
      select 1
      from public.user_coupons uc
      join public.coupons c on c.id = uc.coupon_id
      where uc.user_id = auth.uid()
        and uc.coupon_id = new.coupon_id
        and uc.used_at is null
        and c.is_active
        and (c.starts_at is null or c.starts_at <= current_date)
        and (c.ends_at is null or c.ends_at >= current_date)
        and new.subtotal >= c.min_order
    ) into coupon_ok;

    if not coupon_ok then
      new.coupon_id := null;
      new.coupon_discount := 0;
    else
      select * into coupon_row from public.coupons c where c.id = new.coupon_id;
      if coupon_row.type = 'percent' then
        new.coupon_discount := floor(new.subtotal * coupon_row.value / 100.0)::int;
      else
        new.coupon_discount := coupon_row.value;
      end if;
      if coupon_row.max_discount is not null then
        new.coupon_discount := least(new.coupon_discount, coupon_row.max_discount);
      end if;
      new.coupon_discount := least(new.coupon_discount, new.subtotal);
    end if;
  else
    new.coupon_discount := 0;
  end if;

  if auth.uid() is not null then
    select coalesce(points, 0) into available_points
    from public.profiles where id = auth.uid();
  end if;
  new.points_used := least(new.points_used, greatest(available_points, 0));

  new.discount := least(
    greatest(coalesce(new.discount, 0), 0),
    new.coupon_discount + new.points_used
  );

  return new;
end;
$$;

drop trigger if exists orders_guard_amounts on public.orders;
create trigger orders_guard_amounts
  before insert on public.orders
  for each row execute function public.guard_order_amounts();

-- 주문이 만들어지면 쿠폰을 사용 처리하고 적립금을 차감합니다.
create or replace function public.apply_order_benefits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is null then
    return new;
  end if;

  if new.coupon_id is not null then
    update public.user_coupons
    set used_at = now(), order_id = new.id
    where user_id = new.user_id and coupon_id = new.coupon_id and used_at is null;
  end if;

  if new.points_used > 0 then
    perform set_config('app.system_update', 'on', true);
    insert into public.points_history (user_id, amount, reason, order_id)
    values (new.user_id, -new.points_used, '주문 사용', new.id);
    update public.profiles
    set points = greatest(coalesce(points, 0) - new.points_used, 0)
    where id = new.user_id;
  end if;

  return new;
end;
$$;

drop trigger if exists orders_apply_benefits on public.orders;
create trigger orders_apply_benefits
  after insert on public.orders
  for each row execute function public.apply_order_benefits();

-- ===========================================================================
-- 7) 비회원 주문
--    비회원은 주문 테이블을 직접 쓰지 못합니다.
--    이 함수가 주문과 주문 항목을 한 번에 저장하고 주문번호만 돌려줍니다.
-- ===========================================================================
create or replace function public.create_guest_order(
  p_order_no text,
  p_buyer_email text,
  p_receiver_name text,
  p_receiver_phone text,
  p_zipcode text,
  p_address1 text,
  p_address2 text,
  p_memo text,
  p_pay_method text,
  p_subtotal integer,
  p_shipping_fee integer,
  p_discount integer,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  created public.orders%rowtype;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception '주문 상품이 없습니다';
  end if;

  insert into public.orders (
    order_no, user_id, status, subtotal, shipping_fee, discount,
    receiver_name, receiver_phone, zipcode, address1, address2, memo,
    pay_method, buyer_email
  ) values (
    p_order_no, null, 'pending',
    greatest(coalesce(p_subtotal, 0), 0),
    greatest(coalesce(p_shipping_fee, 0), 0),
    greatest(coalesce(p_discount, 0), 0),
    p_receiver_name, p_receiver_phone, p_zipcode, p_address1, p_address2, p_memo,
    p_pay_method, p_buyer_email
  )
  returning * into created;

  insert into public.order_items (order_id, name, option, unit_price, qty, image_url)
  select
    created.id,
    coalesce(item ->> 'name', '상품'),
    item ->> 'option',
    greatest(coalesce((item ->> 'unit_price')::int, 0), 0),
    greatest(coalesce((item ->> 'qty')::int, 0), 0),
    item ->> 'image_url'
  from jsonb_array_elements(p_items) as item
  where greatest(coalesce((item ->> 'qty')::int, 0), 0) > 0;

  return jsonb_build_object('id', created.id, 'order_no', created.order_no, 'total', created.total);
end;
$$;

grant execute on function public.create_guest_order(
  text, text, text, text, text, text, text, text, text, integer, integer, integer, jsonb
) to anon, authenticated;

-- ===========================================================================
-- 8) 문의 개인정보 숨김
--    공개 문의에서 이메일·휴대폰·비밀번호 해시를 읽을 수 없게 합니다.
--    관리자 화면도 제목·작성자·내용만 씁니다.
-- ===========================================================================
revoke select on public.inquiries from anon, authenticated;
grant select (
  id, user_id, author_name, category, title, body, status, answer, answered_at,
  created_at, updated_at, is_secret, product_id, product_name
) on public.inquiries to anon, authenticated;

-- ===========================================================================
-- 9) 이미지 업로드 제한 (관리자만, 이미지 파일, 5MB 이하)
-- ===========================================================================
drop policy if exists "product-images admin insert" on storage.objects;
create policy "product-images admin insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and public.is_admin()
    and coalesce(metadata ->> 'mimetype', '') like 'image/%'
    and coalesce((metadata ->> 'size')::bigint, 0) <= 5242880
  );

-- ===========================================================================
-- 10) 내부 함수는 브라우저에서 직접 부를 수 없게 막습니다. (트리거는 계속 동작)
-- ===========================================================================
revoke all on function public.sync_product_review_stats(uuid) from public, anon, authenticated;
revoke all on function public.reviews_sync_stats() from public, anon, authenticated;
revoke all on function public.award_order_points() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_order_total() from public, anon, authenticated;
revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.guard_review_write() from public, anon, authenticated;
revoke all on function public.guard_user_coupon_update() from public, anon, authenticated;
revoke all on function public.guard_order_amounts() from public, anon, authenticated;
revoke all on function public.apply_order_benefits() from public, anon, authenticated;
