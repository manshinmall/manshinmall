import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import AuthShell from "@/components/auth/AuthShell";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/login")({
  head: () => ({ meta: [{ title: "로그인 | 신명당" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useShop();
  const [form, setForm] = useState({ username: "", password: "", remember: false });
  const [error, setError] = useState("");
  const [orderLookup, setOrderLookup] = useState({ orderNo: "", password: "" });

  const submit = (event) => {
    event.preventDefault();
    if (!form.username.trim() || !form.password.trim()) {
      setError("아이디와 비밀번호를 입력해 주세요.");
      return;
    }
    setError("");
    login(form.username.trim());
    toast.success("로그인되었습니다", { description: "데모 계정으로 로그인했습니다." });
    navigate({ to: "/mypage" });
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-line bg-[#F7F8FA] px-4 text-[13px] text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none";

  return (
    <AuthShell
      title="로그인"
      subtitle="신명당 회원으로 로그인해 주세요."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-3">
            <Link to="/find-id" className="transition hover:text-ink">
              아이디 찾기
            </Link>
            <span className="text-line">|</span>
            <Link to="/reset-password" className="transition hover:text-ink">
              비밀번호 재설정
            </Link>
          </div>
          <Link to="/signup" className="text-crimson">
            회원가입
          </Link>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-3">
        <input
          value={form.username}
          onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
          placeholder="아이디"
          aria-label="아이디"
          autoComplete="username"
          className={inputClass}
        />
        <input
          type="password"
          value={form.password}
          onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          placeholder="비밀번호"
          aria-label="비밀번호"
          autoComplete="current-password"
          className={inputClass}
        />
        <label className="flex items-center gap-2 text-[11.5px] text-ink-muted">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={(event) => setForm((prev) => ({ ...prev, remember: event.target.checked }))}
            className="h-4 w-4 accent-[#3182F6]"
          />
          아이디 저장
        </label>
        {error && <p className="text-[11.5px] font-medium text-error">{error}</p>}
        <button
          type="submit"
          className="seal-button h-12 w-full rounded-xl bg-brand text-[13.5px] font-bold text-white shadow-blue transition hover:bg-brand-dark"
        >
          로그인
        </button>
      </form>

      <div className="mt-7 rounded-2xl bg-hanji-soft p-4">
        <p className="text-[11.5px] text-ink">비회원 주문 조회</p>
        <p className="mt-1 text-[10.5px] text-ink-muted">주문번호와 주문 시 입력한 비밀번호로 조회할 수 있습니다.</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={orderLookup.orderNo}
            onChange={(event) => setOrderLookup((prev) => ({ ...prev, orderNo: event.target.value }))}
            placeholder="주문번호"
            aria-label="주문번호"
            className="h-9 flex-1 rounded-lg border border-line bg-white px-3 text-[11.5px] focus:border-brand focus:outline-none"
          />
          <input
            type="password"
            value={orderLookup.password}
            onChange={(event) => setOrderLookup((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="비밀번호"
            aria-label="주문 비밀번호"
            className="h-9 flex-1 rounded-lg border border-line bg-white px-3 text-[11.5px] focus:border-brand focus:outline-none"
          />
          <button
            type="button"
            onClick={() =>
              orderLookup.orderNo.trim()
                ? navigate({ to: "/mypage/tracking" })
                : toast.error("주문번호를 입력해 주세요")
            }
            className="h-9 rounded-lg border border-line bg-white px-4 text-[11.5px] font-semibold text-ink-soft transition hover:border-brand hover:text-brand"
          >
            조회
          </button>
        </div>
      </div>
    </AuthShell>
  );
}