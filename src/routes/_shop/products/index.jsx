import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import Breadcrumb from "@/components/shop/Breadcrumb";
import Pagination from "@/components/shop/Pagination";
import ProductCard from "@/components/shop/ProductCard";
import ProductFilter from "@/components/shop/ProductFilter";
import { fetchCatalog } from "@/lib/api/products";
import { sortProducts } from "@/lib/productSort";

const PAGE_SIZE = 12;

const sortOptions = [
  { id: "popular", label: "인기순" },
  { id: "best", label: "판매량순" },
  { id: "new", label: "신상품순" },
  { id: "rating", label: "평점순" },
  { id: "price-asc", label: "낮은 가격순" },
  { id: "price-desc", label: "높은 가격순" },
  { id: "name", label: "상품명순" },
];

const priceMatch = (price, range) => {
  if (range === "under5") return price <= 50000;
  if (range === "5to20") return price > 50000 && price <= 200000;
  if (range === "20to50") return price > 200000 && price <= 500000;
  if (range === "over50") return price > 500000;
  return true;
};

export const Route = createFileRoute("/_shop/products/")({
  validateSearch: (search) => ({
    category: search.category,
    sub: search.sub,
    sort: search.sort,
  }),
  head: () => ({
    meta: [{ title: "전체 상품 | 만신몰" }],
  }),
  loader: () => fetchCatalog(),
  component: ProductsPage,
});

function ProductsPage() {
  const { products, categories } = Route.useLoaderData();
  const search = Route.useSearch();
  const [filters, setFilters] = useState({
    category: search.category || "all",
    sub: search.sub || "all",
    price: "all",
    available: "all",
  });
  const [sort, setSort] = useState(search.sort || "popular");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const counts = useMemo(() => {
    const byCategory = {};
    products.forEach((product) => {
      byCategory[product.cat] = (byCategory[product.cat] || 0) + 1;
    });
    return { total: products.length, byCategory };
  }, [products]);

  const filtered = useMemo(() => {
    const list = products.filter((product) => {
      if (filters.category !== "all" && product.cat !== filters.category) return false;
      if (filters.sub !== "all" && product.sub !== filters.sub) return false;
      if (!priceMatch(product.price, filters.price)) return false;
      if (filters.available === "in" && product.stock <= 0) return false;
      if (filters.available === "out" && product.stock > 0) return false;
      return true;
    });

    return sortProducts(list, sort);
  }, [filters, sort, products]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const category = categories.find((item) => item.slug === filters.category);

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const reset = () => {
    setFilters({ category: "all", sub: "all", price: "all", available: "all" });
    setSort("popular");
    setPage(1);
  };

  return (
    <div className="container-page py-8 lg:py-12">
      <Breadcrumb
        items={[
          { label: "전체 상품", to: "/products" },
          ...(category ? [{ label: category.name }] : []),
          ...(filters.sub !== "all" ? [{ label: filters.sub }] : []),
        ]}
      />

      <div className="mt-6 border-b border-line pb-6">
        <p className="text-[11.5px] font-bold text-brand">
          {category ? category.en.toUpperCase() : "SHOP"}
        </p>
        <h1 className="mt-1.5 text-[25px] font-extrabold tracking-[-0.04em] text-ink sm:text-[29px]">
          {filters.sub !== "all" ? filters.sub : category ? category.name : "전체 상품"}
        </h1>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-ink-muted">
          {category
            ? category.desc
            : "무복과 무구, 제기와 부적 재료까지. 의례에 필요한 물건을 한자리에서 살펴보세요."}
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[236px_1fr]">
        <aside className="hidden lg:block">
          <ProductFilter
            filters={filters}
            onChange={updateFilters}
            onReset={reset}
            counts={counts}
            categories={categories}
          />
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="text-[12px] text-ink-muted">
              총 <span className="font-medium text-ink">{filtered.length}</span>개 상품
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((open) => !open)}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11.5px] font-medium text-ink-soft transition hover:border-brand hover:text-brand lg:hidden"
              >
                <SlidersHorizontal size={13} />
                필터
              </button>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setPage(1);
                  }}
                  aria-label="정렬 기준"
                  className="h-9 appearance-none rounded-lg border border-line bg-white pl-3 pr-8 text-[11.5px] font-medium text-ink-soft focus:border-brand focus:outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
                />
              </div>
            </div>
          </div>

          {showFilters && (
            <div className="mb-6 rounded-2xl border border-line bg-white p-4 lg:hidden">
              <ProductFilter
                filters={filters}
                onChange={updateFilters}
                onReset={reset}
                counts={counts}
                categories={categories}
              />
            </div>
          )}

          {pageItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-white py-24 text-center">
              <p className="text-[15px] font-bold text-ink">조건에 맞는 상품이 없습니다</p>
              <p className="mt-2 text-[12px] text-ink-muted">필터를 초기화하고 다시 확인해 보세요.</p>
              <button
                type="button"
                onClick={reset}
                className="mt-5 rounded-xl bg-brand px-5 py-3 text-[12px] font-bold text-white shadow-blue transition hover:bg-brand-dark"
              >
                필터 초기화
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
              {pageItems.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}