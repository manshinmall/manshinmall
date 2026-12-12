-- 만신몰 — 최종 보완 패치
-- 실행 순서: 기존 patch-*.sql 다음에 이 파일을 한 번 실행하세요. 여러 번 실행해도 안전합니다.
-- 이 파일 하나로 아래가 모두 적용됩니다.
--   1. 결제완료 주문 위조 차단 (주문은 항상 입금대기로만 생성)
--   2. 비회원 주문 함수 (가격을 확인할 수 없는 상품은 거절)
--   3. 재고·판매량 반영, 취소·삭제 시 복구, 재고 부족 시 결제완료 차단
--   4. 상품 가격·합계·배송비·쿠폰 할인을 서버가 다시 계산
--   5. 후기 작성 자격(구매 확인)과 중복 방지
--   6. 가입 시 휴대폰·마케팅 동의 저장, 적립금 1회 지급
--   7. 쿠폰 발급 함수, 주문 취소 함수
--   8. 취소 신청 승인 시 주문 취소, 쿠폰 환급
--   9. 문의 개인정보 컬럼 차단, 내부 함수 권한 회수

-- ===========================================================================
-- 1) 주문은 항상 '입금대기(pending)'로만 생성됩니다.
--    결제완료(paid)는 관리자가 입금을 확인한 뒤에만 바꿀 수 있습니다.
-- ===========================================================================
drop policy if exists orders_insert_own on public.orders;
create policy orders_insert_own on public.orders
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists orders_insert_guest on public.orders;
drop policy if exists order_items_insert_guest on public.order_items;

drop policy if exists order_items_insert_own on public.order_items;
create policy order_items_insert_own on public.order_items
  for insert to authenticated
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
        and o.status = 'pending'
    )
  );

-- 관리자는 주문 상태를 바꿀 수 있습니다. (기존 정책 유지)
drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

-- ===========================================================================
-- 2) 비회원 주문 함수 (비회원은 주문 테이블을 직접 쓰지 않습니다)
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
  if coalesce(trim(p_buyer_email), '') = '' then
    raise exception '주문 조회에 쓸 이메일이 필요합니다';
  end if;
  -- 가격을 확인할 수 없는 상품은 받지 않습니다.
  if exists (
    select 1 from jsonb_array_elements(p_items) as it
    where not exists (
      select 1 from public.products p where p.id::text = it ->> 'product_db_id'
    )
  ) then
    raise exception '상품 정보가 올바르지 않습니다';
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

  insert into public.order_items (order_id, product_id, name, option, unit_price, qty, image_url)
  select
    created.id,
    p.id,
    coalesce(item ->> 'name', '상품'),
    item ->> 'option',
    greatest(coalesce((item ->> 'unit_price')::int, 0), 0),
    greatest(coalesce((item ->> 'qty')::int, 0), 0),
    item ->> 'image_url'
  from jsonb_array_elements(p_items) as item
  left join public.products p on p.id::text = item ->> 'product_db_id'
  where greatest(coalesce((item ->> 'qty')::int, 0), 0) > 0;

  -- 주문 항목 합계가 반영된 최종 금액을 돌려줍니다.
  select * into created from public.orders where id = created.id;

  return jsonb_build_object('id', created.id, 'order_no', created.order_no, 'total', created.total);
end;
$$;

grant execute on function public.create_guest_order(
  text, text, text, text, text, text, text, text, text, integer, integer, integer, jsonb
) to anon, authenticated;

-- ===========================================================================
-- 3) 재고·판매량·적립금·쿠폰 자동 처리
--    결제완료(paid)가 되면 재고를 줄이고, 결제완료에서 벗어나면 재고를 되돌립니다.
--    취소·환불·삭제가 되면 적립금과 쿠폰도 원래대로 돌려줍니다.
-- ===========================================================================

