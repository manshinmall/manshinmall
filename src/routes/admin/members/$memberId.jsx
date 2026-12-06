import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { members, myCoupons, orders } from "@/lib/content";
import { MEMBER_LEVELS, statusMeta, won } from "@/lib/format";

export const Route = createFileRoute("/admin/members/$memberId")({
  component: AdminMemberDetail,
});

function AdminMemberDetail() {
  const { memberId } = Route.useParams();
  const member = members.find((item) => item.id === memberId);
  const [level, setLevel] = useState(member?.level || "general");
  const memberOrders = orders.filter((order) => order.username === member?.username);

  if (!member) {
    return (
      <div className="rounded border border-[#E5E8EB] bg-white py-20 text-center text-[12px] text-ink-muted">
        회원을 찾을 수 없습니다.
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        title="회원 상세"
        description={`${member.name} · ${member.username}`}
        crumbs={["회원 관리", "회원 상세"]}
        actions={
          <Link
            to="/admin/members"
            className="rounded border border-[#E5E8EB] bg-white px-4 py-2 text-[11.5px] text-ink-soft hover:border-ink"
          >
            목록으로
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">기본 정보</h2>
            <div className="grid gap-2 text-[11.5px] sm:grid-cols-2">
              {[
                ["이름", member.name],
                ["아이디", member.username],
                ["연락처", member.phone],
                ["이메일", member.email],
                ["가입일", member.joined],
                ["등급", MEMBER_LEVELS[member.level]],
                ["총 구매 금액", won(member.totalSpent)],
                ["보유 적립금", won(member.points)],
              ].map(([label, value]) => (
                <p key={label} className="text-ink-muted">
                  {label} <span className="ml-2 text-ink">{value}</span>
                </p>
              ))}
            </div>
          </section>

          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">주문 내역</h2>
            {memberOrders.length === 0 ? (
              <p className="py-6 text-center text-[11px] text-ink-muted">최근 주문 내역이 없습니다.</p>
            ) : (
              <ul className="divide-y divide-[#F7F6F3]">
                {memberOrders.map((order) => (
                  <li key={order.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] text-ink">{order.items[0].name}</p>
                      <p className="text-[10px] text-ink-muted">
                        {order.date} · {order.orderNo}
                      </p>
                    </div>
                    <span className={`rounded border px-1.5 py-0.5 text-[9.5px] ${statusMeta(order.status).tone}`}>
                      {statusMeta(order.status).label}
                    </span>
                    <Link
                      to="/admin/orders/$orderId"
                      params={{ orderId: order.id }}
                      className="text-[10px] text-ink-muted underline"
                    >
                      보기
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">보유 쿠폰</h2>
            <ul className="flex flex-wrap gap-2">
              {myCoupons.map((coupon) => (
                <li
                  key={coupon.id}
                  className={`rounded border px-3 py-2 text-[10.5px] ${
                    coupon.used ? "border-[#E5E8EB] text-ink-muted" : "border-gilt/60 text-ink"
                  }`}
                >
                  {coupon.name}
                  <span className="ml-1 text-ink-muted">({coupon.used ? "사용" : "사용가능"})</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">등급 관리</h2>
            <select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="h-10 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            >
              {Object.entries(MEMBER_LEVELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => toast.success(`${MEMBER_LEVELS[level]}으로 변경했습니다`)}
              className="mt-3 w-full rounded bg-brand py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
            >
              등급 저장
            </button>
          </section>

          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">계정 상태</h2>
            <div className="space-y-2">
              {[
                { id: "active", label: "정상" },
                { id: "dormant", label: "휴면" },
                { id: "blocked", label: "차단" },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => toast.success(`계정 상태를 ${option.label}으로 변경했습니다`)}
                  className="w-full rounded border border-[#E5E8EB] py-2 text-[11px] text-ink-soft transition hover:border-ink"
                >
                  {option.label}으로 변경
                </button>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-ink-muted">
              차단 시 로그인과 주문이 제한됩니다. 데모 화면에서는 실제로 적용되지 않습니다.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}