import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { fetchMembers } from "@/lib/api/member";
import { MEMBER_LEVELS, won } from "@/lib/format";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/members/")({
  component: AdminMembersPage,
});

function AdminMembersPage() {
  const [keyword, setKeyword] = useState("");
  const [level, setLevel] = useState("all");
  const { data: members } = useAsyncData(fetchMembers, { initial: [], errorMessage: "회원을 불러오지 못했습니다" });

  const list = members.filter((member) => {
    const term = keyword.trim();
    if (term && !member.name.includes(term) && !member.username.includes(term)) return false;
    if (level !== "all" && member.level !== level) return false;
    return true;
  });

  return (
    <div>
      <AdminPageHeader
        title="회원 관리"
        description={`전체 ${members.length}명 · VIP ${members.filter((m) => m.level === "vip").length}명`}
        crumbs={["회원 관리"]}
      />

      <div className="rounded border border-[#E5E8EB] bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#F0EEE9] p-4">
          <div className="relative">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="이름 또는 아이디"
              aria-label="회원 검색"
              className="h-9 w-48 rounded border border-[#E5E8EB] bg-[#FAFAFA] pl-3 pr-8 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <Search size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          </div>
          <select
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            aria-label="회원 등급 필터"
            className="h-9 rounded border border-[#E5E8EB] bg-white px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
          >
            <option value="all">전체 등급</option>
            {Object.entries(MEMBER_LEVELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <span className="ml-auto text-[10.5px] text-ink-muted">총 {list.length}명</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[11.5px]">
            <thead>
              <tr className="border-b border-[#F0EEE9] bg-[#FAFAFA] text-[10.5px] text-ink-muted">
                <th className="px-4 py-2.5 font-normal">이름</th>
                <th className="py-2.5 font-normal">아이디</th>
                <th className="py-2.5 font-normal">연락처</th>
                <th className="py-2.5 font-normal">이메일</th>
                <th className="py-2.5 font-normal">가입일</th>
                <th className="py-2.5 text-center font-normal">등급</th>
                <th className="py-2.5 text-right font-normal">총 구매</th>
                <th className="px-4 py-2.5 text-center font-normal">상태</th>
              </tr>
            </thead>
            <tbody>
              {list.map((member) => (
                <tr key={member.id} className="border-b border-[#F7F6F3] last:border-0 hover:bg-[#FCFCFB]">
                  <td className="px-4 py-3">
                    <Link
                      to="/admin/members/$memberId"
                      params={{ memberId: member.id }}
                      className="text-ink hover:text-crimson"
                    >
                      {member.name}
                    </Link>
                  </td>
                  <td className="py-3 text-ink-muted">{member.username}</td>
                  <td className="py-3 text-ink-soft">{member.phone}</td>
                  <td className="py-3 text-ink-muted">{member.email}</td>
                  <td className="py-3 text-ink-muted">{member.joined}</td>
                  <td className="py-3 text-center">
                    <span
                      className={`inline-block rounded border px-1.5 py-0.5 text-[9.5px] ${
                        member.level === "vip"
                          ? "border-crimson/30 bg-crimson/5 text-crimson"
                          : member.level === "wholesale"
                          ? "border-gilt/50 bg-gilt/10 text-[#8A6A2F]"
                          : "border-[#E5E8EB] text-ink-muted"
                      }`}
                    >
                      {MEMBER_LEVELS[member.level]}
                    </span>
                  </td>
                  <td className="py-3 text-right text-ink">{won(member.totalSpent)}</td>
                  <td className="px-4 py-3 text-center text-[10px] text-ink-muted">
                    {member.status === "active" ? "정상" : member.status === "dormant" ? "휴면" : "차단"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}