-- 사용한 적립금 반환, 적립된 적립금 회수, 쿠폰 되돌리기
create or replace function public.restore_order_benefits(p_order public.orders)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  earned integer := 0;
begin
  if p_order.user_id is null then
    return;
  end if;

  perform set_config('app.system_update', 'on', true);

  if p_order.points_used > 0 then
    insert into public.points_history (user_id, amount, reason, order_id)
    values (p_order.user_id, p_order.points_used, '주문 취소 환급', p_order.id);
    update public.profiles
    set points = coalesce(points, 0) + p_order.points_used
    where id = p_order.user_id;
  end if;

  -- 적립됐던 적립금 회수 (구매 적립만 계산합니다)
  select coalesce(sum(amount), 0) into earned
  from public.points_history
  where order_id = p_order.id and reason = '구매 적립' and amount > 0;

  if earned > 0 then
    insert into public.points_history (user_id, amount, reason, order_id)
    values (p_order.user_id, -earned, '주문 취소 회수', p_order.id);
    update public.profiles
    set points = greatest(coalesce(points, 0) - earned, 0)
    where id = p_order.user_id;
  end if;

  update public.user_coupons
  set used_at = null, order_id = null
  where order_id = p_order.id;

  if p_order.coupon_id is not null then
    update public.coupons
    set used_count = greatest(used_count - 1, 0)
    where id = p_order.coupon_id;
  end if;
end;
$$;

-- 재고와 판매량을 되돌리기
create or replace function public.restore_order_stock(p_order public.orders)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  item record;
begin
  for item in
    select product_id, qty from public.order_items
    where order_id = p_order.id and product_id is not null
  loop
    update public.products
    set stock = stock + item.qty,
        sold_count = greatest(sold_count - item.qty, 0)
    where id = item.product_id;
  end loop;
end;
$$;

create or replace function public.apply_order_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  item record;
  paid_before boolean := coalesce(old.status, '') in ('paid', 'preparing', 'shipping', 'delivered');
  paid_after boolean := new.status in ('paid', 'preparing', 'shipping', 'delivered');
begin
  -- 입금 확인: 재고 차감, 판매량 증가
  if paid_after and not paid_before then
    -- 재고보다 많이 결제 처리하지 못하게 합니다.
    if exists (
      select 1
      from public.order_items oi
      join public.products p on p.id = oi.product_id
      where oi.order_id = new.id and p.stock < oi.qty
    ) then
      raise exception '재고가 부족한 상품이 있어 결제완료로 바꿀 수 없습니다';
    end if;

    for item in
      select product_id, qty from public.order_items where order_id = new.id and product_id is not null
    loop
      update public.products
      set stock = greatest(stock - item.qty, 0),
          sold_count = sold_count + item.qty
      where id = item.product_id;
    end loop;
  end if;

  -- 결제완료에서 다른 상태로 돌아가면 재고를 되돌립니다. (두 번 차감 방지)
  if paid_before and not paid_after then
    perform public.restore_order_stock(new);
  end if;

  -- 취소·환불: 적립금·쿠폰 환급
  if new.status in ('cancelled', 'refunded')
     and coalesce(old.status, '') not in ('cancelled', 'refunded') then
    perform public.restore_order_benefits(new);
  end if;

  return new;
end;
$$;

drop trigger if exists orders_apply_stock_update on public.orders;
create trigger orders_apply_stock_update
  after update of status on public.orders
  for each row execute function public.apply_order_stock();

-- 관리자가 주문을 삭제해도 혜택이 사라지지 않게 합니다.
create or replace function public.apply_order_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(old.status, '') in ('paid', 'preparing', 'shipping', 'delivered') then
    perform public.restore_order_stock(old);
    perform public.restore_order_benefits(old);
  elsif coalesce(old.status, '') not in ('cancelled', 'refunded') then
    -- 이미 취소된 주문은 환급이 끝났으므로 건너뜁니다.
    perform public.restore_order_benefits(old);
  end if;
  return old;
end;
$$;

drop trigger if exists orders_release_on_delete on public.orders;
create trigger orders_release_on_delete
  before delete on public.orders
  for each row execute function public.apply_order_delete();

