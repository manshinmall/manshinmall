import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { answerInquiry, deleteNotice, setReviewPublished } from "@/lib/api/admin";
import { fetchAllInquiries, fetchAllReviews, fetchFaqs, fetchNotices } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/boards")({
  component: AdminBoardsPage,
});

const tabs = [
  { id: "notice", label: "공지사항" },
  { id: "faq", label: "FAQ" },
  { id: "inquiry", label: "상품 문의" },
  { id: "review", label: "고객 후기" },
];

function AdminBoardsPage() {
  const [tab, setTab] = useState("notice");
  const [replyFor, setReplyFor] = useState(null);
  const [reply, setReply] = useState("");

  const { data: noticeList, setData: setNotices } = useAsyncData(fetchNotices, {
    initial: [],
    errorMessage: "공지사항을 불러오지 못했습니다",
  });
  const { data: faqList } = useAsyncData(fetchFaqs, { initial: [], errorMessage: "FAQ를 불러오지 못했습니다" });
  const { data: inquiryList, setData: setInquiries } = useAsyncData(fetchAllInquiries, {
    initial: [],
    errorMessage: "문의를 불러오지 못했습니다",
  });
  const { data: reviewList, reload: reloadReviews } = useAsyncData(fetchAllReviews, {
    initial: [],
    errorMessage: "후기를 불러오지 못했습니다",
  });

  const removeNotice = async (id) => {
    try {
      await deleteNotice(id);
      setNotices((prev) => prev.filter((item) => item.id !== id));
      toast.success("공지사항을 삭제했습니다");
    } catch (error) {
      toast.error("삭제에 실패했습니다", { description: error.message });
    }
  };

  const submitReply = async (id) => {
    try {
      await answerInquiry(id, reply);
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, answer: reply, status: reply ? "answered" : "waiting" } : item
        )
      );
      setReplyFor(null);
      toast.success("답변을 등록했습니다");
    } catch (error) {
      toast.error("답변 등록에 실패했습니다", { description: error.message });
    }
  };

  const toggleReview = async (review) => {
    try {
      await setReviewPublished(review.id, !review.published);
      await reloadReviews();
      toast.success(review.published ? "후기를 숨겼습니다" : "후기를 노출했습니다");
    } catch (error) {
      toast.error("변경에 실패했습니다", { description: error.message });
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="게시판 관리"
        description="공지사항·FAQ·상품 문의·후기를 관리합니다."
        crumbs={["게시판 관리"]}
      />

      <div className="rounded border border-[#E5E8EB] bg-white">
        <div className="flex gap-1.5 border-b border-[#F0EEE9] p-4">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded px-3 py-1.5 text-[11px] transition ${
                tab === item.id ? "bg-brand text-hanji" : "border border-[#E5E8EB] text-ink-muted hover:border-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          {tab === "notice" && (
            <table className="w-full min-w-[640px] text-left text-[11.5px]">
              <thead>
                <tr className="border-b border-[#F0EEE9] bg-[#FAFAFA] text-[10.5px] text-ink-muted">
                  <th className="px-4 py-2.5 font-normal">제목</th>
                  <th className="py-2.5 font-normal">구분</th>
                  <th className="py-2.5 font-normal">등록일</th>
                  <th className="py-2.5 text-right font-normal">조회</th>
                  <th className="px-4 py-2.5 text-right font-normal">관리</th>
                </tr>
              </thead>
              <tbody>
                {noticeList.map((notice) => (
                  <tr key={notice.id} className="border-b border-[#F7F6F3] last:border-0">
                    <td className="px-4 py-3 text-ink">{notice.title}</td>
                    <td className="py-3 text-ink-muted">{notice.category}</td>
                    <td className="py-3 text-ink-muted">{notice.date}</td>
                    <td className="py-3 text-right text-ink-muted">{notice.views}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeNotice(notice.id)}
                          aria-label="삭제"
                          className="text-ink-muted hover:text-crimson"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "faq" && (
            <ul className="divide-y divide-[#F7F6F3]">
              {faqList.map((faq) => (
                <li key={faq.id} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-0.5 rounded border border-[#E5E8EB] px-1.5 py-0.5 text-[9.5px] text-ink-muted">
                    {faq.category}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] text-ink">{faq.q}</p>
                    <p className="mt-1 line-clamp-1 text-[10.5px] text-ink-muted">{faq.a}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {tab === "inquiry" && (
            <ul className="divide-y divide-[#F7F6F3]">
              {inquiryList.map((inquiry) => (
                <li key={inquiry.id} className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11.5px] text-ink">{inquiry.title}</p>
                      <p className="mt-0.5 text-[10px] text-ink-muted">
                        {inquiry.author} · {inquiry.productName} · {inquiry.date}
                      </p>
                      {inquiry.answer && (
                        <p className="mt-1.5 rounded bg-[#FAFAFA] px-2 py-1.5 text-[10.5px] text-ink-soft">
                          답변: {inquiry.answer}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 text-[9.5px] ${
                        inquiry.status === "answered"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {inquiry.status === "answered" ? "답변완료" : "답변대기"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyFor(inquiry.id);
                        setReply(inquiry.answer || "");
                      }}
                      className="shrink-0 rounded border border-[#E5E8EB] px-2 py-1 text-[10px] text-ink-soft hover:border-ink"
                    >
                      답변
                    </button>
                  </div>
                  {replyFor === inquiry.id && (
                    <div className="mt-2">
                      <textarea
                        rows={3}
                        value={reply}
                        onChange={(event) => setReply(event.target.value)}
                        placeholder="답변 내용을 입력하세요"
                        className="w-full rounded border border-[#E5E8EB] p-2 text-[11px] focus:border-gilt focus:outline-none"
                      />
                      <div className="mt-1.5 flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setReplyFor(null)}
                          className="rounded border border-[#E5E8EB] px-3 py-1 text-[10px] text-ink-muted"
                        >
                          취소
                        </button>
                        <button
                          type="button"
                          onClick={() => submitReply(inquiry.id)}
                          className="rounded bg-brand px-3 py-1 text-[10px] text-hanji"
                        >
                          등록
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {tab === "review" && (
            <ul className="divide-y divide-[#F7F6F3]">
              {reviewList.map((review) => (
                <li key={review.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] text-ink">{review.title}</p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">
                      {review.author} · {review.productName} · ★ {review.rating}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleReview(review)}
                    aria-label={review.published ? "숨김" : "노출"}
                    className="text-ink-muted hover:text-ink"
                  >
                    {review.published ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}