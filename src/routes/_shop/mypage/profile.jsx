import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import MySection from "@/components/mypage/MySection";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, updateUser } = useShop();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
  });

  // 세션은 마운트 후에 복원되므로, 회원 정보가 준비되면 폼을 채운다.
  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      phone: user.phone || "",
      email: user.email || "",
      address: user.address || "",
    });
  }, [user]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink focus:border-gilt focus:outline-none";

  return (
    <div className="space-y-6">
      <MySection title="회원정보 수정" description="주문과 배송에 사용되는 기본 정보입니다.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="name">
              이름
            </label>
            <input id="name" value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="phone">
              휴대폰 번호
            </label>
            <input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="email">
              이메일
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              readOnly
              className={`${inputClass} bg-hanji-soft text-ink-muted`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="address">
              기본 배송지
            </label>
            <input
              id="address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setForm({
              name: user?.name || "",
              phone: user?.phone || "",
              email: user?.email || "",
              address: user?.address || "",
            })}
            className="border border-line bg-white px-5 py-2.5 text-[12px] text-ink-soft transition hover:border-ink"
          >
            되돌리기
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                await updateUser({ name: form.name, phone: form.phone });
                toast.success("회원정보를 수정했습니다");
              } catch (err) {
                toast.error(err?.message || "회원정보를 수정하지 못했습니다");
              }
            }}
            className="bg-brand px-6 py-2.5 text-[12px] text-hanji transition hover:bg-crimson"
          >
            저장하기
          </button>
        </div>
      </MySection>

      <MySection title="회원 등급 안내" description="구매 금액에 따라 등급이 조정됩니다.">
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { level: "일반회원", condition: "가입 시", benefit: "적립 1%" },
            { level: "프리미엄회원", condition: "50만원 이상", benefit: "적립 2% · 무료배송" },
            { level: "VIP회원", condition: "200만원 이상", benefit: "적립 3% · 전용 상담" },
            { level: "도매회원", condition: "사업자 인증", benefit: "도매 단가" },
          ].map((tier) => (
            <div key={tier.level} className="border border-line p-4">
              <p className="text-[12.5px] text-ink">{tier.level}</p>
              <p className="mt-1 text-[10.5px] text-ink-muted">{tier.condition}</p>
              <p className="mt-2 text-[11px] text-crimson">{tier.benefit}</p>
            </div>
          ))}
        </div>
      </MySection>
    </div>
  );
}