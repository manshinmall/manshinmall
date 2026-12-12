-- 만신몰 — 관리자 권한 부여 (수정본)
-- SQL Editor 에서 실행하세요. 여러 번 실행해도 안전합니다.
--
-- 이전 patch-admin.sql 이 적용되지 않은 이유:
--   profiles 의 보호 트리거(protect_profile_fields)가 role 을 되돌립니다.
--   SQL Editor 에는 로그인 사용자(auth.uid())가 없어서 "관리자 아님"으로 판단되기 때문입니다.
--
-- 이 파일이 하는 일
--   1) 보호 트리거를 고칩니다. (로그인 사용자가 없으면 보호를 건너뜁니다)
--   2) 관리자 계정을 승격합니다.
--   3) 테스트 회원에게 쿠폰을 발급합니다.

-- 1) 트리거 함수 교체 ---------------------------------------------------------
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- 로그인 사용자가 없는 신뢰된 실행(SQL Editor, 서버 작업)은 그대로 통과시킵니다.
  if auth.uid() is null then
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

-- 2) 관리자 계정 승격 ---------------------------------------------------------
-- 트리거를 잠시 끄고 수행합니다. (이중 안전장치)
alter table public.profiles disable trigger profiles_protect_fields;

update public.profiles
set role = 'admin', level = 'vip', name = '관리자'
where email = 'admin@manshinmall.test';

update public.profiles
set role = 'user', level = 'general', name = '테스트회원'
where email = 'user@manshinmall.test';

alter table public.profiles enable trigger profiles_protect_fields;

-- 3) 테스트 회원 쿠폰 발급 ----------------------------------------------------
insert into public.user_coupons (user_id, coupon_id)
select p.id, c.id
from public.profiles p
join public.coupons c on c.code = 'WELCOME5000'
where p.email = 'user@manshinmall.test'
on conflict (user_id, coupon_id) do nothing;

-- 4) 게시판 삭제 권한 (본인 글 / 관리자) ------------------------------------
drop policy if exists inquiries_delete_own on public.inquiries;
create policy inquiries_delete_own on public.inquiries
  for delete using (user_id = auth.uid() or public.is_admin());

-- 5) 결과 확인 (role 이 admin 이어야 합니다) ----------------------------------
select email, name, role, level, status, (select count(*) from public.user_coupons uc where uc.user_id = p.id) as coupons
from public.profiles p
order by role, email;
