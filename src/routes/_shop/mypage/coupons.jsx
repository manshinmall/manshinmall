import { Link, createFileRoute } from "@tanstack/react-router";
import MySection from "@/components/mypage/MySection";
import { myCoupons } from "@/lib/content";
import { won } from "@/lib/format";

export const Route = createFileRoute("/_shop/mypage/coupons")({
  component: CouponsPage,
});

function CouponsPage() {
  const available = myCoupons.filter((coupon) => !coupon.used);
  const used = myCoupons.filter((coupon) => coupon.used);

  return (
    <div className="space-y-6">
      <MySection title="사용 가능한 쿠폰" description={`총 ${available.length}장`}>
        <div className="grid gap-3 sm:grid-cols-2">
          {available.map((coupon) => (
            <div key={coupon.id} className="border border-ink/15 bg-hanji-soft p-5">
              <p className="text-[10px] tracking-[0.18em] text-crimson">
                {coupon.type === "fixed" ? "금액 할인" : "정률 할인"}
              </p>
              <p className="mt-2 font-display text-[22px] font-semibold text-ink">
                {coupon.type === "fixed" ? won(coupon.value) : `${coupon.value}%`}
              </p>
              <p className="mt-1 text-[12.5px] text-ink-soft">{coupon.name}</p>
              <div className="mt-3 space-y-0.5 border-t border-line pt-3 text-[10.5px] text-ink-muted">
                <p>최소 주문 {won(coupon.minOrder)} 이상</p>
                <p>{coupon.period}</p>
              </div>
            </div>
          ))}
          {available.length === 0 && (
            <p className="text-[12px] text-ink-muted">사용 가능한 쿠폰이 없습니다.</p>
          )}
        </div>
      </MySection>

      <MySection title="사용 완료 · 만료 쿠폰">
        <ul className="divide-y divide-line">
          {used.map((coupon) => (
            <li key={coupon.id} className="flex items-center justify-between py-3 text-[12px]">
              <div>
                <p className="text-ink-muted">{coupon.name}</p>
                <p className="mt-0.5 text-[10.5px] text-ink-muted">{coupon.period}</p>
              </div>
              <span className="border border-line px-2 py-0.5 text-[10px] text-ink-muted">사용완료</span>
            </li>
          ))}
          <li className="flex items-center justify-between py-3 text-[12px]">
            <div>
              <p className="text-ink-muted">봄맞이 3,000원 할인</p>
              <p className="mt-0.5 text-[10.5px] text-ink-muted">2026-05-31 까지</p>
            </div>
            <span className="border border-line px-2 py-0.5 text-[10px] text-ink-muted">기간만료</span>
          </li>
        </ul>
        <Link to="/products" className="mt-4 inline-block text-[11.5px] text-crimson underline">
          쿠폰 사용하러 가기
        </Link>
      </MySection>
    </div>
  );
}