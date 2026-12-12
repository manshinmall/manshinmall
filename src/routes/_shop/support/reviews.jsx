import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { PenLine, Star } from "lucide-react";
import SupportShell from "@/components/support/SupportShell";
import { fetchReviews } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/support/reviews")({
  head: () => ({ meta: [{ title: "고객 후기 | 만신몰" }] }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const [rating, setRating] = useState(0);
  const { data: reviews } = useAsyncData(fetchReviews, { initial: [] });

  const list = rating ? reviews.filter((review) => review.rating === rating) : reviews;
  const average = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  return (
    <SupportShell eyebrow="REVIEW" title="고객 후기" description="실제로 의례에 사용하신 분들의 기록입니다.">
      <div className="mb-6 grid gap-4 border border-line bg-white p-5 sm:grid-cols-[160px_1fr] sm:items-center">
        <div className="text-center sm:border-r sm:border-line">
          <p className="font-display text-[34px] leading-none text-ink">{average}</p>
          <div className="mt-2 flex justify-center gap-0.5 text-gilt">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={12} className="fill-gilt text-gilt" />
            ))}
          </div>
          <p className="mt-1 text-[10.5px] text-ink-muted">총 {reviews.length}개 후기</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setRating(0)}
            className={`border px-3 py-1.5 text-[11px] transition ${
              rating === 0 ? "border-ink bg-brand text-hanji" : "border-line text-ink-muted"
            }`}
          >
            전체
          </button>
          {[5, 4].map((score) => (
            <button
              key={score}
              type="button"
              onClick={() => setRating(score)}
              className={`flex items-center gap-1 border px-3 py-1.5 text-[11px] transition ${
                rating === score ? "border-ink bg-brand text-hanji" : "border-line text-ink-muted"
              }`}
            >
              {score}점 <Star size={10} className="fill-current" />
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 flex justify-end">
        <Link
          to="/support/reviews/new"
          className="flex items-center gap-1.5 border border-ink px-4 py-2 text-[11.5px] text-ink transition hover:bg-brand hover:text-hanji"
        >
          <PenLine size={12} />
          후기 작성
        </Link>
      </div>

      <ul className="divide-y divide-line border-t border-ink">
        {list.map((review) => (
          <li key={review.id} className="py-5">
            <div className="flex items-center gap-1 text-gilt">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={11} className={i < review.rating ? "fill-gilt text-gilt" : "text-line"} />
              ))}
              <span className="ml-2 text-[10.5px] text-ink-muted">
                {review.author} · {review.date}
              </span>
            </div>
            <Link
              to="/support/reviews/$reviewId"
              params={{ reviewId: review.id }}
              className="mt-2 block text-[13px] text-ink hover:text-crimson"
            >
              {review.title}
            </Link>
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-ink-muted">{review.body}</p>
            <Link
              to="/products/$productId"
              params={{ productId: review.productId }}
              className="mt-2 inline-block text-[10.5px] text-ink-muted underline underline-offset-2"
            >
              {review.productName}
            </Link>
          </li>
        ))}
        {list.length === 0 && (
          <li className="py-16 text-center text-[12px] text-ink-muted">해당 평점의 후기가 없습니다.</li>
        )}
      </ul>
    </SupportShell>
  );
}