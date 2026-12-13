import { useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Heart, LayoutGrid, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { SHOP } from "@/lib/catalog";
import { useShop } from "@/lib/shopStore";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export default function Header({ settings, categories = [] }) {
  const shopName = settings?.shopName || SHOP.name;
  const navigate = useNavigate();
  const { cartCount, wishlist, user } = useShop();
  const location = useRouterState({ select: (state) => state.location });
  const [keyword, setKeyword] = useState("");
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = location.search?.category;
  const activeSub = location.search?.sub;

  const submitSearch = (event) => {
    event.preventDefault();
    const q = keyword.trim();
    setMegaOpen(false);
    setMobileOpen(false);
    navigate({ to: "/search", search: { q: q || undefined } });
  };

  const goCategory = (category, sub) => {
    setMegaOpen(false);
    setMobileOpen(false);
    navigate({ to: "/products", search: { category, sub: sub || undefined } });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md">
      <div className="bg-brand-pale">
        <div className="container-page flex h-9 items-center justify-end text-[11.5px] text-brand-dark">
          <div className="flex items-center gap-3 text-ink-muted">
            <Link to="/support/notices" className="transition hover:text-brand">
              공지사항
            </Link>
            <span className="text-line">|</span>
            <Link to="/support" className="transition hover:text-brand">
              고객센터
            </Link>
            {user?.role === "admin" && (
              <>
                <span className="text-line">|</span>
                <Link to="/admin" className="transition hover:text-brand">
                  관리자
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-line">
        <div className="container-page flex items-center gap-3 py-3.5 lg:gap-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="press flex h-10 w-10 items-center justify-center rounded-xl text-ink hover:bg-hanji-soft lg:hidden"
            aria-label="메뉴 열기"
          >
            <Menu size={20} />
          </button>

          <Link to="/" className="shrink-0 leading-none" aria-label={`${shopName} 홈`}>
            <span className="block text-[21px] font-extrabold tracking-[-0.055em] text-ink lg:text-[24px]">
              {shopName}
            </span>
            <span className="mt-1 hidden text-[9px] font-medium tracking-[0.24em] text-ink-muted lg:block">
              {SHOP.nameEn}
            </span>
          </Link>

          <form onSubmit={submitSearch} className="relative hidden flex-1 md:block lg:max-w-xl">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="찾으시는 제구를 검색해 보세요"
              aria-label="상품 검색"
              className="h-11 w-full rounded-xl border border-transparent bg-[#F2F4F6] pl-11 pr-4 text-[13.5px] text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none"
            />
          </form>

          <div className="ml-auto flex items-center gap-1 lg:gap-2">
            <Link
              to={user ? "/mypage" : "/login"}
              className="press hidden items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-hanji-soft sm:flex"
            >
              <User size={18} strokeWidth={1.8} />
              {user ? `${user.name}님` : "로그인"}
            </Link>
            <Link
              to="/mypage/wishlist"
              className="press relative hidden h-10 w-10 items-center justify-center rounded-xl text-ink-soft transition hover:bg-hanji-soft sm:flex"
              aria-label="위시리스트"
            >
              <Heart size={19} strokeWidth={1.8} />
              {wishlist.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              className="press relative flex h-10 w-10 items-center justify-center rounded-xl text-ink-soft transition hover:bg-hanji-soft"
              aria-label="장바구니"
            >
              <ShoppingBag size={19} strokeWidth={1.8} />
              {cartCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        <div className="hidden border-t border-line lg:block" onMouseLeave={() => setMegaOpen(false)}>
          <div className="container-page flex h-11 items-center gap-1">
            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((open) => !open)}
              className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-ink transition hover:bg-hanji-soft"
            >
              <LayoutGrid size={15} className="text-brand" />
              전체 카테고리
              <ChevronDown size={13} className={`text-ink-muted transition ${megaOpen ? "rotate-180" : ""}`} />
            </button>
            <nav className="flex items-center gap-0.5 pl-1">
              {categories.slice(0, 9).map((category) => {
                const active = activeCategory === category.slug;
                return (
                  <button
                    key={category.slug}
                    type="button"
                    onMouseEnter={() => setMegaOpen(false)}
                    onClick={() => goCategory(category.slug)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] transition ${
                      active ? "bg-brand-light font-semibold text-brand-dark" : "text-ink-soft hover:bg-hanji-soft"
                    }`}
                  >
                    {category.name}
                  </button>
                );
              })}
            </nav>
            <div className="ml-auto flex shrink-0 items-center gap-1 text-[12.5px]">
              <Link
                to="/tanghwa"
                className="rounded-lg px-2.5 py-1.5 font-semibold text-brand transition hover:bg-brand-light"
              >
                탱화 출력
              </Link>
              <Link
                to="/tanghwa/custom"
                className="rounded-lg px-2.5 py-1.5 text-ink-soft transition hover:bg-hanji-soft"
              >
                주문제작
              </Link>
              <Link
                to="/products"
                search={{ sort: "best" }}
                className="rounded-lg px-2.5 py-1.5 text-ink-soft transition hover:bg-hanji-soft"
              >
                베스트
              </Link>
            </div>
          </div>

          {megaOpen && (
            <div className="absolute left-0 right-0 top-full border-b border-line bg-white shadow-pop">
              <div className="container-page grid grid-cols-4 gap-x-8 gap-y-6 py-7">
                {categories.map((category) => (
                  <div key={category.slug}>
                    <button
                      type="button"
                      onClick={() => goCategory(category.slug)}
                      className="text-left text-[13.5px] font-semibold text-ink transition hover:text-brand"
                    >
                      {category.name}
                    </button>
                    <ul className="mt-2 space-y-1">
                      {category.subs.map((sub) => (
                        <li key={sub}>
                          <button
                            type="button"
                            onClick={() => goCategory(category.slug, sub)}
                            className={`rounded-md px-1.5 py-1 text-[12px] transition hover:text-brand ${
                              activeSub === sub ? "text-brand" : "text-ink-muted"
                            }`}
                          >
                            {sub}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[88%] max-w-sm overflow-y-auto border-r border-line bg-white p-0">
          <SheetHeader className="flex flex-row items-center justify-between border-b border-line px-5 py-4">
            <SheetTitle className="text-[17px] font-extrabold tracking-[-0.04em]">만신몰</SheetTitle>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-hanji-soft"
              aria-label="닫기"
            >
              <X size={17} />
            </button>
          </SheetHeader>
          <div className="px-5 py-4">
            <form onSubmit={submitSearch} className="relative mb-5">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="상품 검색"
                className="h-11 w-full rounded-xl bg-[#F2F4F6] pl-10 pr-3 text-[13px] focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </form>
            <nav className="space-y-0.5">
              {categories.map((category) => (
                <div key={category.slug} className="py-1.5">
                  <button
                    type="button"
                    onClick={() => goCategory(category.slug)}
                    className="flex w-full items-center justify-between rounded-lg py-1.5 text-left text-[14px] font-semibold text-ink"
                  >
                    {category.name}
                    <ChevronDown size={14} className="text-ink-muted" />
                  </button>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {category.subs.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => goCategory(category.slug, sub)}
                        className="rounded-lg bg-hanji-soft px-2.5 py-1 text-[11.5px] text-ink-soft"
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
            <div className="mb-5 grid grid-cols-2 gap-2">
              <Link
                to="/tanghwa/print"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-brand py-3 text-center text-[12.5px] font-semibold text-white"
              >
                탱화 출력 주문
              </Link>
              <Link
                to="/tanghwa/custom"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-line py-3 text-center text-[12.5px] font-semibold text-ink"
              >
                주문제작 상담
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link
                to={user ? "/mypage" : "/login"}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-line py-3 text-center text-[12.5px] font-semibold text-ink"
              >
                {user ? "마이페이지" : "로그인"}
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-brand py-3 text-center text-[12.5px] font-semibold text-white"
              >
                장바구니 {cartCount}
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}