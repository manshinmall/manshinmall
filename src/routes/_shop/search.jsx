import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import { popularKeywords } from "@/lib/catalog";
import { fetchCatalog } from "@/lib/api/products";
import { sortProducts } from "@/lib/productSort";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/search")({
  validateSearch: (search) => ({ q: search.q }),
  head: () => ({ meta: [{ title: "상품 검색 | 만신몰" }] }),
  loader: () => fetchCatalog(),
  component: SearchPage,
});

function SearchPage() {
  const { products } = Route.useLoaderData();
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const { recentSearches, addSearch, clearSearches } = useShop();
  const [keyword, setKeyword] = useState(q || "");
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    const term = (q || "").trim();
    if (!term) return [];
    const matched = products.filter(
      (product) =>
        product.name.includes(term) ||
        product.sub.includes(term) ||
        product.code.toLowerCase().includes(term.toLowerCase()) ||
        product.short.includes(term)
    );
    return sortProducts(matched, "best");
  }, [q, products]);

  const suggestions = useMemo(() => {
    const term = keyword.trim();
    if (!term) return [];
    return products.filter((product) => product.name.includes(term)).slice(0, 5);
  }, [keyword, products]);

  const submit = (term) => {
    const value = String(term || "").trim();
    if (!value) return;
    addSearch(value);
    setKeyword(value);
    setFocused(false);
    navigate({ to: "/search", search: { q: value } });
  };

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-center font-display text-[24px] tracking-[-0.03em] text-ink sm:text-[30px]">
          상품 검색
        </h1>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit(keyword);
          }}
          className="relative mt-6"
        >
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="상품명 또는 상품코드로 검색해 보세요"
            aria-label="검색어"
            className="h-14 w-full border border-ink bg-white pl-5 pr-14 text-[13.5px] text-ink placeholder:text-ink-muted/70 focus:outline-none"
          />
          {keyword && (
            <button
              type="button"
              onClick={() => setKeyword("")}
              aria-label="검색어 지우기"
              className="absolute right-12 top-1/2 -translate-y-1/2 text-ink-muted"
            >
              <X size={16} />
            </button>
          )}
          <button
            type="submit"
            aria-label="검색"
            className="absolute right-0 top-0 flex h-14 w-12 items-center justify-center bg-brand text-hanji transition hover:bg-crimson"
          >
            <Search size={18} />
          </button>

          {focused && suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-20 border border-t-0 border-line bg-white shadow-lg">
              {suggestions.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onMouseDown={() => submit(product.name)}
                    className="flex w-full items-center justify-between px-5 py-3 text-left text-[12.5px] text-ink-soft transition hover:bg-hanji-soft"
                  >
                    <span className="truncate">{product.name}</span>
                    <span className="ml-3 shrink-0 text-[10.5px] text-ink-muted">{product.code}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-ink-muted">최근 검색어</p>
            {recentSearches.length === 0 ? (
              <p className="mt-3 text-[12px] text-ink-muted">최근 검색 기록이 없습니다.</p>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {recentSearches.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => submit(item)}
                      className="border border-line bg-white px-3 py-1.5 text-[11.5px] text-ink-soft transition hover:border-ink"
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={clearSearches}
                  className="mt-3 text-[11px] text-ink-muted underline underline-offset-2"
                >
                  전체 삭제
                </button>
              </>
            )}
          </div>
          <div>
            <p className="text-[11px] tracking-[0.18em] text-ink-muted">인기 검색어</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {popularKeywords.map((item, index) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => submit(item)}
                  className="flex items-center gap-1.5 border border-line bg-white px-3 py-1.5 text-[11.5px] text-ink-soft transition hover:border-ink"
                >
                  <span className="text-[10px] text-crimson">{index + 1}</span>
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {q && (
        <div className="mt-14">
          <div className="border-b border-line pb-5">
            <p className="text-[12.5px] text-ink-muted">
              <span className="font-medium text-crimson">‘{q}’</span> 검색 결과{" "}
              <span className="font-medium text-ink">{results.length}</span>건
            </p>
          </div>
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-line bg-white py-24 text-center">
              <p className="font-display text-[17px] text-ink">검색 결과가 없습니다</p>
              <p className="mt-2 text-[12px] text-ink-muted">
                다른 검색어를 입력하시거나 카테고리에서 찾아보세요.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                {popularKeywords.slice(0, 4).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => submit(item)}
                    className="border border-line px-3 py-1.5 text-[11.5px] text-ink-muted transition hover:border-ink hover:text-ink"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}