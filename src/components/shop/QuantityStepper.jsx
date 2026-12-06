import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({ value, onChange, min = 1, max = 99, size = "md" }) {
  const box = size === "sm" ? "h-9" : "h-11";
  const btn = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  return (
    <div className={`inline-flex items-center gap-1 rounded-xl bg-[#F2F4F6] p-1 ${box}`}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="수량 줄이기"
        className={`press flex ${btn} items-center justify-center rounded-lg bg-white text-ink-soft shadow-soft transition hover:text-ink disabled:text-[#C9CED6] disabled:shadow-none`}
      >
        <Minus size={13} />
      </button>
      <span className={`flex min-w-8 items-center justify-center text-[13px] font-semibold text-ink`}>
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="수량 늘리기"
        className={`press flex ${btn} items-center justify-center rounded-lg bg-white text-ink-soft shadow-soft transition hover:text-ink disabled:text-[#C9CED6] disabled:shadow-none`}
      >
        <Plus size={13} />
      </button>
    </div>
  );
}