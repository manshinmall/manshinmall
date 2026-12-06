import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Bell, LogOut, Menu, Search } from "lucide-react";

const titles = [
  { path: "/admin/products", title: "상품 관리" },
  { path: "/admin/categories", title: "카테고리 관리" },
  { path: "/admin/inventory", title: "재고 관리" },
  { path: "/admin/orders", title: "주문 관리" },
  { path: "/admin/members", title: "회원 관리" },
  { path: "/admin/boards", title: "게시판 관리" },
  { path: "/admin/promotions", title: "프로모션 관리" },
  { path: "/admin/design", title: "디자인 관리" },
  { path: "/admin/settings", title: "쇼핑몰 설정" },
  { path: "/admin/accounts", title: "관리자 계정" },
];

export default function AdminHeader({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = titles.find((item) => pathname.startsWith(item.path));

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenu}
        aria-label="메뉴 열기"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink lg:hidden"
      >
        <Menu size={16} />
      </button>

      <div className="min-w-0">
        <p className="truncate text-[13.5px] font-bold text-ink">{current ? current.title : "대시보드"}</p>
        <p className="hidden text-[10.5px] text-ink-muted sm:block">신명당 관리자 콘솔</p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            placeholder="상품명, 주문번호 검색"
            aria-label="관리자 검색"
            className="h-9 w-56 rounded-lg border border-transparent bg-[#F2F4F6] pl-9 pr-3 text-[11.5px] text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="button"
          aria-label="알림"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft transition hover:bg-hanji-soft"
        >
          <Bell size={15} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-error" />
        </button>
        <Link to="/admin/accounts" className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-hanji-soft">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-light text-[11px] font-bold text-brand-dark">
            김
          </span>
          <span className="hidden text-[11.5px] font-medium text-ink sm:block">김신명</span>
        </Link>
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          aria-label="로그아웃"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-muted transition hover:text-brand"
        >
          <LogOut size={14} />
        </button>
      </div>
    </header>
  );
}