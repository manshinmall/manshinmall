import { Link, createFileRoute } from "@tanstack/react-router";
import { PenLine, Star } from "lucide-react";
import MySection from "@/components/mypage/MySection";
import { fetchMyReviews } from "@/lib/api/content";
import { useShop } from "@/lib/shopStore";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/_shop/mypage/reviews")({
  component: MyReviewsPage,
});

function MyReviewsPage() {
  const { user } = useShop();
  const { data: reviews } = useAsyncData(() => (user ? fetchMyReviews(user.id) : Promise.resolve([])), {
    key: user?.id || "guest",
    initial: [],
  });

  return (
    <MySection
      title="후기 관리"
      description="작성한 후기와 적립 내역을 확인할 수 있습니다."
      action={
        <Link
          to="/support/reviews/new"
          className="flex items-center gap-1.5 border border-ink px-4 py-2 text-[11.5px] text-ink transition hover:bg-brand hover:text-hanji"
        >
          <PenLine size={12} />
          후기 작성
        </Link>
      }
    >
      <ul className="divide-y divide-line">
        {reviews.slice(0, 5).map((review) => (
          <li key={review.id} className="py-4">
            <div className="flex items-center gap-1 text-gilt">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={10} className={i < review.rating ? "fill-gilt text-gilt" : "text-line"} />
              ))}
              <span className="ml-2 text-[10.5px] text-ink-muted">{review.date}</span>
            </div>
            <Link
              to="/support/reviews/$reviewId"
              params={{ reviewId: review.id }}
              className="mt-1.5 block text-[12.5px] text-ink hover:text-crimson"
            >
              {review.title}
            </Link>
            <p className="mt-0.5 text-[10.5px] text-ink-muted">{review.productName}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[10.5px] text-ink-muted">후기 작성 시 500원의 적립금이 지급됩니다.</p>
    </MySection>
  );
}