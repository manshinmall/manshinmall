import { Link, useLocation } from "@tanstack/react-router";
import { X } from "lucide-react";
import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  Package,
  Palette,
  Printer,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Ticket,
  Users,
} from "lucide-react";

const links = [
  { label: "대시보드", to: "/admin", icon: LayoutDashboard, exact: true },
  { label: "상품 관리", to: "/admin/products", icon: Package },
  { label: "카테고리 관리", to: "/admin/categories", icon: FolderTree },
  { label: "재고 관리", to: "/admin/inventory", icon: Boxes },
  { label: "주문 관리", to: "/admin/orders", icon: ShoppingCart },
  { label: "탱화 주문 관리", to: "/admin/tanghwa", icon: Printer },
  { label: "회원 관리", to: "/admin/members", icon: Users },
  { label: "게시판 관리", to: "/admin/boards", icon: MessageSquare },
  { label: "프로모션 관리", to: "/admin/promotions", icon: Ticket },
  { label: "디자인 관리", to: "/admin/design", icon: Palette },
  { label: "쇼핑몰 설정", to: "/admin/settings", icon: Settings },
  { label: "관리자 계정", to: "/admin/accounts", icon: ShieldCheck },
];

export default function AdminSidebar({ open, onClose }) {
  const { pathname } = useLocation();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="메뉴 닫기"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#191F28]/40 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[236px] flex-col border-r border-line bg-white transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link to="/admin" className="leading-none" onClick={onClose}>
            <span className="block text-[18px] font-extrabold tracking-[-0.045em] text-ink">만신몰</span>
            <span className="mt-1 block text-[9px] font-semibold tracking-[0.2em] text-brand">ADMIN CONSOLE</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-hanji-soft lg:hidden"
            aria-label="닫기"
          >
            <X size={17} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 pb-4">
          <ul className="space-y-0.5">
            {links.map((link) => {
              const active = link.exact
                ? pathname === link.to
                : pathname === link.to || pathname.startsWith(`${link.to}/`);
              const Icon = link.icon;
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={onClose}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] transition ${
                      active
                        ? "bg-brand-light font-bold text-brand-dark"
                        : "font-medium text-ink-soft hover:bg-hanji-soft hover:text-ink"
                    }`}
                  >
                    <Icon size={15} strokeWidth={active ? 2 : 1.7} />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-line px-4 py-4">
          <Link
            to="/"
            className="flex items-center justify-between rounded-lg bg-hanji-soft px-3 py-2.5 text-[11.5px] font-medium text-ink-soft transition hover:text-brand"
          >
            쇼핑몰 바로가기
            <span>→</span>
          </Link>
          <p className="mt-3 text-[10px] text-ink-muted">© 2026 MANSHINMALL</p>
        </div>
      </aside>
    </>
  );
}