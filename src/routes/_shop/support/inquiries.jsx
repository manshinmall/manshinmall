import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Lock, PenLine, Search } from "lucide-react";
import SupportShell from "@/components/support/SupportShell";
import { fetchInquiries } from "@/lib/api/content";

export const Route = createFileRoute("/_shop/support/inquiries")({
  head: () => ({ meta: [{ title: "상품 문의 | 만신몰" }] }),
  loader: () => fetchInquiries(),
  component: InquiriesPage,
});

function InquiriesPage() {
  const inquiries = Route.useLoaderData();
  const [keyword, setKeyword] = useState("");
  const term = keyword.trim();
  const list = inquiries.filter(
    (inquiry) => inquiry.title.includes(term) || (inquiry.productName || "").includes(term)
  );

  return (
    <SupportShell
      eyebrow="Q&A"
      title="상품 문의"
      description="상품에 대해 궁금한 점을 남겨주시면 순차적으로 답변드립니다."
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="상품명 또는 제목 검색"
            aria-label="문의 검색"
            className="h-10 w-full border border-line bg-white pl-4 pr-10 text-[12px] focus:border-gilt focus:outline-none"
          />
          <Search size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
        </div>
        <Link
          to="/support/inquiries/new"
          className="flex items-center justify-center gap-1.5 border border-ink px-4 py-2.5 text-[11.5px] text-ink transition hover:bg-brand hover:text-hanji"
        >
          <PenLine size={12} />
          문의 작성
        </Link>
      </div>

      <div className="border-t border-ink">
        <div className="hidden grid-cols-[1fr_140px_90px_90px] border-b border-line py-2.5 text-[10.5px] text-ink-muted sm:grid">
          <span className="px-2">제목</span>
          <span>상품</span>
          <span className="text-center">작성자</span>
          <span className="text-right">상태</span>
        </div>
        <ul>
          {list.length === 0 && (
            <li className="border-b border-line py-16 text-center text-[12px] text-ink-muted">
              등록된 문의가 없습니다. 첫 문의를 남겨주세요.
            </li>
          )}
          {list.map((inquiry) => (
            <li key={inquiry.id} className="border-b border-line">
              <Link
                to="/support/inquiries/$inquiryId"
                params={{ inquiryId: inquiry.id }}
                className="grid gap-1 py-4 transition hover:bg-white sm:grid-cols-[1fr_140px_90px_90px] sm:items-center"
              >
                <span className="flex items-center gap-1.5 px-2 text-[12.5px] text-ink">
                  {inquiry.secret && <Lock size={11} className="text-ink-muted" />}
                  {inquiry.title}
                </span>
                <span className="truncate px-2 text-[11px] text-ink-muted">{inquiry.productName}</span>
                <span className="px-2 text-[11px] text-ink-muted sm:text-center">{inquiry.author}</span>
                <span className="px-2 sm:text-right">
                  <span
                    className={`inline-block border px-2 py-0.5 text-[10px] ${
                      inquiry.status === "answered"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-line bg-hanji-soft text-ink-muted"
                    }`}
                  >
                    {inquiry.status === "answered" ? "답변완료" : "답변대기"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SupportShell>
  );
}
