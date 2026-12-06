import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import SupportShell from "@/components/support/SupportShell";
import { products } from "@/lib/catalog";

export const Route = createFileRoute("/_shop/support/inquiries_/new")({
  validateSearch: (search) => ({ product: search.product }),
  head: () => ({ meta: [{ title: "상품 문의 작성 | 신명당" }] }),
  component: InquiryNewPage,
});

function InquiryNewPage() {
  const navigate = useNavigate();
  const { product } = Route.useSearch();
  const [form, setForm] = useState({
    productId: product || "",
    category: "상품",
    title: "",
    body: "",
    secret: false,
  });
  const [error, setError] = useState("");

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const submit = () => {
    if (!form.productId) return setError("문의할 상품을 선택해 주세요.");
    if (!form.title.trim()) return setError("제목을 입력해 주세요.");
    if (form.body.trim().length < 5) return setError("내용을 5자 이상 입력해 주세요.");
    toast.success("문의가 접수되었습니다", { description: "답변은 순차적으로 등록됩니다." });
    navigate({ to: "/support/inquiries" });
  };

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink focus:border-gilt focus:outline-none";

  return (
    <SupportShell eyebrow="Q&A" title="상품 문의 작성" description="상품과 관련된 문의를 남겨주세요.">
      <div className="max-w-2xl space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="product">
            상품 선택 *
          </label>
          <select
            id="product"
            value={form.productId}
            onChange={(event) => update("productId", event.target.value)}
            className={inputClass}
          >
            <option value="">상품을 선택해 주세요</option>
            {products.map((item) => (
              <option key={item.id} value={item.id}>
                [{item.code}] {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="mb-1.5 text-[11px] text-ink-muted">문의 유형</p>
          <div className="flex flex-wrap gap-1.5">
            {["상품", "배송", "교환·반품", "기타"].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => update("category", category)}
                className={`border px-4 py-2 text-[11.5px] transition ${
                  form.category === category
                    ? "border-ink bg-brand text-hanji"
                    : "border-line bg-white text-ink-muted hover:border-ink"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="title">
            제목 *
          </label>
          <input
            id="title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            className={inputClass}
            placeholder="문의 제목"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="body">
            내용 *
          </label>
          <textarea
            id="body"
            rows={6}
            value={form.body}
            onChange={(event) => update("body", event.target.value)}
            className="w-full border border-line bg-white p-3.5 text-[12.5px] focus:border-gilt focus:outline-none"
            placeholder="문의 내용을 자세히 적어주세요."
          />
        </div>

        <label className="flex items-center gap-2 text-[12px] text-ink-soft">
          <input
            type="checkbox"
            checked={form.secret}
            onChange={(event) => update("secret", event.target.checked)}
            className="h-4 w-4 accent-[#3182F6]"
          />
          비밀글로 등록
        </label>

        {error && <p className="text-[11px] text-crimson">{error}</p>}

        <div className="flex gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => navigate({ to: "/support/inquiries" })}
            className="border border-line bg-white px-5 py-2.5 text-[12px] text-ink-soft transition hover:border-ink"
          >
            취소
          </button>
          <button
            type="button"
            onClick={submit}
            className="bg-brand px-6 py-2.5 text-[12px] text-hanji transition hover:bg-crimson"
          >
            문의 등록
          </button>
        </div>
      </div>
    </SupportShell>
  );
}