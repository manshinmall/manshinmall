import { useCallback, useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { useShop } from "@/lib/shopStore";
import {
  TANGHWA_KIND,
  cancelTanghwaOrder,
  fetchMyTanghwaOrders,
  openTanghwaFile,
  orderSummary,
} from "@/lib/api/tanghwa";
import { won } from "@/lib/format";

export const Route = createFileRoute("/_shop/mypage/tanghwa")({
  head: () => ({ meta: [{ title: "탱화 주문 내역 | 만신몰" }] }),
  component: MyTanghwaPage,
});

function MyTanghwaPage() {
  const { user } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setOrders(await fetchMyTanghwaOrders());
      setError("");
    } catch (err) {
      setError(err.message || "탱화 주문을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (id) => {
    if (!window.confirm("이 탱화 주문을 취소할까요?")) return;
    setBusyId(id);
    try {
      await cancelTanghwaOrder(id);
      toast.success("주문을 취소했습니다.");
      await load();
    } catch (err) {
      toast.error("취소하지 못했습니다", { description: err.message });
    } finally {
      setBusyId("");
    }
  };

  if (!user) {
    return (
      <div className="rounded-2xl border border-line bg-white px-6 py-14 text-center">
        <p className="text-[14px] font-bold text-ink">로그인이 필요합니다</p>
        <p className="mt-2 text-[12px] text-ink-muted">탱화 주문 내역은 로그인 후 볼 수 있습니다.</p>
        <Link to="/login" className="mt-5 inline-flex rounded-xl bg-brand px-5 py-3 text-[12.5px] font-bold text-white">로그인하기</Link>
      </div>
    );
  }

  if (loading) {
    return <p className="py-16 text-center text-[12.5px] text-ink-muted">불러오는 중…</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-ink">탱화 주문 내역</h2>
          <p className="mt-1 text-[12px] text-ink-muted">출력 주문과 주문제작 상담의 진행 상황입니다.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/tanghwa/print" className="rounded-xl bg-brand px-4 py-2.5 text-[12px] font-bold text-white">출력 주문하기</Link>
          <Link to="/tanghwa/custom" className="rounded-xl border border-line bg-white px-4 py-2.5 text-[12px] font-bold text-ink-soft">상담 신청</Link>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl border border-line bg-white px-4 py-3 text-[12px] text-error">{error}</p>}

      {!error && orders.length === 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-white px-6 py-14 text-center">
          <p className="text-[13.5px] font-bold text-ink">아직 탱화 주문이 없습니다</p>
          <p className="mt-2 text-[12px] text-ink-muted">원하는 탱화를 출력 주문하거나 주문제작 상담을 신청해 보세요.</p>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-brand">{TANGHWA_KIND[order.kind]}</p>
                <h3 className="mt-1 truncate text-[14.5px] font-bold text-ink">{order.title}</h3>
                <p className="mt-1 text-[11.5px] text-ink-muted">{orderSummary(order)}</p>
              </div>
              <span className="rounded-full bg-brand-light px-2.5 py-1 text-[11px] font-bold text-brand-dark">
                {order.statusLabel}
              </span>
            </div>

            {order.quotedPrice != null && (
              <p className="mt-3 rounded-xl bg-hanji-soft px-4 py-3 text-[12.5px] text-ink">
                견적 금액 <strong className="text-brand">{won(order.quotedPrice)}</strong>
              </p>
            )}
            {order.answer && (
              <div className="mt-3 rounded-xl bg-hanji-soft px-4 py-3 text-[12.5px] leading-relaxed text-ink-soft">
                <p className="font-bold text-ink">관리자 안내</p>
                <p className="mt-1 whitespace-pre-line">{order.answer}</p>
              </div>
            )}
            {order.notes && <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">{order.notes}</p>}

            {order.files?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {order.files.map((file) => (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => openTanghwaFile(file.path).catch((err) => toast.error("파일을 열지 못했습니다", { description: err.message }))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
                  >
                    <FileText size={12} /> {file.name || "첨부 파일"}
                  </button>
                ))}
              </div>
            )}

            {order.status !== "cancelled" && order.status !== "delivered" && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  disabled={busyId === order.id}
                  onClick={() => cancel(order.id)}
                  className="rounded-lg border border-line px-3.5 py-2 text-[11.5px] font-semibold text-ink-soft transition hover:border-error hover:text-error disabled:opacity-60"
                >
                  {busyId === order.id ? "취소 중…" : "주문 취소"}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
