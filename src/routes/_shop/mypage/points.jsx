import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import MySection from "@/components/mypage/MySection";
import { fetchPointsHistory } from "@/lib/api/member";
import { won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/points")({
  component: PointsPage,
});

function PointsPage() {
  const { user } = useShop();
  const [pointsHistory, setPointsHistory] = useState([]);

  useEffect(() => {
    if (!user) return;
    fetchPointsHistory(user.id)
      .then(setPointsHistory)
      .catch(() => setPointsHistory([]));
  }, [user]);

  const earned = pointsHistory.filter((item) => item.amount > 0).reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-6">
      <div className="border border-line bg-white p-6">
        <p className="text-[11px] text-ink-muted">사용 가능한 적립금</p>
        <p className="mt-2 font-display text-[28px] font-semibold text-ink">{won(user?.points || 0)}</p>
        <div className="mt-4 flex gap-6 border-t border-line pt-4 text-[11.5px]">
          <span className="text-ink-muted">
            기간 내 적립 <span className="ml-1 text-ink">{won(earned)}</span>
          </span>
          <span className="text-ink-muted">
            소멸 예정 <span className="ml-1 text-crimson">{won(0)}</span>
          </span>
        </div>
        <p className="mt-4 text-[10.5px] text-ink-muted">
          적립금은 5,000원 이상부터 결제 시 사용할 수 있으며, 일부 상품은 사용이 제한됩니다.
        </p>
      </div>

      <MySection title="적립금 내역" description="최근 6개월간의 적립과 사용 기록입니다.">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-line text-left text-[10.5px] text-ink-muted">
              <th className="pb-2 font-normal">일자</th>
              <th className="pb-2 font-normal">내용</th>
              <th className="pb-2 text-right font-normal">적립금</th>
            </tr>
          </thead>
          <tbody>
            {pointsHistory.length === 0 && (
              <tr>
                <td colSpan={3} className="py-6 text-center text-ink-muted">
                  적립금 내역이 없습니다.
                </td>
              </tr>
            )}
            {pointsHistory.map((row) => (
              <tr key={row.id} className="border-b border-line/60 last:border-0">
                <td className="py-3 text-ink-muted">{row.date}</td>
                <td className="py-3 text-ink-soft">{row.reason}</td>
                <td className={`py-3 text-right ${row.amount > 0 ? "text-ink" : "text-crimson"}`}>
                  {row.amount > 0 ? "+" : ""}
                  {won(row.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </MySection>
    </div>
  );
}
