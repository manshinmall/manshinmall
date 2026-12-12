import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { updateMemberLevel, updateMemberStatus } from "@/lib/api/admin";
import { fetchCoupons, fetchMember, fetchMyCoupons, issueCoupon } from "@/lib/api/member";
import { fetchMyOrders } from "@/lib/api/orders";
import { MEMBER_LEVELS, statusMeta, won } from "@/lib/format";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/members/$memberId")({
  component: AdminMemberDetail,
});

function AdminMemberDetail() {
  const { memberId } = Route.useParams();
  const { data: member, setData: setMember, loading } = useAsyncData(() => fetchMember(memberId), {
    key: memberId,
    errorMessage: "회원을 불러오지 못했습니다",
  });
  const { data: memberOrders } = useAsyncData(() => fetchMyOrders(memberId), { key: memberId, initial: [] });
  const { data: memberCoupons, setData: setMemberCoupons } = useAsyncData(() => fetchMyCoupons(memberId), {
    key: memberId,
    initial: [],
  });
  const { data: coupons } = useAsyncData(fetchCoupons, { initial: [] });
  const [level, setLevel] = useState(null);
  const [pickedCoupon, setPickedCoupon] = useState("");

  const grantCoupon = async () => {
    if (!pickedCoupon) return;
    try {
      await issueCoupon(memberId, pickedCoupon);
      const refreshed = await fetchMyCoupons(memberId);
      setMemberCoupons(refreshed);
      toast.success("쿠폰을 발급했습니다");
    } catch (error) {
      toast.error("쿠폰을 발급하지 못했습니다", { description: error.message });
    }
  };

  useEffect(() => {
    if (member) setLevel(member.level);
  }, [member]);

  const saveLevel = async () => {
    try {
      await updateMemberLevel(memberId, currentLevel);
      setMember(member ? { ...member, level: currentLevel } : member);
      toast.success(`${MEMBER_LEVELS[currentLevel]}으로 변경했습니다`);
    } catch (error) {
      toast.error("변경에 실패했습니다", { description: error.message });
    }
  };

  const changeStatus = async (nextStatus, label) => {
    try {
      await updateMemberStatus(memberId, nextStatus);
      setMember({ ...member, status: nextStatus });
      toast.success(`계정 상태를 ${label}으로 변경했습니다`);
    } catch (error) {
      toast.error("변경에 실패했습니다", { description: error.message });
    }
  };

  if (loading) {
    return (
      <div className="rounded border border-[#E5E8EB] bg-white py-20 text-center text-[12px] text-ink-muted">
        불러오는 중입니다.
      </div>
    );
  }

  if (!member) {
    return (
      <div className="rounded border border-[#E5E8EB] bg-white py-20 text-center text-[12px] text-ink-muted">
        회원을 찾을 수 없습니다.
      </div>
    );
  }

  const currentLevel = level ?? member.level;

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
                      <p className="truncate text-[11.5px] text-ink">{order.items[0]?.name || "상품 정보 없음"}</p>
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
              {memberCoupons.map((coupon) => (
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
            <div className="mt-3 flex gap-2">
              <select
                value={pickedCoupon}
                onChange={(event) => setPickedCoupon(event.target.value)}
                aria-label="발급할 쿠폰"
                className="h-9 flex-1 rounded border border-[#E5E8EB] px-2 text-[11px] focus:border-gilt focus:outline-none"
              >
                <option value="">발급할 쿠폰 선택</option>
                {coupons
                  .filter((coupon) => coupon.active)
                  .map((coupon) => (
                    <option key={coupon.id} value={coupon.id}>
                      {coupon.name}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={grantCoupon}
                disabled={!pickedCoupon}
                className="rounded bg-brand px-3 text-[11px] font-medium text-white disabled:bg-line disabled:text-ink-muted"
              >
                쿠폰 발급
              </button>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">등급 관리</h2>
            <select
              value={currentLevel}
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
              onClick={saveLevel}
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
                  onClick={() => changeStatus(option.id, option.label)}
                  className="w-full rounded border border-[#E5E8EB] py-2 text-[11px] text-ink-soft transition hover:border-ink"
                >
                  {option.label}으로 변경
                </button>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-ink-muted">
              차단 시 로그인과 주문이 제한됩니다.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}