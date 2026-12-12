import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Clock, Mail, MessageCircle, Phone, Truck } from "lucide-react";
import SupportNav from "@/components/support/SupportNav";
import { SHOP } from "@/lib/catalog";
import { fetchFaqs, fetchNotices } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/support/")({
  head: () => ({ meta: [{ title: "고객센터 | 만신몰" }] }),
  component: SupportPage,
});

const channels = [
  { icon: Phone, title: "전화 상담", value: SHOP.phone, desc: "평일 10:00 - 17:00" },
  { icon: MessageCircle, title: "1:1 문의", value: "상품·주문 문의", desc: "24시간 접수, 순차 답변" },
  { icon: Mail, title: "이메일", value: SHOP.email, desc: "도매·제휴 문의" },
  { icon: Truck, title: "배송 조회", value: "송장 확인", desc: "출고 후 조회 가능" },
];

export default function SupportPage() {
  const { data: notices } = useAsyncData(() => fetchNotices(5), { initial: [] });
  const { data: faqs } = useAsyncData(fetchFaqs, { initial: [] });

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="border-b border-line pb-6">
        <p className="text-[10.5px] tracking-[0.28em] text-crimson">CUSTOMER CARE</p>
        <h1 className="mt-2 font-display text-[26px] tracking-[-0.03em] text-ink sm:text-[32px]">
          고객센터
        </h1>
        <p className="mt-2 text-[12.5px] text-ink-muted">
          의례 준비부터 배송까지, 만신몰이 함께 확인합니다.
        </p>
      </div>

      <div className="mt-6">
        <SupportNav />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {channels.map((channel) => {
          const Icon = channel.icon;
          return (
            <div key={channel.title} className="border border-line bg-white p-5">
              <Icon size={18} className="text-crimson" strokeWidth={1.6} />
              <p className="mt-3 text-[11px] text-ink-muted">{channel.title}</p>
              <p className="mt-1 font-display text-[15px] text-ink">{channel.value}</p>
              <p className="mt-1 text-[10.5px] text-ink-muted">{channel.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="font-display text-[15px] text-ink">공지사항</h2>
            <Link to="/support/notices" className="flex items-center gap-1 text-[11px] text-ink-muted">
              전체보기
              <ArrowRight size={11} />
            </Link>
          </div>
          <ul>
            {notices.slice(0, 5).map((notice) => (
              <li key={notice.id} className="border-b border-line/60 last:border-0">
                <Link
                  to="/support/notices/$noticeId"
                  params={{ noticeId: notice.id }}
                  className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-hanji-soft"
                >
                  <span className="shrink-0 border border-line px-2 py-0.5 text-[10px] text-ink-muted">
                    {notice.category}
                  </span>
                  <span className="flex-1 truncate text-[12px] text-ink-soft">{notice.title}</span>
                  <span className="shrink-0 text-[10.5px] text-ink-muted">{notice.date}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="font-display text-[15px] text-ink">자주 묻는 질문</h2>
            <Link to="/support/faq" className="flex items-center gap-1 text-[11px] text-ink-muted">
              전체보기
              <ArrowRight size={11} />
            </Link>
          </div>
          <ul>
            {faqs.slice(0, 4).map((faq) => (
              <li key={faq.id} className="border-b border-line/60 last:border-0">
                <Link
                  to="/support/faq"
                  className="block px-5 py-3.5 text-[12px] text-ink-soft transition hover:bg-hanji-soft"
                >
                  <span className="mr-2 text-crimson">Q</span>
                  {faq.q}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border border-line bg-hanji-soft p-5 text-[11.5px] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <Clock size={13} className="text-crimson" />
          {SHOP.phoneHours} · 점심시간 12:00 - 13:00 · 주말 및 공휴일 휴무
        </p>
        <Link
          to="/support/inquiries/new"
          className="inline-flex items-center justify-center gap-1.5 bg-brand px-5 py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
        >
          1:1 문의하기
          <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}