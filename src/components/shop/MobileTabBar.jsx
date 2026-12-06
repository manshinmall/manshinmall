import { Link, useLocation } from "@tanstack/react-router";
import { Heart, Home, LayoutGrid, Search, User } from "lucide-react";
import { useShop } from "@/lib/shopStore";

const tabs = [
  { label: "홈", to: "/", icon: Home },
  { label: "카테고리", to: "/products", icon: LayoutGrid },
  { label: "검색", to: "/search", icon: Search },
  { label: "위시", to: "/mypage/wishlist", icon: Heart },
  { label: "마이", to: "/mypage", icon: User },
];

export default function MobileTabBar() {
  const { pathname } = useLocation();
  const { cartCount } = useShop();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = pathname === tab.to || (tab.to !== "/" && pathname.startsWith(tab.to));
          const Icon = tab.icon;
          return (
            <Link
              key={tab.label}
              to={tab.to}
              className={`press flex min-h-[58px] flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition ${
                active ? "text-brand" : "text-ink-muted"
              }`}
            >
              <span className="relative">
                <Icon size={20} strokeWidth={active ? 2.1 : 1.7} />
                {tab.label === "홈" && cartCount > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand px-1 text-[8px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}