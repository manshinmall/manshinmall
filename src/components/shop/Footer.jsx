import { Link } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";
import { SHOP } from "@/lib/catalog";

const shopLinks = [
  { label: "회사소개", to: "/support/about" },
  { label: "이용약관", to: "/support/terms" },
  { label: "개인정보처리방침", to: "/support/privacy" },
  { label: "배송·교환·반품 안내", to: "/support/shipping" },
];

const helpLinks = [
  { label: "공지사항", to: "/support/notices" },
  { label: "자주 묻는 질문", to: "/support/faq" },
  { label: "상품 문의", to: "/support/inquiries" },
  { label: "고객 후기", to: "/support/reviews" },
];

export default function Footer({ settings, categories = [] }) {
  const shop = {
    name: settings?.shopName || SHOP.name,
    nameEn: SHOP.nameEn,
    phone: settings?.phone || SHOP.phone,
    phoneHours: SHOP.phoneHours,
    ceo: settings?.ceo || SHOP.ceo,
    businessNo: settings?.businessNo || SHOP.businessNo,
    mailOrderNo: settings?.mailOrderNo || SHOP.mailOrderNo,
    address: settings?.address || SHOP.address,
    email: settings?.email || SHOP.email,
  };

  return (
    <footer className="mt-16 border-t border-line bg-[#F7F8FA]">
      <div className="container-page grid gap-9 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-[19px] font-extrabold tracking-[-0.05em] text-ink">{shop.name}</p>
          <p className="mt-1 text-[9px] font-medium tracking-[0.24em] text-ink-muted">{shop.nameEn}</p>
          <p className="mt-4 max-w-xs text-[12.5px] leading-relaxed text-ink-muted">
            탱화 출력 전문점 만신몰입니다. 탱화 출력과 주문제작을 주력으로 하고, 무복·무구·제기·부적 재료도 함께 준비합니다.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5">
            <span className="text-[11.5px] font-semibold text-brand">고객센터</span>
            <span className="text-[13px] font-bold text-ink">{shop.phone}</span>
          </div>
          <p className="mt-2 text-[11.5px] text-ink-muted">{shop.phoneHours}</p>
        </div>

        <div>
          <p className="text-[12px] font-bold text-ink">쇼핑</p>
          <ul className="mt-3.5 space-y-2 text-[12.5px] text-ink-muted">
            <li>
              <Link to="/tanghwa" className="font-semibold text-brand transition hover:text-brand-dark">
                탱화 출력·주문제작
              </Link>
            </li>
            <li>
              <Link to="/products" className="transition hover:text-brand">
                전체 상품
              </Link>
            </li>
            {categories.slice(0, 5).map((category) => (
              <li key={category.slug}>
                <Link to="/products" search={{ category: category.slug }} className="transition hover:text-brand">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[12px] font-bold text-ink">도움말</p>
          <ul className="mt-3.5 space-y-2 text-[12.5px] text-ink-muted">
            {helpLinks.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/support" className="transition hover:text-brand">
                고객센터 홈
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[12px] font-bold text-ink">이용 안내</p>
          <ul className="mt-3.5 space-y-2 text-[12.5px] text-ink-muted">
            {shopLinks.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl bg-white px-3.5 py-3 text-[11.5px] leading-relaxed text-ink-muted">
            <p className="font-semibold text-ink-soft">입금 계좌</p>
            <p className="mt-0.5">국민 123456-01-234567 (예금주 만신몰)</p>
            <p className="mt-0.5">무통장 입금 시 주문자명으로 입금해 주세요.</p>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-4 py-6 text-[11px] leading-relaxed text-ink-muted lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <p>
              상호 {shop.name} · 대표 {shop.ceo} · 사업자등록번호 {shop.businessNo} · 통신판매업신고{" "}
              {shop.mailOrderNo}
            </p>
            <p>
              {shop.address} · 대표전화 {shop.phone} · 이메일 {shop.email}
            </p>
            <p>© 2026 {shop.nameEn}. All rights reserved.</p>
          </div>
          <div className="flex items-center gap-2">
            {["신용카드", "무통장입금", "카카오페이"].map((pay) => (
              <span key={pay} className="rounded-lg border border-line bg-white px-2.5 py-1 text-[10.5px] text-ink-soft">
                {pay}
              </span>
            ))}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="press ml-1 flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink-soft transition hover:border-brand hover:text-brand"
              aria-label="맨 위로"
            >
              <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}