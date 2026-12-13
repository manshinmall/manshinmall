import { useCallback, useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, FileText } from "lucide-react";
import { toast } from "sonner";
import {
  TANGHWA_KIND,
  TANGHWA_STATUSES,
  TANGHWA_STATUS,
  fetchTanghwaOrder,
  openTanghwaFile,
  updateTanghwaOrder,
} from "@/lib/api/tanghwa";

export const Route = createFileRoute("/admin/tanghwa/$orderId")({
  head: () => ({ meta: [{ title: "탱화 주문 상세 | 만신몰 관리자" }] }),
  component: AdminTanghwaDetailPage,
});

function AdminTanghwaDetailPage() {
  const { orderId } = Route.useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("requested");
  const [quotedPrice, setQuotedPrice] = useState("");
  const [answer, setAnswer] = useState("");
  const [adminMemo, setAdminMemo] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTanghwaOrder(orderId);
      setOrder(data);
      if (data) {
        setStatus(data.status);
        setQuotedPrice(data.quotedPrice == null ? "" : String(data.quotedPrice));
        setAnswer(data.answer || "");
        setAdminMemo(data.adminMemo || "");
      }
      setError("");
    } catch (err) {
      setError(err.message || "주문을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      await updateTanghwaOrder(order.id, {
        status,
        quotedPrice,
        answer,
        adminMemo,
      });
      toast.success("저장했습니다.");
      await load();
    } catch (err) {
      toast.error("저장하지 못했습니다", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="py-16 text-center text-[12.5px] text-ink-muted">불러오는 중…</p>;
  if (!order) {
    return (
      <div className="rounded-2xl border border-line bg-white px-6 py-14 text-center">
        <p className="text-[13.5px] font-bold text-ink">주문을 찾을 수 없습니다</p>
        <Link to="/admin/tanghwa" className="mt-4 inline-flex text-[12px] font-semibold text-brand hover:underline">목록으로</Link>
      </div>
    );
  }

  const inputClass =
    "h-10 w-full rounded-lg border border-line bg-white px-3 text-[12.5px] text-ink focus:border-brand focus:outline-none";

  const rows = [
    ["제목", order.title],
    ["종류", TANGHWA_KIND[order.kind]],
    ["주문자", `${order.buyerName} · ${order.buyerPhone}${order.buyerEmail ? ` · ${order.buyerEmail}` : ""}`],
    ["크기", order.widthCm || order.heightCm ? `${order.widthCm || "-"} × ${order.heightCm || "-"} cm` : "-"],
    ["재질·마감", `${order.material || "-"} · ${order.mountType || "-"}`],
    ["수량", `${order.qty}개`],
    ["모시는 신상", order.motif || "-"],
    ["희망 날짜", order.desiredDate || "-"],
    ["연락 방법", order.contactMethod || "-"],
    ["접수일", order.date],
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/tanghwa" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-muted hover:text-brand">
        <ArrowLeft size={14} /> 탱화 주문 목록
      </Link>

      <div className="mt-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-brand">{TANGHWA_KIND[order.kind]}</p>
            <h1 className="mt-1 text-[19px] font-extrabold tracking-[-0.03em] text-ink">{order.title}</h1>
          </div>
          <span className="rounded-full bg-brand-light px-2.5 py-1 text-[11px] font-bold text-brand-dark">{order.statusLabel}</span>
        </div>

        <dl className="mt-5 divide-y divide-line text-[12.5px]">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[110px_1fr] gap-3 py-2.5">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        {order.notes && (
          <div className="mt-4 rounded-xl bg-hanji-soft px-4 py-3 text-[12.5px] leading-relaxed text-ink-soft">
            <p className="font-bold text-ink">요청 사항</p>
            <p className="mt-1 whitespace-pre-line">{order.notes}</p>
          </div>
        )}

        {order.files?.length > 0 && (
          <div className="mt-4">
            <p className="text-[12px] font-bold text-ink">첨부 파일</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {order.files.map((file) => (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => openTanghwaFile(file.path).catch((err) => toast.error("파일을 열지 못했습니다", { description: err.message }))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
                >
                  <FileText size={12} /> {file.name || "첨부 파일"}
                  {file.size ? ` (${(file.size / 1024 / 1024).toFixed(1)}MB)` : ""}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 className="text-[14.5px] font-bold text-ink">견적·상태 관리</h2>
        {error && <p className="mt-3 text-[12px] text-error">{error}</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-ink-muted" htmlFor="th-status">상태</label>
            <select id="th-status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
              {TANGHWA_STATUSES.map((value) => (
                <option key={value} value={value}>{TANGHWA_STATUS[value]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-ink-muted" htmlFor="th-price">확정 견적 금액 (원)</label>
            <input id="th-price" inputMode="numeric" value={quotedPrice} onChange={(e) => setQuotedPrice(e.target.value.replace(/[^0-9]/g, ""))} className={inputClass} placeholder="비워 두면 견적 없음" />
          </div>
        </div>
        <div className="mt-4">
          <label className="mb-1.5 block text-[11px] font-medium text-ink-muted" htmlFor="th-answer">고객 안내 (마이페이지 표시)</label>
          <textarea id="th-answer" value={answer} onChange={(e) => setAnswer(e.target.value)} rows={4} className="w-full rounded-lg border border-line bg-white p-3 text-[12.5px] text-ink focus:border-brand focus:outline-none" placeholder="견적과 제작 일정을 안내해 주세요." />
        </div>
        <div className="mt-4">
          <label className="mb-1.5 block text-[11px] font-medium text-ink-muted" htmlFor="th-memo">관리자 메모 (고객에게 보이지 않음)</label>
          <textarea id="th-memo" value={adminMemo} onChange={(e) => setAdminMemo(e.target.value)} rows={3} className="w-full rounded-lg border border-line bg-white p-3 text-[12.5px] text-ink focus:border-brand focus:outline-none" placeholder="내부 확인 사항" />
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="mt-5 rounded-xl bg-brand px-6 py-3 text-[12.5px] font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
        >
          {saving ? "저장 중…" : "저장하기"}
        </button>
      </div>
    </div>
  );
}