-- 쿠폰 사용/발급 수치 반영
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

    update public.coupons
    set used_count = used_count + 1
    where id = new.coupon_id;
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

-- ===========================================================================
-- 4) 주문 항목 가격과 합계를 서버가 다시 계산합니다.
--    클라이언트가 보낸 낮은 가격은 상품 기본가로 올립니다.
--    (옵션 추가금은 기본가보다 높으므로 그대로 둡니다.)
-- ===========================================================================
create or replace function public.prepare_order_item()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_price integer;
begin
  new.qty := greatest(coalesce(new.qty, 1), 1);

  if new.product_id is not null then
    select price into base_price from public.products where id = new.product_id;
    if base_price is not null then
      new.unit_price := greatest(coalesce(new.unit_price, 0), base_price);
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists order_items_prepare on public.order_items;
create trigger order_items_prepare
  before insert on public.order_items
  for each row execute function public.prepare_order_item();

create or replace function public.recalc_order_totals()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  items_total integer;
  fee integer := 0;
  free_from integer;
  used_points integer := 0;
  used_coupon uuid;
  calc_coupon integer := 0;
  coupon_row public.coupons%rowtype;
begin
  select coalesce(sum(unit_price * qty), 0) into items_total
  from public.order_items where order_id = new.order_id;

  -- 배송비도 관리자 설정으로 서버가 정합니다.
  select shipping_fee, free_shipping into fee, free_from
  from public.site_settings where id = 1;

  if items_total <= 0 or (free_from is not null and items_total >= free_from) then
    fee := 0;
  end if;

  -- 쿠폰 할인을 실제 상품 합계로 다시 계산합니다.
  select coupon_id, points_used into used_coupon, used_points
  from public.orders where id = new.order_id;

  if used_coupon is not null then
    select * into coupon_row from public.coupons
    where id = used_coupon
      and is_active
      and (starts_at is null or starts_at <= current_date)
      and (ends_at is null or ends_at >= current_date)
      and items_total >= min_order;

    if found then
      if coupon_row.type = 'percent' then
        calc_coupon := floor(items_total * coupon_row.value / 100.0)::int;
      else
        calc_coupon := coupon_row.value;
      end if;
      if coupon_row.max_discount is not null then
        calc_coupon := least(calc_coupon, coupon_row.max_discount);
      end if;
      calc_coupon := least(calc_coupon, items_total);
    end if;
  end if;

  update public.orders
  set subtotal = items_total,
      shipping_fee = greatest(coalesce(fee, 0), 0),
      coupon_discount = calc_coupon,
      discount = least(coalesce(used_points, 0) + calc_coupon, items_total)
  where id = new.order_id;

  return new;
end;
$$;

drop trigger if exists order_items_recalc_totals on public.order_items;
create trigger order_items_recalc_totals
  after insert on public.order_items
  for each row execute function public.recalc_order_totals();

-- ===========================================================================
-- 5) 후기: 구매한 상품에만, 회원당 상품 1개
-- ===========================================================================
drop policy if exists reviews_insert_own on public.reviews;
create policy reviews_insert_own on public.reviews
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
      where oi.product_id = reviews.product_id
        and o.user_id = auth.uid()
        and o.status in ('paid', 'preparing', 'shipping', 'delivered')
    )
  );

create unique index if not exists reviews_one_per_user_product
  on public.reviews (user_id, product_id)
  where user_id is not null;

