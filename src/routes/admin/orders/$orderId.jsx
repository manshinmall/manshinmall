import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { updateOrderStatus } from "@/lib/api/admin";
import { fetchOrder } from "@/lib/api/orders";
import { statusMeta, won } from "@/lib/format";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/orders/$orderId")({
  component: AdminOrderDetail,
});

const statusOptions = [
  { id: "pending", label: "입금대기" },
  { id: "paid", label: "결제완료" },
  { id: "preparing", label: "배송준비중" },
  { id: "shipping", label: "배송중" },
  { id: "delivered", label: "배송완료" },
  { id: "cancelled", label: "취소" },
  { id: "refunded", label: "환불완료" },
];

function AdminOrderDetail() {
  const { orderId } = Route.useParams();
  const { data: order, setData: setOrder, loading } = useAsyncData(() => fetchOrder(orderId), {
    key: orderId,
    errorMessage: "주문을 불러오지 못했습니다",
  });
  const [status, setStatus] = useState("paid");
  const [tracking, setTracking] = useState("");
  const [courier, setCourier] = useState("CJ대한통운");

  useEffect(() => {
    if (!order) return;
    setStatus(order.status);
    setTracking(order.tracking || "");
    setCourier(order.courier || "CJ대한통운");
  }, [order]);

  const saveStatus = async () => {
    try {
      await updateOrderStatus(orderId, status, { courier, trackingNo: tracking });
      setOrder({ ...order, status, tracking, courier });
      toast.success("주문 상태를 저장했습니다", {
        description: `${statusOptions.find((item) => item.id === status)?.label} · ${tracking || "송장 미등록"}`,
      });
    } catch (error) {
      toast.error("저장에 실패했습니다", { description: error.message });
    }
  };

  if (loading) {
    return (
      <div className="rounded border border-[#E5E8EB] bg-white py-20 text-center text-[12px] text-ink-muted">
        불러오는 중입니다.
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded border border-[#E5E8EB] bg-white py-20 text-center text-[12px] text-ink-muted">
        주문을 찾을 수 없습니다.
      </div>
    );
  }

  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal + order.shippingFee - order.discount;

  return (
    <div>
      <AdminPageHeader
        title="주문 상세"
        description={`${order.orderNo} · ${order.date}`}
        crumbs={["주문 관리", "주문 상세"]}
        actions={
          <Link
            to="/admin/orders"
            className="rounded border border-[#E5E8EB] bg-white px-4 py-2 text-[11.5px] text-ink-soft hover:border-ink"
          >
            목록으로
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[12.5px] font-medium text-ink">주문 상품</h2>
              <span className={`rounded border px-2 py-0.5 text-[10px] ${statusMeta(order.status).tone}`}>
                {statusMeta(order.status).label}
              </span>
            </div>
            <ul className="divide-y divide-[#F7F6F3]">
              {order.items.map((item) => (
                <li key={item.id || `${item.productId}-${item.option}`} className="flex items-center gap-3 py-3">
                  <div className="h-14 w-12 overflow-hidden rounded bg-hanji">
                    <img src={item.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] text-ink">{item.name}</p>
                    <p className="text-[10.5px] text-ink-muted">
                      {item.option} · {item.qty}개
                    </p>
                  </div>
                  <p className="text-[11.5px] text-ink">{won(item.price * item.qty)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-[#F0EEE9] pt-3 text-[11px]">
              <div className="flex justify-between">
                <dt className="text-ink-muted">상품 금액</dt>
                <dd className="text-ink">{won(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">배송비</dt>
                <dd className="text-ink">{won(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">할인</dt>
                <dd className="text-crimson">-{won(order.discount)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#F0EEE9] pt-2">
                <dt className="text-ink-muted">총 결제 금액</dt>
                <dd className="text-[13px] font-semibold text-ink">{won(total)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">배송 정보</h2>
            <div className="grid gap-2 text-[11.5px] sm:grid-cols-2">
              <p className="text-ink-muted">받는 분 <span className="ml-2 text-ink">{order.recipient}</span></p>
              <p className="text-ink-muted">연락처 <span className="ml-2 text-ink">{order.phone}</span></p>
              <p className="text-ink-muted sm:col-span-2">주소 <span className="ml-2 text-ink">{order.address}</span></p>
              <p className="text-ink-muted sm:col-span-2">요청 <span className="ml-2 text-ink">{order.memo || "-"}</span></p>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">주문 상태 관리</h2>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-10 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            >
              {statusOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>

            <div className="mt-3 space-y-2">
              <select
                value={courier}
                onChange={(event) => setCourier(event.target.value)}
                aria-label="택배사"
                className="h-10 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
              >
                {["CJ대한통운", "한진택배", "롯데택배", "우체국택배"].map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <input
                value={tracking}
                onChange={(event) => setTracking(event.target.value)}
                placeholder="운송장 번호"
                className="h-10 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={saveStatus}
              className="mt-4 w-full rounded bg-brand py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
            >
              저장
            </button>
          </section>

          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">주문자 정보</h2>
            <div className="space-y-2 text-[11.5px]">
              <p className="text-ink-muted">이름 <span className="ml-2 text-ink">{order.member}</span></p>
              <p className="text-ink-muted">아이디 <span className="ml-2 text-ink">{order.username}</span></p>
              <p className="text-ink-muted">연락처 <span className="ml-2 text-ink">{order.phone}</span></p>
              <p className="text-ink-muted">결제 수단 <span className="ml-2 text-ink">{order.payMethod}</span></p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}