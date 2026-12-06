import { Link, useLocation } from "@tanstack/react-router";

const tabs = [
  { label: "고객센터", to: "/support" },
  { label: "공지사항", to: "/support/notices" },
  { label: "자주 묻는 질문", to: "/support/faq" },
  { label: "상품 문의", to: "/support/inquiries" },
  { label: "고객 후기", to: "/support/reviews" },
  { label: "배송·교환·반품", to: "/support/shipping" },
  { label: "회사소개", to: "/support/about" },
  { label: "이용약관", to: "/support/terms" },
  { label: "개인정보처리방침", to: "/support/privacy" },
];

export default function SupportNav() {
  const { pathname } = useLocation();
  return (
    <nav className="flex gap-1 overflow-x-auto rounded-xl bg-hanji-soft p-1 no-scrollbar">
      {tabs.map((tab) => {
        const active =
          pathname === tab.to || (tab.to !== "/support" && pathname.startsWith(`${tab.to}/`));
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`shrink-0 rounded-lg px-3.5 py-2 text-[12px] transition ${
              active
                ? "bg-white font-bold text-brand-dark shadow-soft"
                : "font-medium text-ink-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}