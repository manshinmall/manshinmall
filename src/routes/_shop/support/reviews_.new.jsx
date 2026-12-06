import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Star, Upload } from "lucide-react";
import { toast } from "sonner";
import SupportShell from "@/components/support/SupportShell";
import { products } from "@/lib/catalog";

export const Route = createFileRoute("/_shop/support/reviews_/new")({
  validateSearch: (search) => ({ product: search.product }),
  head: () => ({ meta: [{ title: "후기 작성 | 만신몰" }] }),
  component: ReviewNewPage,
});

function ReviewNewPage() {
  const navigate = useNavigate();
  const { product } = Route.useSearch();
  const [form, setForm] = useState({
    productId: product || "",
    rating: 5,
    title: "",
    body: "",
  });
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const submit = () => {
    if (!form.productId) return setError("후기를 작성할 상품을 선택해 주세요.");
    if (!form.title.trim()) return setError("후기 제목을 입력해 주세요.");
    if (form.body.trim().length < 5) return setError("후기 내용을 5자 이상 입력해 주세요.");
    toast.success("후기가 등록되었습니다", { description: "적립금 500원이 지급됩니다." });
    navigate({ to: "/support/reviews" });
  };

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink focus:border-gilt focus:outline-none";

  return (
    <SupportShell eyebrow="REVIEW" title="후기 작성" description="사용하신 경험을 남겨주시면 다른 분께 큰 도움이 됩니다.">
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
          <p className="mb-1.5 text-[11px] text-ink-muted">별점</p>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((score) => (
              <button
                key={score}
                type="button"
                onClick={() => update("rating", score)}
                aria-label={`${score}점`}
                className="p-0.5"
              >
                <Star
                  size={22}
                  className={score <= form.rating ? "fill-gilt text-gilt" : "text-line"}
                />
              </button>
            ))}
            <span className="ml-2 text-[11.5px] text-ink-muted">{form.rating}.0</span>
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
            placeholder="후기 제목"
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
            placeholder="상품의 질감, 소리, 사용감 등을 자유롭게 남겨주세요."
          />
        </div>

        <div>
          <p className="mb-1.5 text-[11px] text-ink-muted">사진 첨부 (선택)</p>
          <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden border border-dashed border-line bg-white text-ink-muted">
            {preview ? (
              <img src={preview} alt="첨부 미리보기" className="h-full w-full object-cover" />
            ) : (
              <>
                <Upload size={16} />
                <span className="text-[10px]">사진 추가</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setPreview(URL.createObjectURL(file));
              }}
            />
          </label>
        </div>

        {error && <p className="text-[11px] text-crimson">{error}</p>}

        <div className="flex gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => navigate({ to: "/support/reviews" })}
            className="border border-line bg-white px-5 py-2.5 text-[12px] text-ink-soft transition hover:border-ink"
          >
            취소
          </button>
          <button
            type="button"
            onClick={submit}
            className="bg-brand px-6 py-2.5 text-[12px] text-hanji transition hover:bg-crimson"
          >
            후기 등록
          </button>
        </div>
      </div>
    </SupportShell>
  );
}