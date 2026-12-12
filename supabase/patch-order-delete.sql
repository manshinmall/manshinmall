-- 만신몰 — 주문 삭제 권한 (관리자) 및 테스트 주문 정리
-- SQL Editor 에서 실행하세요. 여러 번 실행해도 안전합니다.
--
-- 이유: orders 테이블에는 DELETE 정책이 없어서 관리자도 주문을 지울 수 없습니다.

grant delete on public.orders to authenticated;

drop policy if exists orders_delete_admin on public.orders;
create policy orders_delete_admin on public.orders
  for delete using (public.is_admin());

-- 테스트 주문 정리 (자동 테스트·화면 테스트에서 만든 주문)
delete from public.orders
where order_no like 'AUTO%'
   or order_no like 'DIAG%'
   or order_no like 'TEST-%'
   or buyer_email = 'user@manshinmall.test';

-- 현재 남은 주문 확인
select order_no, status, total, buyer_email, created_at from public.orders order by created_at desc;