import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { fetchAllClaims, fetchAllOrders, updateClaimStatus } from "@/lib/api/orders";
import { toast } from "sonner";
import { statusMeta, won } from "@/lib/format";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/orders/")({
  component: AdminOrdersPage,
});

const tabs = [
  { id: "all", label: "전체 주문" },
  { id: "paid", label: "결제완료" },
  { id: "preparing", label: "배송준비" },
  { id: "shipping", label: "배송중" },
  { id: "delivered", label: "배송완료" },
  { id: "cancelled", label: "취소" },
  { id: "refunded", label: "환불" },
];

function AdminOrdersPage() {
  const [tab, setTab] = useState("all");
  const [keyword, setKeyword] = useState("");
  const { data: orders, reload: reloadOrders } = useAsyncData(fetchAllOrders, {
    initial: [],
    errorMessage: "주문을 불러오지 못했습니다",
  });
  const { data: claims, setData: setClaims } = useAsyncData(fetchAllClaims, { initial: [] });

  const decideClaim = async (id, status) => {
    try {
      await updateClaimStatus(id, status);
      setClaims((prev) => prev.map((claim) => (claim.id === id ? { ...claim, status } : claim)));
      // 취소 승인은 주문 상태도 바꾸므로 목록을 다시 읽습니다.
      await reloadOrders();
      toast.success(status === "approved" ? "신청을 승인했습니다" : "신청을 거절했습니다");
    } catch (error) {
      toast.error("처리하지 못했습니다", { description: error.message });
    }
  };

  const list = orders.filter((order) => {
    if (tab !== "all" && order.status !== tab) return false;
    const term = keyword.trim();
    if (term && !order.orderNo.includes(term) && !order.member.includes(term)) return false;
    return true;
  });

  const total = (order) =>
    order.items.reduce((sum, item) => sum + item.price * item.qty, 0) + order.shippingFee - order.discount;

  return (
    <div>
      <AdminPageHeader
        title="주문 관리"
        description="주문 상태를 확인하고 배송 처리를 진행하세요."
        crumbs={["주문 관리"]}
      />

      <div className="rounded border border-[#E5E8EB] bg-white">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#F0EEE9] p-4">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded px-3 py-1.5 text-[11px] transition ${
                tab === item.id ? "bg-brand text-hanji" : "border border-[#E5E8EB] text-ink-muted hover:border-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="relative ml-auto">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="주문번호 또는 주문자"
              aria-label="주문 검색"
              className="h-8 w-48 rounded border border-[#E5E8EB] bg-[#FAFAFA] pl-3 pr-8 text-[11px] focus:border-gilt focus:outline-none"
            />
            <Search size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-[11.5px]">
            <thead>
              <tr className="border-b border-[#F0EEE9] bg-[#FAFAFA] text-[10.5px] text-ink-muted">
                <th className="px-4 py-2.5 font-normal">주문번호</th>
                <th className="py-2.5 font-normal">주문일</th>
                <th className="py-2.5 font-normal">주문자</th>
                <th className="py-2.5 font-normal">상품</th>
                <th className="py-2.5 text-right font-normal">결제금액</th>
                <th className="py-2.5 text-center font-normal">결제수단</th>
                <th className="py-2.5 text-center font-normal">상태</th>
                <th className="px-4 py-2.5 text-right font-normal">관리</th>
              </tr>
            </thead>
            <tbody>
              {list.map((order) => {
                const meta = statusMeta(order.status);
                return (
                  <tr key={order.id} className="border-b border-[#F7F6F3] last:border-0 hover:bg-[#FCFCFB]">
                    <td className="px-4 py-3 text-ink">{order.orderNo}</td>
                    <td className="py-3 text-ink-muted">{order.date}</td>
                    <td className="py-3 text-ink-soft">{order.member}</td>
                    <td className="max-w-[200px] truncate py-3 text-ink-soft">
                      {order.items[0]?.name || "상품 정보 없음"}
                      {order.items.length > 1 && ` 외 ${order.items.length - 1}건`}
                    </td>
                    <td className="py-3 text-right text-ink">{won(total(order))}</td>
                    <td className="py-3 text-center text-ink-muted">{order.payMethod}</td>
                    <td className="py-3 text-center">
                      <span className={`inline-block rounded border px-1.5 py-0.5 text-[9.5px] ${meta.tone}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to="/admin/orders/$orderId"
                        params={{ orderId: order.id }}
                        className="text-[10.5px] text-ink-muted underline underline-offset-2 hover:text-crimson"
                      >
                        상세
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-[11.5px] text-ink-muted">
                    해당 상태의 주문이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-[#F0EEE9] px-4 py-3 text-[10.5px] text-ink-muted">
          <span>총 {list.length}건</span>
          <span>1 / 1 페이지</span>
        </div>
      </div>

      <section className="mt-4 rounded border border-[#E5E8EB] bg-white">
        <h2 className="border-b border-[#F0EEE9] px-4 py-3 text-[12px] font-medium text-ink">
          취소·교환·반품 신청
        </h2>
        {claims.length === 0 ? (
          <p className="py-10 text-center text-[11px] text-ink-muted">접수된 신청이 없습니다.</p>
        ) : (
          <ul className="divide-y divide-[#F7F6F3]">
            {claims.map((claim) => (
              <li key={claim.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-[11px]">
                <span className="text-ink">{claim.orderNo || "주문번호 없음"}</span>
                <span className="text-ink-muted">{claim.type === "cancel" ? "취소" : claim.type === "exchange" ? "교환" : "반품"}</span>
                <span className="min-w-0 flex-1 truncate text-ink-soft">{claim.reason}</span>
                <span className="text-ink-muted">
                  {claim.status === "requested" ? "대기" : claim.status === "approved" ? "승인" : claim.status === "completed" ? "완료" : "거절"}
                </span>
                {claim.status === "requested" && (
                  <span className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => decideClaim(claim.id, "approved")}
                      className="rounded border border-brand/40 px-2 py-1 text-[10px] text-brand hover:bg-brand-light"
                    >
                      승인
                    </button>
                    <button
                      type="button"
                      onClick={() => decideClaim(claim.id, "rejected")}
                      className="rounded border border-[#E5E8EB] px-2 py-1 text-[10px] text-ink-muted hover:border-crimson hover:text-crimson"
                    >
                      거절
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}