-- ===========================================================================
-- 6) 가입 시 휴대폰·마케팅 동의 저장
-- ===========================================================================
alter table public.profiles add column if not exists marketing_opt_in boolean not null default false;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, phone, marketing_opt_in)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'nickname',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'phone', '')), ''),
    coalesce((new.raw_user_meta_data ->> 'marketing')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ===========================================================================
-- 6-1) 적립금은 주문당 한 번만 지급합니다.
--      취소로 회수한 뒤 다시 결제하면 다시 지급됩니다.
-- ===========================================================================
create or replace function public.award_order_points()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  earned integer;
begin
  if new.user_id is null or new.status not in ('paid', 'delivered') then
    return new;
  end if;
  if exists (
    select 1 from public.points_history
    where order_id = new.id and reason = '구매 적립' and amount > 0
  ) then
    return new;
  end if;

  earned := greatest(1, floor(new.total * 0.01)::int);
  perform set_config('app.system_update', 'on', true);

  insert into public.points_history (user_id, amount, reason, order_id)
  values (new.user_id, earned, '구매 적립', new.id);

  update public.profiles
  set points = coalesce(points, 0) + earned
  where id = new.user_id;

  return new;
end;
$$;

-- ===========================================================================
-- 7) 쿠폰 발급 (관리자만)
-- ===========================================================================
create or replace function public.issue_coupon(p_user_id uuid, p_coupon_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception '관리자만 쿠폰을 발급할 수 있습니다';
  end if;

  insert into public.user_coupons (user_id, coupon_id)
  values (p_user_id, p_coupon_id)
  on conflict (user_id, coupon_id) do nothing;

  if found then
    update public.coupons set issued_count = issued_count + 1 where id = p_coupon_id;
  end if;
  return true;
end;
$$;

revoke all on function public.issue_coupon(uuid, uuid) from public, anon;
grant execute on function public.issue_coupon(uuid, uuid) to authenticated;

-- ===========================================================================
-- 8) 회원 주문 취소 (입금대기 상태만)
-- ===========================================================================
create or replace function public.cancel_my_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.orders
  set status = 'cancelled'
  where id = p_order_id
    and user_id = auth.uid()
    and status = 'pending';

  if not found then
    raise exception '취소할 수 있는 주문이 아닙니다';
  end if;
  return true;
end;
$$;

revoke all on function public.cancel_my_order(uuid) from public, anon;
grant execute on function public.cancel_my_order(uuid) to authenticated;

-- ===========================================================================
-- 9) 쿠폰 상태 되돌리기 허용 (서버 함수만)
--    기존 보호 트리거는 사용자가 쿠폰을 되살리지 못하게 막습니다.
--    주문 취소처럼 서버가 처리하는 경우에만 풀어 줍니다.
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

  -- 서버 함수가 "app.system_update" 를 켜면 그대로 통과합니다.
  if coalesce(current_setting('app.system_update', true), '') = 'on' then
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

-- ===========================================================================
-- 10) 취소 신청 승인 시 주문도 취소
-- ===========================================================================
create or replace function public.apply_claim_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'approved' and new.type = 'cancel'
     and coalesce(old.status, '') <> 'approved' then
    update public.orders set status = 'cancelled' where id = new.order_id;
  end if;
  return new;
end;
$$;

drop trigger if exists claims_apply_approval on public.claims;
create trigger claims_apply_approval
  after update of status on public.claims
  for each row execute function public.apply_claim_approval();

-- ===========================================================================
-- 11) 문의 개인정보 차단
-- ===========================================================================
revoke select on public.inquiries from anon, authenticated;
grant select (
  id, user_id, author_name, category, title, body, status, answer, answered_at,
  created_at, updated_at, is_secret, product_id, product_name
) on public.inquiries to anon, authenticated;

-- ===========================================================================
-- 12) 내부 함수 실행 권한 정리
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
revoke all on function public.apply_claim_approval() from public, anon, authenticated;
revoke all on function public.prepare_order_item() from public, anon, authenticated;
revoke all on function public.recalc_order_totals() from public, anon, authenticated;
revoke all on function public.apply_order_benefits() from public, anon, authenticated;
revoke all on function public.apply_order_stock() from public, anon, authenticated;
revoke all on function public.apply_order_delete() from public, anon, authenticated;
revoke all on function public.restore_order_benefits(public.orders) from public, anon, authenticated;
revoke all on function public.restore_order_stock(public.orders) from public, anon, authenticated;
