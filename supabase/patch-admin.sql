-- 만신몰 — 관리자 계정 권한 부여
-- SQL Editor 에서 한 번 실행하세요. 여러 번 실행해도 안전합니다.
--
-- 테스트 계정
--   관리자: admin@manshinmall.test / Manshin!Admin2026
--   회원  : user@manshinmall.test  / Manshin!User2026
--
-- 일반 회원은 profiles.role 을 스스로 바꿀 수 없습니다(보호 트리거).
-- 그래서 관리자 권한은 이 SQL 로 한 번만 부여합니다.

update public.profiles
set role = 'admin', level = 'vip', name = '관리자'
where email = 'admin@manshinmall.test';

update public.profiles
set role = 'user', level = 'general', name = '테스트회원'
where email = 'user@manshinmall.test';

-- 테스트 회원에게 쿠폰 1장 발급 (마이페이지 쿠폰함 확인용)
insert into public.user_coupons (user_id, coupon_id)
select p.id, c.id
from public.profiles p
join public.coupons c on c.code = 'WELCOME5000'
where p.email = 'user@manshinmall.test'
on conflict (user_id, coupon_id) do nothing;

-- 확인용: 관리자 계정 목록
select id, email, name, role, level, status from public.profiles order by role, email;
