import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import {
  TANGHWA_KIND,
  TANGHWA_STATUSES,
  TANGHWA_STATUS,
  fetchAllTanghwaOrders,
  openTanghwaFile,
  orderSummary,
} from "@/lib/api/tanghwa";
import { won } from "@/lib/format";

export const Route = createFileRoute("/admin/tanghwa/")({
  head: () => ({ meta: [{ title: "탱화 주문 관리 | 만신몰 관리자" }] }),
  component: AdminTanghwaPage,
});

function AdminTanghwaPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await fetchAllTanghwaOrders());
      setError("");
    } catch (err) {
      setError(err.message || "탱화 주문을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (kindFilter !== "all" && order.kind !== kindFilter) return false;
      return true;
    });
  }, [orders, filter, kindFilter]);

  const inputClass =
    "h-9 rounded-lg border border-line bg-white px-2.5 text-[12px] text-ink focus:border-brand focus:outline-none";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.04em] text-ink">탱화 주문 관리</h1>
          <p className="mt-1 text-[12px] text-ink-muted">출력 주문과 주문제작 상담을 확인하고 견적을 남깁니다.</p>
        </div>
        <div className="flex gap-2">
          <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className={inputClass} aria-label="종류 필터">
            <option value="all">전체 종류</option>
            <option value="print">출력 주문</option>
            <option value="custom">주문제작 상담</option>
          </select>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={inputClass} aria-label="상태 필터">
            <option value="all">전체 상태</option>
            {TANGHWA_STATUSES.map((status) => (
              <option key={status} value={status}>{TANGHWA_STATUS[status]}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl border border-line bg-white px-4 py-3 text-[12px] text-error">{error}</p>}
      {loading && <p className="py-16 text-center text-[12.5px] text-ink-muted">불러오는 중…</p>}

      {!loading && !error && filtered.length === 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-white px-6 py-14 text-center">
          <p className="text-[13.5px] font-bold text-ink">조건에 맞는 탱화 주문이 없습니다</p>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {filtered.map((order) => (
          <article key={order.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-brand">{TANGHWA_KIND[order.kind]}</p>
                <h2 className="mt-1 truncate text-[15px] font-bold text-ink">{order.title}</h2>
                <p className="mt-1 text-[11.5px] text-ink-muted">
                  {order.date} · {order.buyerName} · {order.buyerPhone}
                  {order.buyerEmail ? ` · ${order.buyerEmail}` : ""}
                </p>
                <p className="mt-0.5 text-[11.5px] text-ink-muted">
                  {orderSummary(order)}
                  {order.desiredDate ? ` · 희망 ${order.desiredDate}` : ""}
                </p>
              </div>
              <Link
                to="/admin/tanghwa/$orderId"
                params={{ orderId: order.id }}
                className="rounded-lg bg-brand px-3.5 py-2 text-[11.5px] font-bold text-white transition hover:bg-brand-dark"
              >
                상세·견적
              </Link>
            </div>

            {order.notes && (
              <p className="mt-3 line-clamp-2 text-[12px] leading-relaxed text-ink-muted">{order.notes}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-light px-2.5 py-1 text-[11px] font-bold text-brand-dark">{order.statusLabel}</span>
              {order.quotedPrice != null && (
                <span className="rounded-full bg-hanji-soft px-2.5 py-1 text-[11px] font-semibold text-ink">견적 {won(order.quotedPrice)}</span>
              )}
              {order.files?.map((file) => (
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
          </article>
        ))}
      </div>
    </div>
  );
}
