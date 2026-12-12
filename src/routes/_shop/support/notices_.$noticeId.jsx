import { useEffect } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SupportShell from "@/components/support/SupportShell";
import { fetchNotices, increaseNoticeView } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/support/notices_/$noticeId")({
  component: NoticeDetailPage,
});

function NoticeDetailPage() {
  const { noticeId } = Route.useParams();
  const { data: notices, loading } = useAsyncData(fetchNotices, { initial: [] });

  const index = notices.findIndex((item) => item.id === noticeId);
  const notice = notices[index];

  // 공지 조회수는 브라우저 세션에서 한 번만 올립니다.
  useEffect(() => {
    if (!notice?.id) return;
    const key = `notice-viewed:${notice.id}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // 저장할 수 없어도 조회는 계속합니다.
    }
    increaseNoticeView(notice.id).catch(() => {});
  }, [notice?.id]);

  if (loading) {
    return (
      <SupportShell eyebrow="NOTICE" title="공지사항">
        <p className="border border-line bg-white py-20 text-center text-[12.5px] text-ink-muted">
          불러오는 중입니다.
        </p>
      </SupportShell>
    );
  }

  if (!notice) {
    return (
      <SupportShell eyebrow="NOTICE" title="공지사항">
        <p className="border border-line bg-white py-20 text-center text-[12.5px] text-ink-muted">
          삭제되었거나 존재하지 않는 게시글입니다.
        </p>
      </SupportShell>
    );
  }

  const prev = notices[index - 1];
  const next = notices[index + 1];

  return (
    <SupportShell eyebrow="NOTICE" title="공지사항">
      <article className="border-t border-ink">
        <header className="border-b border-line px-1 py-6">
          <span className="border border-line px-2 py-0.5 text-[10px] text-ink-muted">
            {notice.category}
          </span>
          <h2 className="mt-3 font-display text-[20px] leading-snug text-ink">{notice.title}</h2>
          <p className="mt-2 text-[11px] text-ink-muted">
            {notice.date} · 조회 {notice.views}
          </p>
        </header>
        <div className="space-y-4 border-b border-line px-1 py-8 text-[13px] leading-[1.95] text-ink-soft">
          {notice.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <div className="divide-y divide-line border-b border-line text-[11.5px]">
          {prev && (
            <Link
              to="/support/notices/$noticeId"
              params={{ noticeId: prev.id }}
              className="flex items-center gap-3 py-3 transition hover:bg-white"
            >
              <span className="flex items-center gap-1 text-ink-muted">
                <ChevronLeft size={12} /> 이전
              </span>
              <span className="truncate text-ink-soft">{prev.title}</span>
            </Link>
          )}
          {next && (
            <Link
              to="/support/notices/$noticeId"
              params={{ noticeId: next.id }}
              className="flex items-center gap-3 py-3 transition hover:bg-white"
            >
              <span className="flex items-center gap-1 text-ink-muted">
                <ChevronRight size={12} /> 다음
              </span>
              <span className="truncate text-ink-soft">{next.title}</span>
            </Link>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/support/notices"
            className="inline-flex border border-ink px-6 py-2.5 text-[12px] text-ink transition hover:bg-brand hover:text-hanji"
          >
            목록으로
          </Link>
        </div>
      </article>
    </SupportShell>
  );
}