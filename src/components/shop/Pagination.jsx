import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-10 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        aria-label="이전 페이지"
        className="press flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink-muted transition hover:bg-hanji-soft disabled:opacity-40"
      >
        <ChevronLeft size={14} />
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onChange(number)}
          className={`press h-9 w-9 rounded-lg text-[12.5px] font-medium transition ${
            number === page
              ? "bg-brand text-white shadow-blue"
              : "border border-line bg-white text-ink-muted hover:bg-hanji-soft hover:text-ink"
          }`}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        aria-label="다음 페이지"
        className="press flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink-muted transition hover:bg-hanji-soft disabled:opacity-40"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}