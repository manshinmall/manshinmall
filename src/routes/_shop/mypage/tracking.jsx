import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import MySection from "@/components/mypage/MySection";
import { useShop } from "@/lib/shopStore";
import { statusMeta } from "@/lib/format";

export const Route = createFileRoute("/_shop/mypage/tracking")({
  component: TrackingPage,
});

const steps = [
  { id: "paid", label: "결제완료" },
  { id: "preparing", label: "상품준비" },
  { id: "shipping", label: "배송중" },
  { id: "delivered", label: "배송완료" },
];

function TrackingPage() {
  const { orders } = useShop();
  const trackable = orders.filter((order) => order.tracking);
  const [selected, setSelected] = useState(trackable[0]?.id || "");
  const order = orders.find((item) => item.id === selected);
  const currentIndex = order ? steps.findIndex((step) => step.id === order.status) : -1;

  return (
    <div className="space-y-6">
      <MySection title="배송 조회" description="출고된 주문의 배송 상태를 확인할 수 있습니다.">
        <select
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          aria-label="주문 선택"
          className="h-11 w-full max-w-md border border-line bg-white px-3 text-[12px] text-ink focus:border-gilt focus:outline-none"
        >
          <option value="">주문을 선택해 주세요</option>
          {trackable.map((item) => (
            <option key={item.id} value={item.id}>
              {item.orderNo} · {item.items[0]?.name || "상품 정보 없음"}
            </option>
          ))}
        </select>

        {order && (
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div>
                <p className="text-[11px] text-ink-muted">{order.date}</p>
                <p className="mt-1 text-[13px] text-ink">{order.orderNo}</p>
              </div>
              <div className="text-right text-[11px]">
                <p className="text-ink-muted">{order.courier}</p>
                <p className="text-ink">{order.tracking}</p>
              </div>
            </div>

            <ol className="mt-8 flex items-start justify-between">
              {steps.map((step, index) => {
                const done = index <= currentIndex;
                return (
                  <li key={step.id} className="relative flex flex-1 flex-col items-center">
                    {index < steps.length - 1 && (
                      <span
                        className={`absolute left-1/2 top-4 h-px w-full ${
                          index < currentIndex ? "bg-crimson" : "bg-line"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border ${
                        done ? "border-crimson bg-crimson text-white" : "border-line bg-white text-ink-muted"
                      }`}
                    >
                      {done ? <Check size={13} /> : <span className="text-[10px]">{index + 1}</span>}
                    </span>
                    <span className={`mt-2 text-[11px] ${done ? "text-ink" : "text-ink-muted"}`}>
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-8 border border-line bg-hanji-soft p-4 text-[11.5px] leading-relaxed text-ink-soft">
              <p className="text-ink">배송 상태: {statusMeta(order.status).label}</p>
              <p className="mt-1">받는 분 {order.recipient} · {order.address}</p>
              <p className="mt-1 text-ink-muted">
                송장 정보는 택배사 사정에 따라 반영이 늦어질 수 있습니다.
              </p>
            </div>
          </div>
        )}
      </MySection>
    </div>
  );
}