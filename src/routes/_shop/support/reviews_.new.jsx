import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { toast } from "sonner";
import SupportShell from "@/components/support/SupportShell";
import { fetchCatalog } from "@/lib/api/products";
import { createReview } from "@/lib/api/content";
import { useShop } from "@/lib/shopStore";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/support/reviews_/new")({
  validateSearch: (search) => ({ product: search.product }),
  head: () => ({ meta: [{ title: "후기 작성 | 만신몰" }] }),
  component: ReviewNewPage,
});

function ReviewNewPage() {
  const navigate = useNavigate();
  const { user } = useShop();
  const { product } = Route.useSearch();
  const { data: products, loading } = useAsyncData(async () => {
    const catalog = await fetchCatalog();
    return catalog.products;
  }, { initial: [] });
  const [form, setForm] = useState({
    productCode: product || "",
    rating: 5,
    title: "",
    body: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const submit = async () => {
    if (!user) return setError("로그인 후 후기를 작성할 수 있습니다.");
    if (!form.productCode) return setError("후기를 작성할 상품을 선택해 주세요.");
    if (!form.title.trim()) return setError("후기 제목을 입력해 주세요.");
    if (form.body.trim().length < 5) return setError("후기 내용을 5자 이상 입력해 주세요.");

    setSubmitting(true);
    try {
      await createReview({
        productCode: form.productCode,
        userId: user.id,
        authorName: user.name || "고객",
        rating: form.rating,
        title: form.title.trim(),
        body: form.body.trim(),
        images: [],
      });
      toast.success("후기가 등록되었습니다");
      navigate({ to: "/support/reviews" });
    } catch (err) {
      if (err?.code === "23505") {
        setError("이미 이 상품의 후기를 작성했습니다.");
      } else if (err?.code === "42501") {
        setError("구매한 상품만 후기를 작성할 수 있습니다.");
      } else {
        setError(err?.message || "후기를 등록하지 못했습니다.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink focus:border-gilt focus:outline-none";

  return (
    <SupportShell eyebrow="REVIEW" title="후기 작성" description="사용하신 경험을 남겨주시면 다른 분께 큰 도움이 됩니다.">
      <div className="max-w-2xl space-y-4">
        {!user && (
          <p className="border border-line bg-white px-4 py-3 text-[11.5px] text-ink-soft">
            후기는 로그인 후 작성할 수 있습니다.{" "}
            <Link to="/login" className="font-semibold text-brand underline">
              로그인하기
            </Link>
          </p>
        )}

        <div>
          <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="product">
            상품 선택 *
          </label>
          <select
            id="product"
            value={form.productCode}
            onChange={(event) => update("productCode", event.target.value)}
            className={inputClass}
          >
            <option value="">{loading ? "상품을 불러오는 중…" : "상품을 선택해 주세요"}</option>
            {products.map((item) => (
              <option key={item.code} value={item.code}>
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
            disabled={submitting || !user}
            className="bg-brand px-6 py-2.5 text-[12px] text-hanji transition hover:bg-crimson disabled:bg-line disabled:text-ink-muted"
          >
            {submitting ? "등록 중…" : "후기 등록"}
          </button>
        </div>
      </div>
    </SupportShell>
  );
}
