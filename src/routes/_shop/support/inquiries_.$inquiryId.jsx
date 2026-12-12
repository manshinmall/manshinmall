import { Link, createFileRoute } from "@tanstack/react-router";
import SupportShell from "@/components/support/SupportShell";
import { fetchInquiry } from "@/lib/api/content";

export const Route = createFileRoute("/_shop/support/inquiries_/$inquiryId")({
  loader: ({ params }) => fetchInquiry(params.inquiryId),
  component: InquiryDetailPage,
});

function InquiryDetailPage() {
  const inquiry = Route.useLoaderData();

  if (!inquiry) {
    return (
      <SupportShell eyebrow="Q&A" title="상품 문의">
        <p className="border border-line bg-white py-20 text-center text-[12.5px] text-ink-muted">
          삭제되었거나 존재하지 않는 문의입니다. 비밀글은 작성자만 볼 수 있습니다.
        </p>
      </SupportShell>
    );
  }

  return (
    <SupportShell eyebrow="Q&A" title="상품 문의">
      <article className="border-t border-ink">
        <header className="border-b border-line py-5">
          <div className="flex items-center gap-2 text-[10.5px] text-ink-muted">
            <span className="border border-line px-2 py-0.5">{inquiry.status === "answered" ? "답변완료" : "답변대기"}</span>
            <span>{inquiry.author}</span>
            <span>{inquiry.date}</span>
            {inquiry.category && <span>· {inquiry.category}</span>}
          </div>
          <h2 className="mt-3 font-display text-[19px] text-ink">{inquiry.title}</h2>
          {inquiry.productId && (
            <Link
              to="/products/$productId"
              params={{ productId: inquiry.productId }}
              className="mt-2 inline-block text-[11.5px] text-ink-muted underline underline-offset-2 hover:text-crimson"
            >
              {inquiry.productName}
            </Link>
          )}
        </header>

        <div className="whitespace-pre-line border-b border-line py-6 text-[13px] leading-[1.9] text-ink-soft">
          {inquiry.body}
        </div>

        <div className="mt-6 border border-line bg-white p-5">
          <p className="text-[11px] text-crimson">만신몰 답변</p>
          {inquiry.answer ? (
            <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-ink-soft">
              {inquiry.answer}
            </p>
          ) : (
            <p className="mt-2 text-[12.5px] text-ink-muted">
              답변을 준비하고 있습니다. 영업일 기준 1~2일 내에 등록됩니다.
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-center gap-2">
          <Link
            to="/support/inquiries"
            className="border border-ink px-6 py-2.5 text-[12px] text-ink transition hover:bg-brand hover:text-hanji"
          >
            목록으로
          </Link>
          <Link
            to="/support/inquiries/new"
            search={{ product: inquiry.productId }}
            className="border border-line bg-white px-6 py-2.5 text-[12px] text-ink-soft transition hover:border-ink"
          >
            추가 문의
          </Link>
        </div>
      </article>
    </SupportShell>
  );
}
