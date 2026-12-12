import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { statusMeta, won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/orders")({
  component: OrdersPage,
});

const filters = [
  { id: "all", label: "전체" },
  { id: "paid", label: "결제완료" },
  { id: "preparing", label: "배송준비중" },
  { id: "shipping", label: "배송중" },
  { id: "delivered", label: "배송완료" },
  { id: "cancelled", label: "취소·환불" },
];

function OrdersPage() {
  const { orders } = useShop();
  const [active, setActive] = useState("all");
  const list = active === "all" ? orders : orders.filter((order) => order.status === active);

  return (
    <div>
      <div className="mb-4 flex gap-1 overflow-x-auto border border-line bg-white p-1 no-scrollbar">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            onClick={() => setActive(filter.id)}
            className={`shrink-0 px-3.5 py-2 text-[11.5px] transition ${
              active === filter.id ? "bg-brand text-hanji" : "text-ink-muted hover:text-ink"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.length === 0 && (
          <div className="border border-line bg-white py-16 text-center text-[12px] text-ink-muted">
            해당 상태의 주문이 없습니다.
          </div>
        )}
        {list.map((order) => {
          const meta = statusMeta(order.status);
          const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0) + order.shippingFee - order.discount;
          return (
            <article key={order.id} className="border border-line bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
                <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                  <span className="text-ink">{order.date}</span>
                  <span>주문번호 {order.orderNo}</span>
                </div>
                <span className={`border px-2 py-0.5 text-[10px] ${meta.tone}`}>{meta.label}</span>
              </div>
              <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-4">
                  <div className="h-16 w-14 shrink-0 overflow-hidden bg-hanji-soft">
                    <Image src={order.items[0]?.image || ""} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] text-ink">
                      {order.items[0]?.name || "상품 정보 없음"}
                      {order.items.length > 1 && ` 외 ${order.items.length - 1}건`}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {order.items[0]?.option || "-"} · {order.items[0]?.qty || 0}개
                    </p>
                    <p className="mt-1 text-[12px] text-ink">{won(total)}</p>
                  </div>
                </div>
                <Link
                  to="/mypage/orders/$orderId"
                  params={{ orderId: order.id }}
                  className="flex items-center justify-center gap-1 border border-line px-4 py-2 text-[11.5px] text-ink-soft transition hover:border-ink"
                >
                  주문 상세
                  <ChevronRight size={12} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}