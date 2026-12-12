import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatCard from "@/components/admin/StatCard";
import { setProductStock } from "@/lib/api/admin";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/admin/inventory")({
  component: AdminInventoryPage,
});

function AdminInventoryPage() {
  const { adminProducts, setAdminProducts } = useShop();
  const [filter, setFilter] = useState("all");

  const list = adminProducts.filter((product) => {
    if (filter === "out") return product.stock <= 0;
    if (filter === "low") return product.stock > 0 && product.stock <= 5;
    return true;
  });

  const adjust = async (id, delta) => {
    const product = adminProducts.find((item) => item.id === id);
    if (!product) return;
    const next = Math.max(0, product.stock + delta);
    setAdminProducts((prev) => prev.map((item) => (item.id === id ? { ...item, stock: next } : item)));
    try {
      await setProductStock(id, next);
    } catch (error) {
      toast.error("재고 저장에 실패했습니다", { description: error.message });
    }
  };

  const totalStock = adminProducts.reduce((sum, product) => sum + product.stock, 0);
  const outCount = adminProducts.filter((product) => product.stock <= 0).length;
  const lowCount = adminProducts.filter((product) => product.stock > 0 && product.stock <= 5).length;

  return (
    <div>
      <AdminPageHeader
        title="재고 관리"
        description="상품별 재고를 확인하고 조정할 수 있습니다."
        crumbs={["재고 관리"]}
        actions={
          <button
            type="button"
            onClick={() => toast.success("재고 수량을 저장했습니다")}
            className="rounded bg-brand px-4 py-2 text-[11.5px] text-hanji transition hover:bg-crimson"
          >
            변경 저장
          </button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="전체 재고" value={`${totalStock.toLocaleString("ko-KR")}개`} />
        <StatCard label="판매중 상품" value={`${adminProducts.length - outCount}개`} />
        <StatCard label="품절 상품" value={`${outCount}개`} tone="crimson" />
        <StatCard label="재고 부족" value={`${lowCount}개`} tone="gold" />
      </div>

      <div className="rounded border border-[#E5E8EB] bg-white">
        <div className="flex gap-1.5 border-b border-[#F0EEE9] p-4">
          {[
            { id: "all", label: "전체" },
            { id: "low", label: "재고 부족" },
            { id: "out", label: "품절" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded px-3 py-1.5 text-[11px] transition ${
                filter === tab.id ? "bg-brand text-hanji" : "border border-[#E5E8EB] text-ink-muted hover:border-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[11.5px]">
            <thead>
              <tr className="border-b border-[#F0EEE9] bg-[#FAFAFA] text-[10.5px] text-ink-muted">
                <th className="px-4 py-2.5 font-normal">상품</th>
                <th className="py-2.5 font-normal">코드</th>
                <th className="py-2.5 font-normal">옵션</th>
                <th className="py-2.5 text-center font-normal">재고</th>
                <th className="py-2.5 text-center font-normal">상태</th>
                <th className="px-4 py-2.5 text-right font-normal">조정</th>
              </tr>
            </thead>
            <tbody>
              {list.map((product) => (
                <tr key={product.id} className="border-b border-[#F7F6F3] last:border-0">
                  <td className="max-w-[260px] truncate px-4 py-3 text-ink">{product.name}</td>
                  <td className="py-3 text-ink-muted">{product.code}</td>
                  <td className="py-3 text-ink-muted">{product.options?.length ? `${product.options.length}개` : "없음"}</td>
                  <td className={`py-3 text-center ${product.stock <= 5 ? "text-crimson" : "text-ink"}`}>
                    {product.stock}
                  </td>
                  <td className="py-3 text-center">
                    <span
                      className={`inline-block rounded border px-1.5 py-0.5 text-[9.5px] ${
                        product.stock <= 0
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : product.stock <= 5
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {product.stock <= 0 ? "품절" : product.stock <= 5 ? "부족" : "정상"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => adjust(product.id, -1)}
                        aria-label="재고 감소"
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#E5E8EB] text-ink-muted hover:border-ink"
                      >
                        <Minus size={10} />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjust(product.id, 1)}
                        aria-label="재고 증가"
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#E5E8EB] text-ink-muted hover:border-ink"
                      >
                        <Plus size={10} />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjust(product.id, 10)}
                        className="rounded border border-[#E5E8EB] px-2 py-1 text-[10px] text-ink-muted hover:border-ink"
                      >
                        +10
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}