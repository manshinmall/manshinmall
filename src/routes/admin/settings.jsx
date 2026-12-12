import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { saveSettings } from "@/lib/api/admin";
import { fetchSettings } from "@/lib/api/content";
import { useAsyncData } from "@/lib/useAsyncData";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsPage,
});

const emptyForm = {
  shopName: "",
  domain: "",
  phone: "",
  email: "",
  address: "",
  businessNo: "",
  mailOrderNo: "",
  ceo: "",
  shippingFee: 0,
  freeShipping: 0,
  returnPeriod: 0,
  returnPolicy: "",
};

const labelClass = "mb-1.5 block text-[11px] text-ink-muted";
const inputClass =
  "h-10 w-full rounded border border-[#E5E8EB] bg-white px-3 text-[12px] text-ink focus:border-gilt focus:outline-none";

function AdminSettingsPage() {
  const { data: settings } = useAsyncData(fetchSettings, { errorMessage: "설정을 불러오지 못했습니다" });
  const [form, setForm] = useState(emptyForm);
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    if (settings) setForm({ ...emptyForm, ...settings });
  }, [settings]);

  const submit = async () => {
    try {
      await saveSettings(form);
      toast.success("쇼핑몰 설정을 저장했습니다");
    } catch (error) {
      toast.error("저장에 실패했습니다", { description: error.message });
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="쇼핑몰 설정"
        description="쇼핑몰 기본 정보와 정책을 관리합니다."
        crumbs={["쇼핑몰 설정"]}
        actions={
          <button
            type="button"
            onClick={submit}
            className="rounded bg-brand px-4 py-2 text-[11.5px] text-hanji transition hover:bg-crimson"
          >
            저장
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded border border-[#E5E8EB] bg-white p-5">
          <h2 className="mb-4 text-[12.5px] font-medium text-ink">기본 정보</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>쇼핑몰 이름</label>
              <input value={form.shopName} onChange={(event) => set("shopName", event.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>도메인</label>
              <input value={form.domain} onChange={(event) => set("domain", event.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>대표 전화</label>
              <input value={form.phone} onChange={(event) => set("phone", event.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>이메일</label>
              <input value={form.email} onChange={(event) => set("email", event.target.value)} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>회사 주소</label>
              <input value={form.address} onChange={(event) => set("address", event.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>대표자</label>
              <input value={form.ceo} onChange={(event) => set("ceo", event.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>사업자등록번호</label>
              <input value={form.businessNo} onChange={(event) => set("businessNo", event.target.value)} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>통신판매업신고번호</label>
              <input value={form.mailOrderNo} onChange={(event) => set("mailOrderNo", event.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="mt-4 flex gap-3 border-t border-[#F0EEE9] pt-4">
            {["로고 이미지", "파비콘"].map((label) => (
              <div key={label} className="flex-1">
                <p className={labelClass}>{label}</p>
                <label className="flex h-16 cursor-pointer items-center justify-center rounded border border-dashed border-[#D8D4CC] text-[10.5px] text-ink-muted hover:border-ink">
                  업로드
                  <input type="file" accept="image/*" className="hidden" onChange={() => toast.success(`${label}를 선택했습니다`)} />
                </label>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-4 text-[12.5px] font-medium text-ink">배송 설정</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>기본 배송비</label>
                <input
                  value={form.shippingFee}
                  onChange={(event) => set("shippingFee", Number(event.target.value.replace(/[^0-9]/g, "")))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>무료배송 기준</label>
                <input
                  value={form.freeShipping}
                  onChange={(event) => set("freeShipping", Number(event.target.value.replace(/[^0-9]/g, "")))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>교환·반품 가능 기간 (일)</label>
                <input
                  value={form.returnPeriod}
                  onChange={(event) => set("returnPeriod", Number(event.target.value.replace(/[^0-9]/g, "")))}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="mt-3">
              <label className={labelClass}>교환·반품 정책</label>
              <textarea
                rows={3}
                value={form.returnPolicy}
                onChange={(event) => set("returnPolicy", event.target.value)}
                className="w-full rounded border border-[#E5E8EB] p-3 text-[11.5px] leading-relaxed focus:border-gilt focus:outline-none"
              />
            </div>
          </section>

          <section className="rounded border border-[#E5E8EB] bg-white p-5">
            <h2 className="mb-3 text-[12.5px] font-medium text-ink">약관 관리</h2>
            <div className="space-y-2">
              {[
                { label: "이용약관", desc: "최종 수정 2026-01-01" },
                { label: "개인정보처리방침", desc: "최종 수정 2026-11-01" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded border border-[#F0EEE9] px-3 py-2.5">
                  <div>
                    <p className="text-[11.5px] text-ink">{item.label}</p>
                    <p className="text-[10px] text-ink-muted">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}