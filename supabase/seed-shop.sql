-- 만신몰 쇼핑몰 — 추가 시드 데이터
-- 실행 순서: supabase/schema.sql → supabase/seed.sql → supabase/schema-shop.sql → 이 파일
-- 여러 번 실행해도 안전합니다. 이미 데이터가 있으면 건너뜁니다.

-- 쇼핑몰 기본 정보 -----------------------------------------------------------
insert into public.site_settings
  (id, shop_name, domain, phone, email, address, business_no, mail_order_no, ceo,
   shipping_fee, free_shipping, return_period, return_policy)
values
  (1, '만신몰', 'sinmyeongdang.kr', '02-1234-5678', 'help@sinmyeongdang.kr',
   '서울특별시 종로구 북촌로 00길 12, 2층', '123-45-67890', '2026-서울종로-0001', '김신명',
   3500, 50000, 7,
   '수령 후 7일 이내 교환·반품이 가능합니다. 주문 제작 상품과 개봉한 소모품은 제외됩니다.')
on conflict (id) do nothing;

-- FAQ ----------------------------------------------------------------------
insert into public.faqs (category, question, answer, sort_order)
select v.category, v.question, v.answer, v.sort_order
from (values
  ('배송', '배송은 얼마나 걸리나요?',
   '결제 확인 후 영업일 기준 1~3일 내 출고됩니다. 제작이 필요한 무복과 신상은 7~14일이 소요되며, 주문 시 안내드립니다. 5만원 이상 구매 시 배송비는 무료입니다.', 0),
  ('배송', '제주·도서산간도 배송되나요?',
   '가능합니다. 제주 및 도서산간 지역은 추가 배송비 3,000원이 발생하며, 일부 대형 제상은 배송이 제한될 수 있습니다.', 1),
  ('주문', '무복 사이즈를 어떻게 선택해야 하나요?',
   '상품 상세의 사이즈 표를 참고하시고, 의례 시 겹쳐 입는 옷이 있다면 한 치수 크게 선택하시는 것을 권합니다. 정확한 상담이 필요하시면 1:1 문의로 키와 어깨너비를 남겨주세요.', 2),
  ('주문', '주문 후 옵션을 변경할 수 있나요?',
   '출고 전이라면 변경 가능합니다. 상품 준비가 시작되면 변경이 어려우므로 고객센터로 빠르게 연락 주세요.', 3),
  ('교환·반품', '교환과 반품은 어떻게 하나요?',
   '수령 후 7일 이내에 고객센터로 접수해 주세요. 단순 변심의 경우 왕복 배송비가 발생하며, 주문 제작 상품과 개봉한 소모품은 교환·반품이 제한됩니다.', 4),
  ('교환·반품', '제품에 하자가 있는 경우 어떻게 처리되나요?',
   '수령 후 7일 이내 사진과 함께 접수해 주시면 확인 후 교환 또는 환불로 처리해 드립니다. 이 경우 배송비는 만신몰이 부담합니다.', 5),
  ('회원', '도매회원은 어떻게 신청하나요?',
   '회원가입 후 1:1 문의로 사업자등록증을 첨부해 주시면 확인 후 도매회원으로 전환해 드립니다. 도매 단가와 배송 조건은 별도 안내드립니다.', 6),
  ('회원', '적립금은 어떻게 사용하나요?',
   '구매 금액의 1~3%가 적립되며, 5,000원 이상부터 결제 시 사용할 수 있습니다. 적립금은 마이페이지 > 적립금 내역에서 확인하실 수 있습니다.', 7)
) as v (category, question, answer, sort_order)
where not exists (select 1 from public.faqs);

-- 쿠폰 ---------------------------------------------------------------------
insert into public.coupons
  (code, name, type, value, min_order, target, starts_at, ends_at, is_active, issued_count, used_count)
values
  ('WELCOME5000', '신규 가입 5,000원 할인', 'fixed', 5000, 30000, '신규회원', '2026-01-01', '2026-12-31', true, 1840, 962),
  ('WINTER15', '겨울 시즌 15% 할인', 'percent', 15, 100000, '전체회원', '2026-12-01', '2026-12-31', true, 5200, 1284),
  ('ROBE30000', '무복 구매 30,000원 할인', 'fixed', 30000, 500000, 'VIP회원', '2026-11-15', '2026-12-15', true, 320, 88),
  ('WHOLESALE10', '도매회원 10% 상시 할인', 'percent', 10, 0, '도매회원', null, null, true, 128, 412),
  ('SPRING3000', '봄맞이 3,000원 할인', 'fixed', 3000, 20000, '전체회원', '2026-03-01', '2026-05-31', false, 2400, 1910)
on conflict (code) do nothing;

-- 배너 (홈 상단) -----------------------------------------------------------
insert into public.banners (title, subtitle, image_url, link_url, placement, starts_at, ends_at, is_visible, sort_order)
select v.title, v.subtitle, v.image_url, v.link_url, v.placement, v.starts_at::date, v.ends_at::date, v.is_visible, v.sort_order
from (values
  ('2026 겨울 컬렉션 · 무복', '의례의 격을 세우는 명주 무복', 'https://media.base44.com/images/public/6b14cbba7fab6555b9958199/e5627e259cb258e01c6eab1ef8667bac_generated_18b5fdc6.png', '/products?category=clothing', 'main_top', '2026-12-01', '2026-12-31', true, 0),
  ('장인의 손끝 · 무구 부채', '신을 부르고 청신하는 부채', 'https://media.base44.com/images/public/6b14cbba7fab6555b9958199/5675cb4c31c8f9efe1ac5a0a6fe16daa_generated_5f221a86.png', '/products?category=fans', 'main_top', '2026-12-01', '2026-12-31', true, 1),
  ('신당을 위한 제안 · 제기', '제상의 격을 결정하는 제기', 'https://media.base44.com/images/public/6b14cbba7fab6555b9958199/16b9e29df1499c4c1e8171bb1fb08d48_generated_9fde98f8.png', '/products?category=tableware', 'main_top', '2026-11-20', '2026-12-31', true, 2),
  ('겨울 기도 준비 프로모션', '초와 향, 부적 재료까지', 'https://media.base44.com/images/public/6b14cbba7fab6555b9958199/ac48fdaab09ad020ca4d57b67d652722_generated_9edb9dd5.png', '/products?category=prayer', 'main_middle', '2026-12-01', '2026-12-20', false, 3)
) as v (title, subtitle, image_url, link_url, placement, starts_at, ends_at, is_visible, sort_order)
where not exists (select 1 from public.banners);

-- 홈 섹션 노출 설정 ---------------------------------------------------------
insert into public.home_sections (id, name, is_visible, sort_order)
values
  ('best', '베스트 상품', true, 0),
  ('new', '신상품', true, 1),
  ('recommend', '추천 상품', true, 2),
  ('popular', '인기 상품', true, 3),
  ('promo', '기획전 배너', true, 4),
  ('reviews', '고객 후기', true, 5),
  ('notices', '공지사항', true, 6)
on conflict (id) do nothing;
