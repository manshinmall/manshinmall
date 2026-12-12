import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import SectionHead from "@/components/shop/SectionHead";

export default function ReviewSection({ reviews = [] }) {
  if (!reviews.length) return null;
  return (
    <section className="container-page py-9 lg:py-12">
      <SectionHead
        eyebrow="고객 후기"
        title="실제 사용 후기"
        desc="실제로 의례에 사용하신 분들의 기록입니다."
        link="/support/reviews"
      />
      <div className="grid gap-3 md:grid-cols-3 lg:gap-4">
        {reviews.slice(0, 3).map((review) => (
          <article key={review.id} className="flex flex-col rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center gap-0.5 text-[#FFB020]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={12} className={i < review.rating ? "fill-[#FFB020] text-[#FFB020]" : "text-line"} />
              ))}
              <span className="ml-1.5 text-[11px] font-medium text-ink-muted">{review.rating}.0</span>
            </div>
            <h3 className="mt-3 text-[14px] font-bold leading-snug text-ink">{review.title}</h3>
            <p className="mt-2 line-clamp-4 flex-1 text-[12px] leading-relaxed text-ink-muted">{review.body}</p>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] text-ink-muted">
              <span>
                {review.author} · {review.date}
              </span>
              <Link
                to="/products/$productId"
                params={{ productId: review.productId }}
                className="max-w-[130px] truncate font-medium text-brand transition hover:text-brand-dark"
              >
                {review.productName}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}