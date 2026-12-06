import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const Route = createFileRoute("/admin/accounts")({
  component: AdminAccountsPage,
});

const permissions = ["상품", "주문", "회원", "게시판", "프로모션", "설정"];

const seedAccounts = [
  { id: "ad1", name: "김신명", username: "admin", role: "최고 관리자", perms: permissions, lastLogin: "2026-12-06 09:12" },
  { id: "ad2", name: "박정우", username: "manager01", role: "운영 관리자", perms: ["상품", "주문", "회원"], lastLogin: "2026-12-05 18:40" },
  { id: "ad3", name: "이수진", username: "cs01", role: "고객센터", perms: ["주문", "게시판"], lastLogin: "2026-12-06 08:05" },
];

function AdminAccountsPage() {
  const [accounts, setAccounts] = useState(seedAccounts);
  const [form, setForm] = useState({ name: "", username: "", role: "운영 관리자" });
  const [selectedPerms, setSelectedPerms] = useState(["상품", "주문"]);

  const add = () => {
    if (!form.name.trim() || !form.username.trim()) return toast.error("이름과 아이디를 입력해 주세요");
    setAccounts((prev) => [
      ...prev,
      {
        id: `ad${Date.now()}`,
        name: form.name,
        username: form.username,
        role: form.role,
        perms: selectedPerms,
        lastLogin: "-",
      },
    ]);
    setForm({ name: "", username: "", role: "운영 관리자" });
    toast.success("관리자 계정을 추가했습니다");
  };

  return (
    <div>
      <AdminPageHeader
        title="관리자 계정"
        description="관리자 계정과 접근 권한을 관리합니다."
        crumbs={["관리자 계정"]}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded border border-[#E5E8EB] bg-white">
          <h2 className="border-b border-[#F0EEE9] px-4 py-3 text-[12.5px] font-medium text-ink">
            관리자 목록 ({accounts.length})
          </h2>
          <ul className="divide-y divide-[#F7F6F3]">
            {accounts.map((account) => (
              <li key={account.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-[11px] text-hanji">
                  {account.name.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] text-ink">
                    {account.name} <span className="text-[10px] text-ink-muted">({account.username})</span>
                  </p>
                  <p className="text-[10px] text-ink-muted">
                    {account.role} · 최근 로그인 {account.lastLogin}
                  </p>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-1">
                  {account.perms.map((perm) => (
                    <span key={perm} className="rounded border border-[#E5E8EB] px-1.5 py-0.5 text-[9px] text-ink-muted">
                      {perm}
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      if (account.username === "admin") return toast.error("최고 관리자는 삭제할 수 없습니다");
                      setAccounts((prev) => prev.filter((item) => item.id !== account.id));
                      toast.success("관리자 계정을 삭제했습니다");
                    }}
                    aria-label="삭제"
                    className="ml-2 text-ink-muted hover:text-crimson"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="h-fit rounded border border-[#E5E8EB] bg-white p-5">
          <h2 className="mb-3 text-[12.5px] font-medium text-ink">관리자 추가</h2>
          <div className="space-y-2.5">
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="이름"
              className="h-9 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <input
              value={form.username}
              onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
              placeholder="아이디"
              className="h-9 w-full rounded border border-[#E5E8EB] px-3 text-[11.5px] focus:border-gilt focus:outline-none"
            />
            <select
              value={form.role}
              onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
              aria-label="권한 등급"
              className="h-9 w-full rounded border border-[#E5E8EB] px-2.5 text-[11.5px] focus:border-gilt focus:outline-none"
            >
              {["최고 관리자", "운영 관리자", "고객센터", "재고 담당"].map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>

            <div className="rounded border border-[#F0EEE9] p-3">
              <p className="mb-2 text-[10.5px] text-ink-muted">접근 권한</p>
              <div className="grid grid-cols-2 gap-1.5">
                {permissions.map((perm) => (
                  <label key={perm} className="flex items-center gap-1.5 text-[10.5px] text-ink-soft">
                    <input
                      type="checkbox"
                      checked={selectedPerms.includes(perm)}
                      onChange={(event) =>
                        setSelectedPerms((prev) =>
                          event.target.checked ? [...prev, perm] : prev.filter((item) => item !== perm)
                        )
                      }
                      className="h-3.5 w-3.5 accent-[#3182F6]"
                    />
                    {perm}
                  </label>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={add}
              className="flex w-full items-center justify-center gap-1.5 rounded bg-brand py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
            >
              <Plus size={12} /> 계정 추가
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}