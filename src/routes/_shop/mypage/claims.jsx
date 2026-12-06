import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import MySection from "@/components/mypage/MySection";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/claims")({
  component: ClaimsPage,
});

const claimTypes = [
  { id: "cancel", label: "주문 취소" },
  { id: "exchange", label: "교환 신청" },
  { id: "return", label: "반품 신청" },
];

function ClaimsPage() {
  const { orders } = useShop();
  const eligible = orders.filter((order) => !["cancelled", "refunded"].includes(order.status));
  const [form, setForm] = useState({ orderId: "", type: "cancel", reason: "" });

  const submit = () => {
    if (!form.orderId) return toast.error("주문을 선택해 주세요");
    if (!form.reason.trim()) return toast.error("사유를 입력해 주세요");
    toast.success("접수되었습니다", { description: "확인 후 순차적으로 안내드립니다." });
    setForm({ orderId: "", type: "cancel", reason: "" });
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
                  {order.orderNo} · {order.items[0].name}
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
          {[
            { id: "cl01", date: "2026-11-18", order: "20261115-0231", type: "반품", status: "처리완료" },
            { id: "cl02", date: "2026-10-02", order: "20260930-0188", type: "교환", status: "처리완료" },
          ].map((claim) => (
            <li key={claim.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-ink">
                  {claim.type} · {claim.order}
                </p>
                <p className="mt-0.5 text-[10.5px] text-ink-muted">{claim.date}</p>
              </div>
              <span className="border border-line px-2 py-0.5 text-[10px] text-ink-muted">
                {claim.status}
              </span>
            </li>
          ))}
        </ul>
      </MySection>
    </div>
  );
}