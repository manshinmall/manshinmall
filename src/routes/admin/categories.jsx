import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { deleteCategory, saveCategory } from "@/lib/api/admin";
import { fetchCatalog } from "@/lib/api/products";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategoriesPage,
});

function AdminCategoriesPage() {
  const loadTree = () =>
    fetchCatalog().then(({ categories }) =>
      categories.map((category) => ({ slug: category.slug, name: category.name, subs: [...category.subs] }))
    );
  const { data: tree, setData: setTree, reload } = useAsyncData(loadTree, {
    initial: [],
    errorMessage: "카테고리를 불러오지 못했습니다",
  });
  const [newMain, setNewMain] = useState("");

  const addMain = async () => {
    if (!newMain.trim()) return toast.error("카테고리명을 입력해 주세요");
    const slug = `c${Date.now()}`;
    try {
      await saveCategory({ slug, name: newMain.trim(), sortOrder: tree.length });
      setNewMain("");
      await reload();
      toast.success("카테고리를 추가했습니다");
    } catch (error) {
      toast.error("카테고리 추가에 실패했습니다", { description: error.message });
    }
  };

  const removeMain = async (slug) => {
    try {
      await deleteCategory(slug);
      await reload();
      toast.success("카테고리를 삭제했습니다");
    } catch (error) {
      toast.error("카테고리를 삭제하지 못했습니다", {
        description: "해당 카테고리에 상품이 있으면 먼저 상품을 옮기거나 삭제해야 합니다.",
      });
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="카테고리 관리"
        description="대분류와 하위 카테고리를 관리합니다."
        crumbs={["카테고리 관리"]}
      />

      <div className="mb-4 flex flex-wrap gap-2 rounded border border-[#E5E8EB] bg-white p-4">
        <input
          value={newMain}
          onChange={(event) => setNewMain(event.target.value)}
          placeholder="새 대분류 이름"
          className="h-9 flex-1 rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
        />
        <button
          type="button"
          onClick={addMain}
          className="flex items-center gap-1.5 rounded bg-brand px-4 py-2 text-[11.5px] text-hanji transition hover:bg-crimson"
        >
          <Plus size={12} /> 대분류 추가
        </button>
      </div>

      <div className="space-y-2">
        {tree.map((category, index) => (
          <div key={category.slug} className="rounded border border-[#E5E8EB] bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#F0EEE9] px-4 py-3">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-hanji text-[10px] text-ink-muted">
                {index + 1}
              </span>
              <p className="text-[12.5px] font-medium text-ink">{category.name}</p>
              <span className="text-[10px] text-ink-muted">하위 {category.subs.length}개</span>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => removeMain(category.slug)}
                  aria-label="삭제"
                  className="text-ink-muted hover:text-crimson"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 px-4 py-3">
              {category.subs.map((sub) => (
                <span
                  key={sub}
                  className="rounded border border-[#E5E8EB] bg-[#FAFAFA] px-2.5 py-1 text-[11px] text-ink-soft"
                >
                  {sub}
                </span>
              ))}
              <span className="text-[10px] text-ink-muted">
                하위 카테고리는 상품 등록 화면에서 추가합니다.
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}