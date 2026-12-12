import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { createCoupon, deleteCoupon, setCouponActive } from "@/lib/api/admin";
import { fetchCoupons } from "@/lib/api/member";
import { won } from "@/lib/format";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/promotions")({
  component: AdminPromotionsPage,
});

const emptyForm = { name: "", type: "fixed", value: "", minOrder: "", period: "", target: "전체회원" };

function AdminPromotionsPage() {
  const { data: list, setData: setList, reload } = useAsyncData(fetchCoupons, {
    initial: [],
    errorMessage: "쿠폰을 불러오지 못했습니다",
  });
  const [form, setForm] = useState(emptyForm);

  const create = async () => {
    if (!form.name.trim()) return toast.error("쿠폰명을 입력해 주세요");
    if (!form.value) return toast.error("할인 값을 입력해 주세요");
    const [startsAt, endsAt] = form.period.split("~").map((part) => part.trim());
    try {
      await createCoupon({ ...form, startsAt: startsAt || null, endsAt: endsAt || null });
      setForm(emptyForm);
      await reload();
      toast.success("쿠폰을 생성했습니다");
    } catch (error) {
      toast.error("쿠폰 생성에 실패했습니다", { description: error.message });
    }
  };

  const toggleActive = async (coupon) => {
    try {
      await setCouponActive(coupon.id, !coupon.active);
      setList((prev) => prev.map((item) => (item.id === coupon.id ? { ...item, active: !item.active } : item)));
    } catch (error) {
      toast.error("상태 변경에 실패했습니다", { description: error.message });
    }
  };

  const remove = async (id) => {
    try {
      await deleteCoupon(id);
      setList((prev) => prev.filter((item) => item.id !== id));
      toast.success("쿠폰을 삭제했습니다");
    } catch (error) {
      toast.error("삭제에 실패했습니다", { description: error.message });
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="프로모션 관리"
        description="쿠폰과 기획전을 관리합니다."
        crumbs={["프로모션 관리"]}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="rounded border border-[#E5E8EB] bg-white">
            <h2 className="border-b border-[#F0EEE9] px-4 py-3 text-[12.5px] font-medium text-ink">쿠폰 목록</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[11.5px]">
                <thead>
                  <tr className="border-b border-[#F0EEE9] bg-[#FAFAFA] text-[10.5px] text-ink-muted">
                    <th className="px-4 py-2.5 font-normal">쿠폰명</th>
                    <th className="py-2.5 font-normal">할인</th>
                    <th className="py-2.5 font-normal">조건</th>
                    <th className="py-2.5 font-normal">기간</th>
                    <th className="py-2.5 text-center font-normal">발급/사용</th>
                    <th className="py-2.5 text-center font-normal">상태</th>
                    <th className="px-4 py-2.5 text-right font-normal">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((coupon) => (
                    <tr key={coupon.id} className="border-b border-[#F7F6F3] last:border-0">
                      <td className="px-4 py-3 text-ink">{coupon.name}</td>
                      <td className="py-3 text-crimson">
                        {coupon.type === "fixed" ? won(coupon.value) : `${coupon.value}%`}
                      </td>
                      <td className="py-3 text-ink-muted">
                        {coupon.minOrder ? `${won(coupon.minOrder)} 이상` : "조건 없음"}
                      </td>
                      <td className="py-3 text-ink-muted">{coupon.period}</td>
                      <td className="py-3 text-center text-ink-muted">
                        {coupon.issued} / {coupon.used}
                      </td>
                      <td className="py-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleActive(coupon)}
                          className={`rounded border px-1.5 py-0.5 text-[9.5px] ${
                            coupon.active
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-[#E5E8EB] text-ink-muted"
                          }`}
                        >
                          {coupon.active ? "사용중" : "중지"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => remove(coupon.id)}
                          aria-label="삭제"
                          className="text-ink-muted hover:text-crimson"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">진행 중인 기획전</h2>
            <ul className="divide-y divide-[#F7F6F3] text-[11.5px]">
              {[
                { title: "겨울 기도 준비 기획전", period: "2026-12-01 ~ 2026-12-31", link: "/products?category=prayer" },
                { title: "신당 인테리어 제안", period: "2026-11-20 ~ 2026-12-20", link: "/products?category=shrine" },
              ].map((event) => (
                <li key={event.title} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-ink">{event.title}</p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">{event.period}</p>
                  </div>
                  <span className="rounded border border-[#E5E8EB] px-2 py-0.5 text-[9.5px] text-ink-muted">
                    진행중
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="h-fit rounded border border-[#E5E8EB] bg-white p-5">
          <h2 className="mb-3 text-[12.5px] font-medium text-ink">쿠폰 생성</h2>
          <div className="space-y-2.5">
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="쿠폰명"
              className="h-9 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <div className="flex gap-1.5">
              {[
                { id: "fixed", label: "금액 할인" },
                { id: "percent", label: "정률 할인" },
              ].map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, type: type.id }))}
                  className={`flex-1 rounded border py-1.5 text-[10.5px] ${
                    form.type === type.id ? "border-ink bg-brand text-hanji" : "border-[#E5E8EB] text-ink-muted"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
            <input
              value={form.value}
              onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value.replace(/[^0-9]/g, "") }))}
              placeholder={form.type === "fixed" ? "할인 금액" : "할인율 (%)"}
              className="h-9 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <input
              value={form.minOrder}
              onChange={(event) => setForm((prev) => ({ ...prev, minOrder: event.target.value.replace(/[^0-9]/g, "") }))}
              placeholder="최소 주문 금액"
              className="h-9 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <input
              value={form.period}
              onChange={(event) => setForm((prev) => ({ ...prev, period: event.target.value }))}
              placeholder="사용 기간 (예: 2026-12-01 ~ 12-31)"
              className="h-9 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <select
              value={form.target}
              onChange={(event) => setForm((prev) => ({ ...prev, target: event.target.value }))}
              aria-label="쿠폰 대상"
              className="h-9 w-full rounded border border-[#E5E8EB] px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
            >
              {["전체회원", "신규회원", "VIP회원", "도매회원"].map((target) => (
                <option key={target}>{target}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={create}
              className="flex w-full items-center justify-center gap-1.5 rounded bg-brand py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
            >
              <Plus size={12} /> 쿠폰 생성
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}