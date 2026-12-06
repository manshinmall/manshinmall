import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import MySection from "@/components/mypage/MySection";

export const Route = createFileRoute("/_shop/mypage/addresses")({
  component: AddressesPage,
});

const initial = [
  { id: "a1", name: "이서연", phone: "010-2345-6789", address: "서울특별시 종로구 북촌로 12, 2층", isDefault: true },
  { id: "a2", name: "이서연", phone: "010-2345-6789", address: "서울특별시 마포구 양화로 45, 101호", isDefault: false },
];

function AddressesPage() {
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

  const save = () => {
    if (!form.name.trim() || !form.address.trim()) return toast.error("이름과 주소를 입력해 주세요");
    setList((prev) => [...prev, { id: `a${prev.length + 1}`, ...form, isDefault: false }]);
    setForm({ name: "", phone: "", address: "" });
    setOpen(false);
    toast.success("배송지를 추가했습니다");
  };

  return (
    <MySection
      title="배송지 관리"
      description="주문 시 사용할 배송지를 관리할 수 있습니다."
      action={
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex items-center gap-1.5 border border-ink px-4 py-2 text-[11.5px] text-ink transition hover:bg-brand hover:text-hanji"
        >
          <Plus size={12} />
          새 배송지
        </button>
      }
    >
      {open && (
        <div className="mb-5 grid gap-3 border border-line bg-hanji-soft p-4 sm:grid-cols-3">
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="받는 분"
            className="h-10 border border-line bg-white px-3 text-[12px] focus:border-gilt focus:outline-none"
          />
          <input
            value={form.phone}
            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
            placeholder="연락처"
            className="h-10 border border-line bg-white px-3 text-[12px] focus:border-gilt focus:outline-none"
          />
          <input
            value={form.address}
            onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
            placeholder="주소"
            className="h-10 border border-line bg-white px-3 text-[12px] focus:border-gilt focus:outline-none"
          />
          <button
            type="button"
            onClick={save}
            className="h-10 bg-brand text-[12px] text-hanji transition hover:bg-crimson sm:col-span-3"
          >
            저장
          </button>
        </div>
      )}

      <ul className="space-y-3">
        {list.map((address) => (
          <li key={address.id} className="border border-line p-4">
            <div className="flex items-center gap-2">
              <span className="text-[12.5px] text-ink">{address.name}</span>
              {address.isDefault && (
                <span className="border border-crimson px-1.5 py-0.5 text-[9.5px] text-crimson">기본</span>
              )}
              <button
                type="button"
                onClick={() => setList((prev) => prev.filter((item) => item.id !== address.id))}
                className="ml-auto text-[10.5px] text-ink-muted underline"
              >
                삭제
              </button>
            </div>
            <p className="mt-1 text-[11.5px] text-ink-muted">
              {address.phone} · {address.address}
            </p>
          </li>
        ))}
      </ul>
    </MySection>
  );
}