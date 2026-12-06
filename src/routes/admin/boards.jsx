import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { faqs, inquiries, notices, reviews } from "@/lib/content";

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
  const [noticeList, setNoticeList] = useState(notices);
  const [inquiryList, setInquiryList] = useState(inquiries);
  const [replyFor, setReplyFor] = useState(null);
  const [reply, setReply] = useState("");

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
          <button
            type="button"
            onClick={() => toast.success("새 글 작성 화면은 데모에서 제공되지 않습니다", { description: "목록 관리 기능을 확인해 보세요." })}
            className="ml-auto rounded border border-[#E5E8EB] px-3 py-1.5 text-[11px] text-ink-soft hover:border-ink"
          >
            새 글 작성
          </button>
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
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => toast.success("수정 화면은 데모입니다")} aria-label="수정" className="text-ink-muted hover:text-ink">
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNoticeList((prev) => prev.filter((item) => item.id !== notice.id));
                            toast.success("공지사항을 삭제했습니다");
                          }}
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
              {faqs.map((faq) => (
                <li key={faq.id} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-0.5 rounded border border-[#E5E8EB] px-1.5 py-0.5 text-[9.5px] text-ink-muted">
                    {faq.category}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] text-ink">{faq.q}</p>
                    <p className="mt-1 line-clamp-1 text-[10.5px] text-ink-muted">{faq.a}</p>
                  </div>
                  <button type="button" onClick={() => toast.success("FAQ 수정 화면은 데모입니다")} aria-label="수정" className="text-ink-muted hover:text-ink">
                    <Pencil size={13} />
                  </button>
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
                          onClick={() => {
                            setInquiryList((prev) =>
                              prev.map((item) =>
                                item.id === inquiry.id ? { ...item, answer: reply, status: "answered" } : item
                              )
                            );
                            setReplyFor(null);
                            toast.success("답변을 등록했습니다");
                          }}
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
              {reviews.map((review) => (
                <li key={review.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] text-ink">{review.title}</p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">
                      {review.author} · {review.productName} · ★ {review.rating}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toast.success("후기를 숨김 처리했습니다")}
                    aria-label="숨김"
                    className="text-ink-muted hover:text-ink"
                  >
                    <EyeOff size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.success("후기를 노출 처리했습니다")}
                    aria-label="노출"
                    className="text-ink-muted hover:text-ink"
                  >
                    <Eye size={13} />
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