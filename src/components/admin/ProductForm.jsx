import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { fetchCatalog } from "@/lib/api/products";
import { discountRate, won } from "@/lib/format";

const emptyOption = () => ({ name: "옵션", values: [{ label: "기본", extra: 0, stock: 0 }] });

const cardClass = "rounded border border-[#E5E8EB] bg-white p-5";
const labelClass = "mb-1.5 block text-[11px] text-ink-muted";
const inputClass =
  "h-10 w-full rounded border border-[#E5E8EB] bg-white px-3 text-[12px] text-ink focus:border-gilt focus:outline-none";

export default function ProductForm({ initial, mode = "new", onSubmit, onCancel }) {
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchCatalog()
      .then(({ categories: list }) => setCategories(list))
      .catch(() => setCategories([]));
  }, []);

  const [form, setForm] = useState(() => ({
    name: initial?.name || "",
    code: initial?.code || "",
    category: initial?.cat || "clothing",
    sub: initial?.sub || "",
    maker: initial?.maker || "",
    origin: initial?.origin || "대한민국",
    short: initial?.short || "",
    listPrice: initial?.listPrice || "",
    price: initial?.price || "",
    supplyPrice: initial ? Math.round(initial.price * 0.7) : "",
    taxType: "과세",
    images: initial ? [initial.image] : [],
    stock: initial?.stock ?? 0,
    minQty: 1,
    maxQty: 10,
    status: initial?.stock === 0 ? "soldout" : "selling",
    visible: true,
    best: Boolean(initial?.best),
    newArrival: Boolean(initial?.newArrival),
    recommended: Boolean(initial?.recommended),
    description: initial?.desc?.join("\n\n") || "",
    optionsEnabled: Boolean(initial?.options),
    options: initial?.options?.map((option) => ({
      name: option.name,
      values: option.values.map((value) => ({ label: value.label, extra: value.extra, stock: initial.stock })),
    })) || [emptyOption()],
  }));
  const [preview, setPreview] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const category = categories.find((item) => item.slug === form.category);
  const rate = discountRate(Number(form.price) || 0, Number(form.listPrice) || 0);

  // 선택한 사진을 Supabase Storage(product-images 버킷)에 올리고 공개 URL 을 저장합니다.
  const addImages = async (files) => {
    setUploading(true);
    try {
      const urls = [];
      for (const file of Array.from(files)) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage
          .from("product-images")
          .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });
        if (error) throw error;
        const { data } = supabase.storage.from("product-images").getPublicUrl(path);
        urls.push(data.publicUrl);
      }
      set("images", [...form.images, ...urls].slice(0, 6));
      toast.success(`${urls.length}장을 업로드했습니다`);
    } catch (error) {
      toast.error("이미지 업로드에 실패했습니다", { description: error.message });
    } finally {
      setUploading(false);
    }
  };

  const moveImage = (index, direction) => {
    const next = [...form.images];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    set("images", next);
  };

  const updateOption = (groupIndex, patch) => {
    set(
      "options",
      form.options.map((group, index) => (index === groupIndex ? { ...group, ...patch } : group))
    );
  };

  const updateValue = (groupIndex, valueIndex, patch) => {
    set(
      "options",
      form.options.map((group, index) =>
        index === groupIndex
          ? {
              ...group,
              values: group.values.map((value, vIndex) =>
                vIndex === valueIndex ? { ...value, ...patch } : value
              ),
            }
          : group
      )
    );
  };

  const submit = () => {
    if (!form.name.trim()) return toast.error("상품명을 입력해 주세요");
    if (!form.code.trim()) return toast.error("상품코드를 입력해 주세요");
    if (!form.price) return toast.error("판매가를 입력해 주세요");
    onSubmit({
      ...form,
      cat: form.category,
      price: Number(form.price),
      listPrice: Number(form.listPrice) || Number(form.price),
      stock: Number(form.stock),
      image: form.images[0],
      images: form.images,
      options: form.optionsEnabled ? form.options : [],
      desc: form.description.split("\n").filter(Boolean),
      badge: form.best ? "best" : form.newArrival ? "new" : null,
    });
  };

  return (
    <div className="space-y-4">
      <section className={cardClass}>
        <h2 className="mb-4 text-[13px] font-medium text-ink">기본 정보</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>상품명 *</label>
            <input value={form.name} onChange={(event) => set("name", event.target.value)} className={inputClass} placeholder="예: 진홍 명주 무복 일습" />
          </div>
          <div>
            <label className={labelClass}>상품코드 *</label>
            <input value={form.code} onChange={(event) => set("code", event.target.value)} className={inputClass} placeholder="SM-1001" />
          </div>
          <div>
            <label className={labelClass}>제조사</label>
            <input value={form.maker} onChange={(event) => set("maker", event.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>카테고리</label>
            <select
              value={form.category}
              onChange={(event) => {
                set("category", event.target.value);
                set("sub", "");
              }}
              className={inputClass}
            >
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>상세 카테고리</label>
            <select value={form.sub} onChange={(event) => set("sub", event.target.value)} className={inputClass}>
              <option value="">선택해 주세요</option>
              {category?.subs.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>원산지</label>
            <input value={form.origin} onChange={(event) => set("origin", event.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>짧은 설명</label>
            <input value={form.short} onChange={(event) => set("short", event.target.value)} className={inputClass} placeholder="목록과 상세 상단에 노출됩니다." />
          </div>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="mb-4 text-[13px] font-medium text-ink">가격 정보</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>정상가</label>
            <input value={form.listPrice} onChange={(event) => set("listPrice", event.target.value.replace(/[^0-9]/g, ""))} className={inputClass} placeholder="0" />
          </div>
          <div>
            <label className={labelClass}>판매가 *</label>
            <input value={form.price} onChange={(event) => set("price", event.target.value.replace(/[^0-9]/g, ""))} className={inputClass} placeholder="0" />
          </div>
          <div>
            <label className={labelClass}>할인율</label>
            <div className="flex h-10 items-center rounded border border-[#F0EEE9] bg-[#FAFAFA] px-3 text-[12px] text-crimson">
              {rate}%
            </div>
          </div>
          <div>
            <label className={labelClass}>공급가 (관리용)</label>
            <input value={form.supplyPrice} onChange={(event) => set("supplyPrice", event.target.value.replace(/[^0-9]/g, ""))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>과세 여부</label>
            <select value={form.taxType} onChange={(event) => set("taxType", event.target.value)} className={inputClass}>
              <option>과세</option>
              <option>면세</option>
            </select>
          </div>
          <div className="flex items-end text-[11px] text-ink-muted sm:col-span-2">
            판매가 기준 예상 마진 {won(Math.max(0, (Number(form.price) || 0) - (Number(form.supplyPrice) || 0)))}
          </div>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="mb-4 text-[13px] font-medium text-ink">이미지 관리</h2>
        <div className="flex flex-wrap gap-3">
          {form.images.map((image, index) => (
            <div key={`${image}-${index}`} className="group relative h-28 w-24 overflow-hidden rounded border border-[#E5E8EB]">
              <img src={image} alt={`상품 이미지 ${index + 1}`} className="h-full w-full object-cover" />
              {index === 0 && (
                <span className="absolute left-1 top-1 rounded bg-brand px-1 py-0.5 text-[8px] text-hanji">대표</span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-brand/70 py-1 opacity-0 transition group-hover:opacity-100">
                <button type="button" onClick={() => moveImage(index, -1)} aria-label="앞으로" className="text-hanji">
                  <ArrowUp size={11} className="-rotate-90" />
                </button>
                <button type="button" onClick={() => moveImage(index, 1)} aria-label="뒤로" className="text-hanji">
                  <ArrowDown size={11} className="-rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => set("images", form.images.filter((_, i) => i !== index))}
                  aria-label="삭제"
                  className="text-hanji"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          ))}
          <label className="flex h-28 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-dashed border-[#D8D4CC] text-ink-muted transition hover:border-ink">
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            <span className="text-[9.5px]">{uploading ? "업로드 중" : "이미지 추가"}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              className="hidden"
              onChange={(event) => event.target.files && addImages(event.target.files)}
            />
          </label>
        </div>
        <p className="mt-3 text-[10.5px] text-ink-muted">첫 번째 이미지가 대표 이미지로 사용됩니다. 최대 6장.</p>
      </section>

      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[13px] font-medium text-ink">상품 옵션</h2>
          <label className="flex items-center gap-2 text-[11px] text-ink-muted">
            <input
              type="checkbox"
              checked={form.optionsEnabled}
              onChange={(event) => set("optionsEnabled", event.target.checked)}
              className="h-4 w-4 accent-[#3182F6]"
            />
            옵션 사용
          </label>
        </div>

        {form.optionsEnabled && (
          <div className="space-y-4">
            {form.options.map((group, groupIndex) => (
              <div key={groupIndex} className="rounded border border-[#F0EEE9] p-4">
                <div className="flex items-center gap-2">
                  <input
                    value={group.name}
                    onChange={(event) => updateOption(groupIndex, { name: event.target.value })}
                    className="h-9 w-40 rounded border border-[#E5E8EB] px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
                    placeholder="옵션명"
                  />
                  <button
                    type="button"
                    onClick={() => set("options", form.options.filter((_, i) => i !== groupIndex))}
                    className="ml-auto text-[10.5px] text-ink-muted hover:text-crimson"
                  >
                    옵션 삭제
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  {group.values.map((value, valueIndex) => (
                    <div key={valueIndex} className="flex flex-wrap items-center gap-2">
                      <input
                        value={value.label}
                        onChange={(event) => updateValue(groupIndex, valueIndex, { label: event.target.value })}
                        className="h-9 flex-1 rounded border border-[#E5E8EB] px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
                        placeholder="옵션값"
                      />
                      <input
                        value={value.extra}
                        onChange={(event) =>
                          updateValue(groupIndex, valueIndex, { extra: Number(event.target.value.replace(/[^0-9]/g, "")) })
                        }
                        className="h-9 w-24 rounded border border-[#E5E8EB] px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
                        placeholder="추가금"
                      />
                      <input
                        value={value.stock}
                        onChange={(event) =>
                          updateValue(groupIndex, valueIndex, { stock: Number(event.target.value.replace(/[^0-9]/g, "")) })
                        }
                        className="h-9 w-20 rounded border border-[#E5E8EB] px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
                        placeholder="재고"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateOption(groupIndex, { values: group.values.filter((_, i) => i !== valueIndex) })
                        }
                        aria-label="옵션값 삭제"
                        className="text-ink-muted hover:text-crimson"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateOption(groupIndex, {
                      values: [...group.values, { label: "", extra: 0, stock: 0 }],
                    })
                  }
                  className="mt-3 flex items-center gap-1 text-[10.5px] text-crimson"
                >
                  <Plus size={11} /> 옵션값 추가
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => set("options", [...form.options, emptyOption()])}
              className="flex items-center gap-1 rounded border border-[#E5E8EB] px-3 py-2 text-[11px] text-ink-soft hover:border-ink"
            >
              <Plus size={11} /> 옵션 그룹 추가
            </button>
          </div>
        )}
      </section>

      <section className={cardClass}>
        <h2 className="mb-4 text-[13px] font-medium text-ink">판매 정보</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>재고 수량</label>
            <input value={form.stock} onChange={(event) => set("stock", event.target.value.replace(/[^0-9]/g, ""))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>최소 구매 수량</label>
            <input value={form.minQty} onChange={(event) => set("minQty", event.target.value.replace(/[^0-9]/g, ""))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>최대 구매 수량</label>
            <input value={form.maxQty} onChange={(event) => set("maxQty", event.target.value.replace(/[^0-9]/g, ""))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>판매 상태</label>
            <select value={form.status} onChange={(event) => set("status", event.target.value)} className={inputClass}>
              <option value="selling">판매중</option>
              <option value="soldout">품절</option>
              <option value="stopped">판매중지</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-5 border-t border-[#F0EEE9] pt-4 text-[11.5px] text-ink-soft">
          {[
            ["visible", "전시하기"],
            ["best", "BEST 상품"],
            ["newArrival", "NEW 상품"],
            ["recommended", "추천 상품"],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(event) => set(key, event.target.checked)}
                className="h-4 w-4 accent-[#3182F6]"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[13px] font-medium text-ink">상품 설명</h2>
          <button
            type="button"
            onClick={() => setPreview((value) => !value)}
            className="text-[10.5px] text-ink-muted underline underline-offset-2"
          >
            {preview ? "편집으로" : "미리보기"}
          </button>
        </div>
        {preview ? (
          <div className="min-h-[160px] whitespace-pre-line rounded border border-[#F0EEE9] bg-[#FAFAFA] p-4 text-[12px] leading-relaxed text-ink-soft">
            {form.description || "설명을 입력하면 이곳에 표시됩니다."}
          </div>
        ) : (
          <textarea
            rows={8}
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
            className="w-full rounded border border-[#E5E8EB] p-3 text-[12px] leading-relaxed focus:border-gilt focus:outline-none"
            placeholder="상품의 재질, 제작 방식, 의례에서의 쓰임새를 적어주세요."
          />
        )}
      </section>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-[#E5E8EB] bg-[#F6F6F7]/95 py-3 backdrop-blur">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-[#E5E8EB] bg-white px-4 py-2.5 text-[11.5px] text-ink-soft hover:border-ink"
        >
          취소
        </button>
        <button
          type="button"
          onClick={submit}
          className="rounded bg-brand px-5 py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
        >
          {mode === "edit" ? "상품 수정" : "상품 등록"}
        </button>
      </div>
    </div>
  );
}