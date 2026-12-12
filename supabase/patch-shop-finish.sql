-- 만신몰 — DB 연동 마무리용 SQL (비회원 조회·공지 조회수·적립금·회원 탈퇴)
-- SQL Editor 에서 한 번 실행하세요. 여러 번 실행해도 안전합니다.
-- 실행 순서: 이 파일 다음에 patch-security.sql 을 실행하세요.

-- ===========================================================================
-- 0) 시스템 업데이트 허용 스위치
--    profiles 보호 트리거는 일반 회원이 role/points/level/status 를 바꾸지 못하게 막습니다.
--    아래 함수들이 스스로 바꿀 수 있도록 트리거에 통과 표시를 둡니다.
--    (patch-security.sql 이 같은 함수를 더 엄격한 버전으로 다시 정의합니다)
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
  end if;
  return new;
end;
$$;

-- ===========================================================================
-- 1) 비회원 주문 조회 (주문번호 + 주문 시 이메일)
-- ===========================================================================
create or replace function public.lookup_guest_order(p_order_no text, p_email text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'order_no', o.order_no,
    'status', o.status,
    'total', o.total,
    'created_at', o.created_at,
    'receiver_name', o.receiver_name,
    'pay_method', o.pay_method,
    'courier', o.courier,
    'tracking_no', o.tracking_no,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object('name', i.name, 'qty', i.qty, 'price', i.unit_price))
      from public.order_items i
      where i.order_id = o.id
    ), '[]'::jsonb)
  )
  from public.orders o
  where o.order_no = trim(p_order_no)
    and lower(coalesce(o.buyer_email, '')) = lower(trim(p_email))
  limit 1;
$$;

grant execute on function public.lookup_guest_order(text, text) to anon, authenticated;

-- ===========================================================================
-- 2) 공지 조회수 1 증가
-- ===========================================================================
create or replace function public.increment_notice_view(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.notices set views = views + 1 where id = p_id;
$$;

grant execute on function public.increment_notice_view(uuid) to anon, authenticated;

-- ===========================================================================
-- 3) 회원 탈퇴 (본인 계정)
-- ===========================================================================
create or replace function public.withdraw_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception '로그인이 필요합니다';
  end if;

  perform set_config('app.system_update', 'on', true);

  update public.profiles
  set status = 'blocked',
      withdrawn_at = now(),
      name = '(탈퇴회원)'
  where id = me;
end;
$$;

grant execute on function public.withdraw_my_account() to authenticated;

-- ===========================================================================
-- 4) 주문 적립금 (결제완료·배송완료 시 결제금액의 1%, 주문당 1회)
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
  if new.user_id is null then
    return new;
  end if;
  if new.status not in ('paid', 'delivered') then
    return new;
  end if;
  if exists (select 1 from public.points_history where order_id = new.id) then
    return new;
  end if;

  earned := greatest(1, floor(new.total * 0.01)::int);
  if earned <= 0 then
    return new;
  end if;

  perform set_config('app.system_update', 'on', true);

  insert into public.points_history (user_id, amount, reason, order_id)
  values (new.user_id, earned, '구매 적립', new.id);

  update public.profiles
  set points = coalesce(points, 0) + earned
  where id = new.user_id;

  return new;
end;
$$;

drop trigger if exists orders_award_points on public.orders;
create trigger orders_award_points
  after insert or update of status on public.orders
  for each row execute function public.award_order_points();

-- ===========================================================================
-- 5) 아이디 찾기 / 비밀번호 재설정 (이름 + 휴대폰 번호)
-- ===========================================================================
create or replace function public.find_login_email(p_name text, p_phone text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'email', regexp_replace(p.email, '^(.)(.*)(@.*)$', '\1*****\3'),
    'created_at', p.created_at
  )
  from public.profiles p
  where lower(trim(p.name)) = lower(trim(p_name))
    and coalesce(p.phone, '') <> ''
    and regexp_replace(coalesce(p_phone, ''), '\D', '', 'g') <> ''
    and regexp_replace(coalesce(p.phone, ''), '\D', '', 'g')
        = regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')
    and p.withdrawn_at is null
  limit 1;
$$;

grant execute on function public.find_login_email(text, text) to anon, authenticated;

-- ===========================================================================
-- 6) 확인
-- ===========================================================================
select 'lookup_guest_order' as fn, pg_get_function_identity_arguments(p.oid) as args
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('lookup_guest_order', 'increment_notice_view', 'withdraw_my_account')
order by fn;
