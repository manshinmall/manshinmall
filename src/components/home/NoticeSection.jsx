import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Clock } from "lucide-react";
import { notices } from "@/lib/content";
import { SHOP } from "@/lib/catalog";

export default function NoticeSection() {
  return (
    <section className="container-page pb-14 pt-2 lg:pb-20">
      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-[14.5px] font-bold text-ink">공지사항</h2>
            <Link
              to="/support/notices"
              className="flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[11.5px] text-ink-muted transition hover:text-brand"
            >
              더보기
              <ChevronRight size={12} />
            </Link>
          </div>
          <ul>
            {notices.slice(0, 4).map((notice) => (
              <li key={notice.id} className="border-b border-line last:border-0">
                <Link
                  to="/support/notices/$noticeId"
                  params={{ noticeId: notice.id }}
                  className="flex items-center gap-2.5 px-5 py-3.5 transition hover:bg-hanji-soft"
                >
                  <span className="shrink-0 rounded-md bg-hanji-soft px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                    {notice.category}
                  </span>
                  <span className="flex-1 truncate text-[12.5px] text-ink-soft">{notice.title}</span>
                  <span className="hidden shrink-0 text-[11px] text-ink-muted sm:block">{notice.date}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-brand-pale p-5">
          <div>
            <p className="text-[11.5px] font-bold text-brand">고객센터</p>
            <p className="mt-2 text-[24px] font-extrabold tracking-[-0.04em] text-ink">{SHOP.phone}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
              <Clock size={12} />
              {SHOP.phoneHours}
            </p>
            <p className="mt-0.5 text-[11.5px] text-ink-muted">주말·공휴일 휴무</p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-soft">
              의례 일정과 규모에 맞춘 상담을 도와드립니다. 무복 사이즈, 제기 구성, 도매 문의 모두
              연락 주세요.
            </p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              to="/support/inquiries/new"
              className="press flex h-11 items-center justify-center rounded-xl bg-brand text-[12px] font-bold text-white transition hover:bg-brand-dark"
            >
              1:1 문의
            </Link>
            <Link
              to="/support/faq"
              className="press flex h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[12px] font-semibold text-ink-soft transition hover:border-brand hover:text-brand"
            >
              자주 묻는 질문
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}