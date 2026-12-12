import { Link, createFileRoute } from "@tanstack/react-router";
import { Star, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import SupportShell from "@/components/support/SupportShell";
import { fetchReview } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/support/reviews_/$reviewId")({
  component: ReviewDetailPage,
});

function ReviewDetailPage() {
  const { reviewId } = Route.useParams();
  const { data: review, loading } = useAsyncData(() => fetchReview(reviewId), { key: reviewId });

  if (loading) {
    return (
      <SupportShell eyebrow="REVIEW" title="고객 후기">
        <p className="border border-line bg-white py-20 text-center text-[12.5px] text-ink-muted">
          불러오는 중입니다.
        </p>
      </SupportShell>
    );
  }

  if (!review) {
    return (
      <SupportShell eyebrow="REVIEW" title="고객 후기">
        <p className="border border-line bg-white py-20 text-center text-[12.5px] text-ink-muted">
          삭제되었거나 존재하지 않는 후기입니다.
        </p>
      </SupportShell>
    );
  }

  return (
    <SupportShell eyebrow="REVIEW" title="고객 후기">
      <article className="border-t border-ink">
        <header className="border-b border-line py-5">
          <div className="flex items-center gap-1 text-gilt">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={12} className={i < review.rating ? "fill-gilt text-gilt" : "text-line"} />
            ))}
            <span className="ml-2 text-[10.5px] text-ink-muted">
              {review.author} · {review.date}
            </span>
          </div>
          <h2 className="mt-3 font-display text-[19px] text-ink">{review.title}</h2>
          <Link
            to="/products/$productId"
            params={{ productId: review.productId }}
            className="mt-2 inline-block text-[11.5px] text-ink-muted underline underline-offset-2 hover:text-crimson"
          >
            {review.productName}
          </Link>
        </header>

        <div className="whitespace-pre-line border-b border-line py-6 text-[13px] leading-[1.9] text-ink-soft">
          {review.body}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => toast.success("도움이 되었습니다")}
            className="flex items-center gap-1.5 border border-line bg-white px-4 py-2 text-[11.5px] text-ink-soft transition hover:border-ink"
          >
            <ThumbsUp size={13} />
            도움돼요 {review.helpful}
          </button>
          <div className="flex gap-2">
            <Link
              to="/support/reviews"
              className="border border-ink px-5 py-2 text-[11.5px] text-ink transition hover:bg-brand hover:text-hanji"
            >
              목록으로
            </Link>
            <Link
              to="/support/reviews/new"
              search={{ product: review.productId }}
              className="border border-line bg-white px-5 py-2 text-[11.5px] text-ink-soft transition hover:border-ink"
            >
              후기 작성
            </Link>
          </div>
        </div>
      </article>
    </SupportShell>
  );
}