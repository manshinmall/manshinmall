import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import MySection from "@/components/mypage/MySection";
import { createClaim, fetchClaims } from "@/lib/api/orders";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/claims")({
  component: ClaimsPage,
});

const claimTypes = [
  { id: "cancel", label: "주문 취소" },
  { id: "exchange", label: "교환 신청" },
  { id: "return", label: "반품 신청" },
];

const claimStatus = {
  requested: "접수",
  approved: "승인",
  rejected: "반려",
  completed: "처리완료",
};

const claimTypeLabel = { cancel: "취소", exchange: "교환", return: "반품" };

function ClaimsPage() {
  const { orders, user } = useShop();
  const eligible = orders.filter((order) => !["cancelled", "refunded"].includes(order.status));
  const [form, setForm] = useState({ orderId: "", type: "cancel", reason: "" });
  const [claims, setClaims] = useState([]);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      setClaims(await fetchClaims(user.id));
    } catch {
      setClaims([]);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async () => {
    if (!user) return toast.error("로그인 후 이용할 수 있습니다");
    if (!form.orderId) return toast.error("주문을 선택해 주세요");
    if (!form.reason.trim()) return toast.error("사유를 입력해 주세요");
    try {
      await createClaim({ orderId: form.orderId, userId: user.id, type: form.type, reason: form.reason });
      await load();
      setForm({ orderId: "", type: "cancel", reason: "" });
      toast.success("접수되었습니다", { description: "확인 후 순차적으로 안내드립니다." });
    } catch (error) {
      toast.error("접수에 실패했습니다", { description: error.message });
    }
  };

  return (
    <div className="space-y-6">
      <MySection title="취소·교환·반품 신청" description="수령 후 7일 이내에 접수할 수 있습니다.">
        <div className="max-w-xl space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="order">
              주문 선택
            </label>
            <select
              id="order"
              value={form.orderId}
              onChange={(event) => setForm((prev) => ({ ...prev, orderId: event.target.value }))}
              className="h-11 w-full border border-line bg-white px-3 text-[12px] focus:border-gilt focus:outline-none"
            >
              <option value="">주문을 선택해 주세요</option>
              {eligible.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.orderNo} · {order.items[0]?.name || "주문"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] text-ink-muted">신청 유형</p>
            <div className="flex gap-1.5">
              {claimTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, type: type.id }))}
                  className={`flex-1 border py-2 text-[11.5px] transition ${
                    form.type === type.id
                      ? "border-ink bg-brand text-hanji"
                      : "border-line bg-white text-ink-soft hover:border-ink"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="reason">
              사유
            </label>
            <textarea
              id="reason"
              rows={4}
              value={form.reason}
              onChange={(event) => setForm((prev) => ({ ...prev, reason: event.target.value }))}
              placeholder="사유를 자세히 적어주세요"
              className="w-full border border-line bg-white p-3 text-[12px] focus:border-gilt focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={submit}
            className="bg-brand px-6 py-3 text-[12px] text-hanji transition hover:bg-crimson"
          >
            신청하기
          </button>
        </div>
      </MySection>

      <MySection title="접수 내역" description="최근 접수한 취소·반품 요청입니다.">
        <ul className="divide-y divide-line text-[12px]">
          {claims.length === 0 && <li className="py-4 text-ink-muted">접수 내역이 없습니다.</li>}
          {claims.map((claim) => (
            <li key={claim.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-ink">
                  {claimTypeLabel[claim.type]} · {String(claim.created_at).slice(0, 10)}
                </p>
                <p className="mt-0.5 text-[10.5px] text-ink-muted">{claim.reason}</p>
              </div>
              <span className="border border-line px-2 py-0.5 text-[10px] text-ink-muted">
                {claimStatus[claim.status] || claim.status}
              </span>
            </li>
          ))}
        </ul>
      </MySection>
    </div>
  );
}
