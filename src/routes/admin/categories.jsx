import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { categories as seed } from "@/lib/catalog";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategoriesPage,
});

function AdminCategoriesPage() {
  const [tree, setTree] = useState(() =>
    seed.map((category) => ({ slug: category.slug, name: category.name, visible: true, subs: [...category.subs] }))
  );
  const [newMain, setNewMain] = useState("");
  const [newSub, setNewSub] = useState({});

  const move = (index, direction) => {
    const next = [...tree];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setTree(next);
  };

  const addMain = () => {
    if (!newMain.trim()) return toast.error("카테고리명을 입력해 주세요");
    setTree((prev) => [...prev, { slug: `c${Date.now()}`, name: newMain.trim(), visible: true, subs: [] }]);
    setNewMain("");
    toast.success("카테고리를 추가했습니다");
  };

  const addSub = (slug) => {
    const value = (newSub[slug] || "").trim();
    if (!value) return toast.error("하위 카테고리명을 입력해 주세요");
    setTree((prev) => prev.map((item) => (item.slug === slug ? { ...item, subs: [...item.subs, value] } : item)));
    setNewSub((prev) => ({ ...prev, [slug]: "" }));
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
                <button type="button" onClick={() => move(index, -1)} aria-label="위로" className="text-ink-muted hover:text-ink">
                  <ChevronUp size={14} />
                </button>
                <button type="button" onClick={() => move(index, 1)} aria-label="아래로" className="text-ink-muted hover:text-ink">
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setTree((prev) =>
                      prev.map((item) => (item.slug === category.slug ? { ...item, visible: !item.visible } : item))
                    )
                  }
                  aria-label="노출 전환"
                  className="text-ink-muted hover:text-ink"
                >
                  {category.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTree((prev) => prev.filter((item) => item.slug !== category.slug));
                    toast.success("카테고리를 삭제했습니다");
                  }}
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
                  className="flex items-center gap-1.5 rounded border border-[#E5E8EB] bg-[#FAFAFA] px-2.5 py-1 text-[11px] text-ink-soft"
                >
                  {sub}
                  <button
                    type="button"
                    onClick={() =>
                      setTree((prev) =>
                        prev.map((item) =>
                          item.slug === category.slug
                            ? { ...item, subs: item.subs.filter((value) => value !== sub) }
                            : item
                        )
                      )
                    }
                    aria-label={`${sub} 삭제`}
                    className="text-ink-muted hover:text-crimson"
                  >
                    <Trash2 size={10} />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1">
                <input
                  value={newSub[category.slug] || ""}
                  onChange={(event) => setNewSub((prev) => ({ ...prev, [category.slug]: event.target.value }))}
                  placeholder="하위 카테고리"
                  className="h-7 w-32 rounded border border-[#E5E8EB] px-2 text-[10.5px] focus:border-gilt focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addSub(category.slug)}
                  aria-label="하위 카테고리 추가"
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#E5E8EB] text-ink-muted hover:border-ink"
                >
                  <Plus size={11} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}