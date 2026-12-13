# 데이터베이스 파일 안내

Supabase SQL Editor에서 **아래 순서대로** 실행합니다. 모든 파일은 여러 번 실행해도 안전합니다.

| 순서 | 파일 | 내용 |
| --- | --- | --- |
| 1 | `schema.sql` | 기본 테이블, 인증 트리거, RLS |
| 2 | `schema-shop.sql` | 쇼핑몰 컬럼·정책(쿠폰, 적립금, 클레임, 문의, 배너, 설정) |
| 3 | `seed.sql` / `seed-shop.sql` | 예시 상품·게시글 |
| 4 | `patch-*.sql` | 기능 패치 (주문 저장, 관리자 화면, 카테고리, 적립금, 비회원 조회 등) |
| 5 | `patch-security.sql` | 보안 패치 |
| 6 | `patch-final.sql` | **결제·재고·쿠폰·후기 최종 규칙** |
| 7 | `patch-tanghwa.sql` | **탱화 출력·주문제작. 항상 마지막에 실행** (완성작 상품, `tanghwa_orders`, `tanghwa-files` 버킷) |

## 주문 처리 흐름 (`patch-final.sql`)

1. 주문은 `pending`(입금대기)으로 만들어집니다.
2. 주문 상품이 들어오면 서버가 상품 가격·합계·배송비·쿠폰 할인을 다시 계산합니다.
3. 관리자가 입금을 확인해 `paid`로 바꾸면 재고가 줄고 판매량이 늘며 적립금 1%가 쌓입니다.
4. 취소·환불이 되면 재고·판매량·적립금·쿠폰이 모두 원래대로 돌아갑니다.
5. 취소 신청을 승인하면 주문도 자동으로 취소됩니다.

주문 테이블의 트리거는 역할이 하나씩입니다.

| 트리거 | 역할 |
| --- | --- |
| `orders_guard_amounts` | 쿠폰·적립금 한도를 확인 |
| `orders_set_total` | 총액 계산 |
| `orders_apply_benefits` | 쿠폰 사용 처리, 적립금 차감 |
| `orders_award_points` | 결제완료 시 적립금 1% 지급 |
| `orders_apply_stock_update` | 결제완료 시 재고 차감, 상태가 되돌아가면 재고 복구, 취소·환불 시 환급 |
| `orders_release_on_delete` | 관리자가 주문을 삭제해도 재고·적립금·쿠폰을 복구 |

## 보안 규칙 요약 (`patch-security.sql` + `patch-final.sql`)

- 일반 회원은 자기 프로필의 이름·휴대폰만 바꿀 수 있습니다. 등급·적립금·권한·상태는 서버 함수만 바꿉니다.
- 후기 작성자 이름은 프로필 이름으로 고정되고, 공개 여부는 관리자만 바꿉니다.
- 주문 금액은 서버가 다시 계산합니다. 쿠폰 할인은 쿠폰 정의로 계산하고, 적립금은 보유량까지만 씁니다.
- 주문이 만들어지면 쿠폰은 자동으로 사용 처리되고 적립금은 자동으로 차감됩니다.
- 비회원 주문은 `create_guest_order` 함수로만 저장합니다. 비회원은 주문 테이블을 직접 읽거나 쓰지 못합니다.
- 문의의 이메일·휴대폰은 비회원과 회원 모두 읽을 수 없습니다. 화면에는 제목·작성자·내용만 나옵니다.
- 이미지 업로드는 관리자만, 이미지 파일 5MB 이하만 허용합니다.
- 내부 함수(트리거, 평점 동기화, 주문 계산)는 브라우저에서 직접 부를 수 없습니다.

## 적용 확인 (SQL Editor)

패치가 들어갔는지 아래 쿼리로 확인합니다. 11개 함수와 6개 트리거가 모두 나와야 합니다.

```sql
select proname
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and proname in ('create_guest_order','lookup_guest_order','cancel_my_order','issue_coupon',
                  'award_order_points','find_login_email','increment_notice_view','apply_order_stock',
                  'apply_order_benefits','recalc_order_totals','restore_order_benefits')
order by 1;

select tgname
from pg_trigger t join pg_class c on c.oid = t.tgrelid
where c.relname = 'orders' and not t.tgisinternal
order by 1;
```

빠진 함수가 있으면 위 표의 순서대로 `patch-*.sql` → `patch-security.sql` → `patch-final.sql`을 실행합니다.

## 관리자 권한

관리자 여부는 `profiles.role = 'admin'`으로 판단합니다(`public.is_admin()`).
화면의 관리자 가드는 편의를 위한 것이고, 실제 차단은 RLS와 위 함수들이 합니다.
