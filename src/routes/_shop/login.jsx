import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import AuthShell from "@/components/auth/AuthShell";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/login")({
  head: () => ({ meta: [{ title: "로그인 | 만신몰" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useShop();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderLookup, setOrderLookup] = useState({ orderNo: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("이메일과 비밀번호를 입력해 주세요.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      toast.success("로그인되었습니다");
      navigate({ to: "/mypage" });
    } catch (err) {
      setError(
        err?.message === "Invalid login credentials"
          ? "이메일 또는 비밀번호가 올바르지 않습니다."
          : err?.message || "로그인에 실패했습니다."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-line bg-[#F7F8FA] px-4 text-[13px] text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none";

  return (
    <AuthShell
      title="로그인"
      subtitle="만신몰 회원으로 로그인해 주세요."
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
          type="email"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          placeholder="이메일"
          aria-label="이메일"
          autoComplete="email"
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
        {error && <p className="text-[11.5px] font-medium text-error">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="seal-button h-12 w-full rounded-xl bg-brand text-[13.5px] font-bold text-white shadow-blue transition hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? "로그인 중…" : "로그인"}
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