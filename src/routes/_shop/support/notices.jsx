import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import SupportShell from "@/components/support/SupportShell";
import { fetchNotices } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/support/notices")({
  head: () => ({ meta: [{ title: "공지사항 | 만신몰" }] }),
  component: NoticesPage,
});

function NoticesPage() {
  const [keyword, setKeyword] = useState("");
  const { data: notices } = useAsyncData(fetchNotices, { initial: [] });

  const list = notices.filter((notice) => notice.title.includes(keyword.trim()));

  return (
    <SupportShell eyebrow="NOTICE" title="공지사항" description="만신몰의 배송·상품·회원 안내입니다.">
      <div className="relative mb-6 max-w-sm">
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="공지사항 검색"
          aria-label="공지사항 검색"
          className="h-11 w-full border border-line bg-white pl-4 pr-11 text-[12px] focus:border-gilt focus:outline-none"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted">
          <Search size={15} />
        </span>
      </div>

      <div className="border-t border-ink">
        <div className="hidden grid-cols-[70px_1fr_120px_70px] border-b border-line py-2.5 text-[10.5px] text-ink-muted sm:grid">
          <span className="px-2">구분</span>
          <span>제목</span>
          <span className="text-center">등록일</span>
          <span className="text-right">조회</span>
        </div>
        <ul>
          {list.map((notice) => (
            <li key={notice.id} className="border-b border-line">
              <Link
                to="/support/notices/$noticeId"
                params={{ noticeId: notice.id }}
                className="grid gap-1 py-4 transition hover:bg-white sm:grid-cols-[70px_1fr_120px_70px] sm:items-center"
              >
                <span className="px-2 text-[10.5px] text-ink-muted">
                  {notice.pinned ? <span className="text-crimson">공지</span> : notice.category}
                </span>
                <span className="flex items-center gap-2 text-[12.5px] text-ink">
                  {notice.title}
                  {notice.pinned && (
                    <span className="border border-crimson px-1 text-[9px] text-crimson">중요</span>
                  )}
                </span>
                <span className="px-2 text-[10.5px] text-ink-muted sm:text-center">{notice.date}</span>
                <span className="px-2 text-[10.5px] text-ink-muted sm:text-right">{notice.views}</span>
              </Link>
            </li>
          ))}
          {list.length === 0 && (
            <li className="border-b border-line py-16 text-center text-[12px] text-ink-muted">
              검색 결과가 없습니다.
            </li>
          )}
        </ul>
      </div>
    </SupportShell>
  );
}