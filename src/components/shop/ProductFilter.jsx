import { RotateCcw } from "lucide-react";
import { categories } from "@/lib/catalog";

const priceRanges = [
  { id: "all", label: "전체 가격" },
  { id: "under5", label: "5만원 이하" },
  { id: "5to20", label: "5만원 ~ 20만원" },
  { id: "20to50", label: "20만원 ~ 50만원" },
  { id: "over50", label: "50만원 이상" },
];

const availability = [
  { id: "all", label: "전체" },
  { id: "in", label: "판매중" },
  { id: "out", label: "품절" },
];

export default function ProductFilter({ filters, onChange, onReset, counts }) {
  const current = categories.find((category) => category.slug === filters.category);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-bold text-ink">필터</p>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 rounded-lg bg-hanji-soft px-2 py-1 text-[11px] font-medium text-ink-muted transition hover:text-brand"
        >
          <RotateCcw size={11} />
          초기화
        </button>
      </div>

      <div>
        <p className="mb-2 text-[11.5px] font-semibold text-ink-muted">카테고리</p>
        <ul className="space-y-0.5">
          <li>
            <button
              type="button"
              onClick={() => onChange({ category: "all", sub: "all" })}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12.5px] transition ${
                filters.category === "all"
                  ? "bg-brand-light font-semibold text-brand-dark"
                  : "text-ink-soft hover:bg-hanji-soft"
              }`}
            >
              전체 상품
              <span className="text-[10.5px] text-ink-muted">{counts.total}</span>
            </button>
          </li>
          {categories.map((category) => (
            <li key={category.slug}>
              <button
                type="button"
                onClick={() => onChange({ category: category.slug, sub: "all" })}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12.5px] transition ${
                  filters.category === category.slug
                    ? "bg-brand-light font-semibold text-brand-dark"
                    : "text-ink-soft hover:bg-hanji-soft"
                }`}
              >
                {category.name}
                <span className="text-[10.5px] text-ink-muted">{counts.byCategory[category.slug] || 0}</span>
              </button>
              {filters.category === category.slug && (
                <ul className="mb-1 ml-2.5 mt-1 space-y-0.5 border-l border-line pl-2.5">
                  <li>
                    <button
                      type="button"
                      onClick={() => onChange({ sub: "all" })}
                      className={`rounded-md px-1.5 py-1 text-left text-[11.5px] ${
                        filters.sub === "all" ? "font-semibold text-brand" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      전체
                    </button>
                  </li>
                  {category.subs.map((sub) => (
                    <li key={sub}>
                      <button
                        type="button"
                        onClick={() => onChange({ sub })}
                        className={`rounded-md px-1.5 py-1 text-left text-[11.5px] ${
                          filters.sub === sub ? "font-semibold text-brand" : "text-ink-muted hover:text-ink"
                        }`}
                      >
                        {sub}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-line pt-5">
        <p className="mb-2 text-[11.5px] font-semibold text-ink-muted">가격대</p>
        <div className="flex flex-wrap gap-1.5">
          {priceRanges.map((range) => (
            <button
              key={range.id}
              type="button"
              onClick={() => onChange({ price: range.id })}
              className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] transition ${
                filters.price === range.id
                  ? "border-brand bg-brand-light font-semibold text-brand-dark"
                  : "border-line bg-white text-ink-soft hover:border-brand/40"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <p className="mb-2 text-[11.5px] font-semibold text-ink-muted">판매 상태</p>
        <div className="flex gap-1.5">
          {availability.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange({ available: option.id })}
              className={`flex-1 rounded-lg border py-2 text-[11.5px] transition ${
                filters.available === option.id
                  ? "border-brand bg-brand font-semibold text-white"
                  : "border-line bg-white text-ink-muted hover:border-brand/40"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div className="rounded-xl bg-brand-pale p-4">
          <p className="text-[11px] font-bold text-brand">카테고리 안내</p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-soft">{current.desc}</p>
        </div>
      )}
    </div>
  );
}