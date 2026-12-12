-- 만신몰 — 주문 생성 권한 (안전한 기본값)
-- 이 파일은 예전에 결제완료(paid) 주문과 비회원 직접 쓰기를 허용했습니다.
-- 지금은 그 규칙을 쓰지 않습니다. 이 파일을 다시 실행해도 구멍이 열리지 않도록,
-- 주문은 입금대기(pending)로만 만들고 비회원은 서버 함수만 쓰게 합니다.
-- 최종 규칙은 supabase/patch-final.sql 에서 다시 적용됩니다.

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
