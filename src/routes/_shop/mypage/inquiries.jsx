import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Lock, PenLine } from "lucide-react";
import MySection from "@/components/mypage/MySection";
import { fetchInquiries } from "@/lib/api/content";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/inquiries")({
  component: MyInquiriesPage,
});

function MyInquiriesPage() {
  const { user } = useShop();
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    if (!user) return;
    fetchInquiries({ userId: user.id, includeSecret: true })
      .then(setInquiries)
      .catch(() => setInquiries([]));
  }, [user]);

  return (
    <MySection
      title="상품 문의 내역"
      description="등록한 문의와 답변을 확인할 수 있습니다."
      action={
        <Link
          to="/support/inquiries/new"
          className="flex items-center gap-1.5 border border-ink px-4 py-2 text-[11.5px] text-ink transition hover:bg-brand hover:text-hanji"
        >
          <PenLine size={12} />
          문의 작성
        </Link>
      }
    >
      <ul className="divide-y divide-line">
        {inquiries.length === 0 && (
          <li className="py-14 text-center text-[12px] text-ink-muted">등록한 문의가 없습니다.</li>
        )}
        {inquiries.map((inquiry) => (
          <li key={inquiry.id}>
            <Link
              to="/support/inquiries/$inquiryId"
              params={{ inquiryId: inquiry.id }}
              className="flex items-start gap-3 py-4 transition hover:bg-hanji-soft"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[10.5px] text-ink-muted">
                  <span className="truncate">{inquiry.productName}</span>
                  {inquiry.secret && <Lock size={10} />}
                </div>
                <p className="mt-1 truncate text-[12.5px] text-ink">{inquiry.title}</p>
                <p className="mt-0.5 text-[10.5px] text-ink-muted">{inquiry.date}</p>
              </div>
              <span
                className={`shrink-0 border px-2 py-0.5 text-[10px] ${
                  inquiry.status === "answered"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-line bg-hanji-soft text-ink-muted"
                }`}
              >
                {inquiry.status === "answered" ? "답변완료" : "답변대기"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </MySection>
  );
}
