import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import SupportShell from "@/components/support/SupportShell";
import { fetchFaqs } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/support/faq")({
  head: () => ({ meta: [{ title: "자주 묻는 질문 | 만신몰" }] }),
  component: FaqPage,
});

function FaqPage() {
  const { data: faqs } = useAsyncData(fetchFaqs, { initial: [] });
  const [category, setCategory] = useState("전체");
  const [pickedId, setPickedId] = useState(null);
  const openId = pickedId ?? faqs[0]?.id ?? null;

  const categories = ["전체", ...Array.from(new Set(faqs.map((faq) => faq.category)))];
  const list = category === "전체" ? faqs : faqs.filter((faq) => faq.category === category);

  return (
    <SupportShell
      eyebrow="FAQ"
      title="자주 묻는 질문"
      description="배송, 주문, 교환·반품, 회원 혜택에 대한 안내입니다."
    >
      <div className="mb-6 flex flex-wrap gap-1.5">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`border px-4 py-2 text-[11.5px] transition ${
              category === item
                ? "border-ink bg-brand text-hanji"
                : "border-line bg-white text-ink-muted hover:border-ink"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <ul className="border-t border-ink">
        {list.map((faq) => {
          const open = openId === faq.id;
          return (
            <li key={faq.id} className="border-b border-line">
              <button
                type="button"
                onClick={() => setPickedId(open ? null : faq.id)}
                aria-expanded={open}
                className="flex w-full items-start gap-3 py-4 text-left"
              >
                <span className="mt-0.5 font-display text-[13px] text-crimson">Q</span>
                <span className="flex-1 text-[12.5px] text-ink">{faq.q}</span>
                <span className="mt-0.5 text-ink-muted">{open ? <Minus size={14} /> : <Plus size={14} />}</span>
              </button>
              {open && (
                <div className="flex gap-3 bg-white px-4 py-5">
                  <span className="font-display text-[13px] text-ink-muted">A</span>
                  <p className="flex-1 text-[12px] leading-relaxed text-ink-soft">{faq.a}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </SupportShell>
  );
}