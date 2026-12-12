import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Image } from "@/components/ui/image";
import { fetchCatalog } from "@/lib/api/products";
import { deleteProducts, setProductActive } from "@/lib/api/admin";
import { won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/admin/products/")({
  component: AdminProductsPage,
});

function AdminProductsPage() {
  const { adminProducts, refreshAdminProducts } = useShop();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCatalog()
      .then(({ categories: list }) => setCategories(list))
      .catch(() => setCategories([]));
  }, []);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("recent");
  const [selected, setSelected] = useState([]);

  const list = useMemo(() => {
    let result = adminProducts.filter((product) => {
      const term = keyword.trim();
      if (term && !product.name.includes(term) && !product.code.toLowerCase().includes(term.toLowerCase())) return false;
      if (category !== "all" && product.cat !== category) return false;
      if (status === "soldout" && product.stock > 0) return false;
      if (status === "selling" && product.stock <= 0) return false;
      if (status === "low" && (product.stock > 5 || product.stock <= 0)) return false;
      return true;
    });
    if (sort === "price-asc") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "stock") result = [...result].sort((a, b) => a.stock - b.stock);
    return result;
  }, [adminProducts, keyword, category, status, sort]);

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const removeSelected = async () => {
    if (selected.length === 0) return toast.error("삭제할 상품을 선택해 주세요");
    try {
      await deleteProducts(selected);
      await refreshAdminProducts();
      toast.success(`${selected.length}개 상품을 삭제했습니다`);
      setSelected([]);
    } catch (error) {
      toast.error("삭제에 실패했습니다", { description: error.message });
    }
  };

  const toggleVisible = async (id) => {
    const product = adminProducts.find((item) => item.id === id);
    if (!product) return;
    try {
      await setProductActive(id, Boolean(product.hidden));
      await refreshAdminProducts();
      toast.success("전시 상태를 변경했습니다");
    } catch (error) {
      toast.error("변경에 실패했습니다", { description: error.message });
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="상품 관리"
        description={`전체 ${adminProducts.length}개 상품`}
        crumbs={["상품 관리"]}
        actions={
          <Link
            to="/admin/products/new"
            className="rounded bg-brand px-4 py-2 text-[11.5px] text-hanji transition hover:bg-crimson"
          >
            상품 등록
          </Link>
        }
      />

      <div className="rounded border border-[#E5E8EB] bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#F0EEE9] p-4">
          <div className="relative">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="상품명 또는 코드"
              aria-label="상품 검색"
              className="h-9 w-52 rounded border border-[#E5E8EB] bg-[#FAFAFA] pl-3 pr-8 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <Search size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          </div>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="카테고리 필터"
            className="h-9 rounded border border-[#E5E8EB] bg-white px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
          >
            <option value="all">전체 카테고리</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="판매 상태 필터"
            className="h-9 rounded border border-[#E5E8EB] bg-white px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
          >
            <option value="all">전체 상태</option>
            <option value="selling">판매중</option>
            <option value="soldout">품절</option>
            <option value="low">재고 부족</option>
          </select>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="정렬"
            className="h-9 rounded border border-[#E5E8EB] bg-white px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
          >
            <option value="recent">최근 등록순</option>
            <option value="price-asc">가격 낮은순</option>
            <option value="price-desc">가격 높은순</option>
            <option value="stock">재고 적은순</option>
          </select>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={removeSelected}
              className="rounded border border-[#E5E8EB] px-3 py-2 text-[11px] text-ink-soft transition hover:border-crimson hover:text-crimson"
            >
              선택 삭제
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[11.5px]">
            <thead>
              <tr className="border-b border-[#F0EEE9] bg-[#FAFAFA] text-[10.5px] text-ink-muted">
                <th className="w-10 px-4 py-2.5">
                  <input
                    type="checkbox"
                    checked={selected.length === list.length && list.length > 0}
                    onChange={() => setSelected(selected.length === list.length ? [] : list.map((item) => item.id))}
                    aria-label="전체 선택"
                    className="h-3.5 w-3.5 accent-[#3182F6]"
                  />
                </th>
                <th className="py-2.5 font-normal">상품</th>
                <th className="py-2.5 font-normal">카테고리</th>
                <th className="py-2.5 text-right font-normal">판매가</th>
                <th className="py-2.5 text-right font-normal">재고</th>
                <th className="py-2.5 text-center font-normal">상태</th>
                <th className="py-2.5 text-center font-normal">전시</th>
                <th className="px-4 py-2.5 text-right font-normal">관리</th>
              </tr>
            </thead>
            <tbody>
              {list.map((product) => (
                <tr key={product.id} className="border-b border-[#F7F6F3] last:border-0 hover:bg-[#FCFCFB]">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(product.id)}
                      onChange={() => toggleSelect(product.id)}
                      aria-label={`${product.name} 선택`}
                      className="h-3.5 w-3.5 accent-[#3182F6]"
                    />
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-11 w-9 shrink-0 overflow-hidden rounded bg-hanji">
                        <Image src={product.image} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <Link
                          to="/admin/products/$productId"
                          params={{ productId: product.id }}
                          className="block max-w-[240px] truncate text-ink hover:text-crimson"
                        >
                          {product.name}
                        </Link>
                        <p className="text-[10px] text-ink-muted">{product.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-ink-muted">{product.sub || product.catName}</td>
                  <td className="py-3 text-right text-ink">{won(product.price)}</td>
                  <td className={`py-3 text-right ${product.stock <= 5 ? "text-crimson" : "text-ink"}`}>
                    {product.stock}
                  </td>
                  <td className="py-3 text-center">
                    <span
                      className={`inline-block rounded border px-1.5 py-0.5 text-[9.5px] ${
                        product.stock > 0
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-rose-200 bg-rose-50 text-rose-700"
                      }`}
                    >
                      {product.stock > 0 ? "판매중" : "품절"}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <button
                      type="button"
                      onClick={() => toggleVisible(product.id)}
                      aria-label="전시 상태 변경"
                      className="text-ink-muted hover:text-ink"
                    >
                      {product.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to="/admin/products/$productId/edit"
                        params={{ productId: product.id }}
                        aria-label="수정"
                        className="text-ink-muted hover:text-ink"
                      >
                        <Pencil size={13} />
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteProducts([product.id]);
                            await refreshAdminProducts();
                            toast.success("상품을 삭제했습니다");
                          } catch (error) {
                            toast.error("삭제에 실패했습니다", { description: error.message });
                          }
                        }}
                        aria-label="삭제"
                        className="text-ink-muted hover:text-crimson"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-[11.5px] text-ink-muted">
                    조건에 맞는 상품이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#F0EEE9] px-4 py-3 text-[10.5px] text-ink-muted">
          <span>총 {list.length}개 · 선택 {selected.length}개</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((page) => (
              <button
                key={page}
                type="button"
                className={`h-7 w-7 rounded border text-[10.5px] ${
                  page === 1 ? "border-ink bg-brand text-hanji" : "border-[#E5E8EB] bg-white hover:border-ink"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}