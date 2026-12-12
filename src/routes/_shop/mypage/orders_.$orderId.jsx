import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { cancelMyOrder } from "@/lib/api/orders";
import { statusMeta, won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/orders_/$orderId")({
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const { orders, refreshOrders } = useShop();
  const [cancelling, setCancelling] = useState(false);
  const order = orders.find((item) => item.id === orderId);

  const cancelOrder = async () => {
    if (!window.confirm("이 주문을 취소할까요?")) return;
    setCancelling(true);
    try {
      await cancelMyOrder(order.id);
      await refreshOrders();
      toast.success("주문을 취소했습니다");
    } catch (error) {
      toast.error("주문을 취소하지 못했습니다", { description: error.message });
    } finally {
      setCancelling(false);
    }
  };

  if (!order) {
    return (
      <div className="border border-line bg-white py-20 text-center">
        <p className="font-display text-[17px] text-ink">주문을 찾을 수 없습니다</p>
        <Link to="/mypage/orders" className="mt-4 inline-block text-[12px] text-crimson underline">
          주문 내역으로 이동
        </Link>
      </div>
    );
  }

  const meta = statusMeta(order.status);
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal + order.shippingFee - order.discount;

  return (
    <div className="space-y-4">
      <div className="border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <p className="text-[11px] text-ink-muted">{order.date} 주문</p>
            <p className="mt-1 font-display text-[17px] text-ink">{order.orderNo}</p>
          </div>
          <span className={`border px-2.5 py-1 text-[11px] ${meta.tone}`}>{meta.label}</span>
        </div>

        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.option}`} className="flex items-center gap-4 px-5 py-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden bg-hanji-soft">
                <Image src={item.image} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  to="/products/$productId"
                  params={{ productId: item.productId }}
                  className="line-clamp-2 text-[12.5px] text-ink hover:text-crimson"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-[11px] text-ink-muted">
                  {item.option} · {item.qty}개
                </p>
                <p className="mt-1 text-[12px] text-ink">{won(item.price * item.qty)}</p>
              </div>
              <Link
                to="/support/reviews/new"
                search={{ product: item.productId }}
                className="hidden shrink-0 border border-line px-3 py-1.5 text-[10.5px] text-ink-soft transition hover:border-ink sm:block"
              >
                후기 작성
              </Link>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-line px-5 py-4 text-[12px]">
          <div className="flex justify-between">
            <dt className="text-ink-muted">상품 금액</dt>
            <dd className="text-ink">{won(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">배송비</dt>
            <dd className="text-ink">{order.shippingFee === 0 ? "무료" : won(order.shippingFee)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">할인</dt>
            <dd className="text-crimson">-{won(order.discount)}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-line pt-2">
            <dt className="text-ink-muted">총 결제 금액</dt>
            <dd className="font-display text-[20px] font-semibold text-crimson">{won(total)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="border border-line bg-white p-5">
          <h3 className="font-display text-[14px] text-ink">배송 정보</h3>
          <dl className="mt-3 space-y-2 text-[11.5px]">
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">받는 분</dt>
              <dd className="text-ink">{order.recipient}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">연락처</dt>
              <dd className="text-ink">{order.phone}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">주소</dt>
              <dd className="text-ink">{order.address}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">요청사항</dt>
              <dd className="text-ink">{order.memo || "-"}</dd>
            </div>
          </dl>
        </section>

        <section className="border border-line bg-white p-5">
          <h3 className="font-display text-[14px] text-ink">배송 조회</h3>
          <dl className="mt-3 space-y-2 text-[11.5px]">
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">택배사</dt>
              <dd className="text-ink">{order.courier || "미배정"}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">송장번호</dt>
              <dd className="text-ink">{order.tracking || "출고 후 등록됩니다."}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">결제 수단</dt>
              <dd className="text-ink">{order.payMethod}</dd>
            </div>
          </dl>
          <div className="mt-4 flex gap-2">
            {order.status === "pending" && (
              <button
                type="button"
                onClick={cancelOrder}
                disabled={cancelling}
                className="border border-line px-3.5 py-2 text-[11px] text-crimson transition hover:border-crimson disabled:opacity-50"
              >
                {cancelling ? "취소 중" : "주문 취소"}
              </button>
            )}
            <Link
              to="/mypage/claims"
              className="border border-line px-3.5 py-2 text-[11px] text-ink-soft transition hover:border-ink"
            >
              취소·반품 신청
            </Link>
            <Link
              to="/support/inquiries/new"
              className="border border-line px-3.5 py-2 text-[11px] text-ink-soft transition hover:border-ink"
            >
              문의하기
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}