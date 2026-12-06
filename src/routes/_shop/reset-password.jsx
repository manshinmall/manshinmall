import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import AuthShell from "@/components/auth/AuthShell";

export const Route = createFileRoute("/_shop/reset-password")({
  head: () => ({ meta: [{ title: "비밀번호 재설정 | 신명당" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ username: "", phone: "", code: "", password: "", confirm: "" });
  const [error, setError] = useState("");

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted/70 focus:border-gilt focus:outline-none";

  const sendCode = () => {
    if (!form.username.trim() || !form.phone.trim()) return setError("아이디와 휴대폰 번호를 입력해 주세요.");
    setError("");
    setStep(2);
  };

  const verify = () => {
    if (form.code.length < 6) return setError("인증번호 6자리를 입력해 주세요.");
    setError("");
    setStep(3);
  };

  const reset = () => {
    if (form.password.length < 8) return setError("비밀번호는 8자 이상이어야 합니다.");
    if (form.password !== form.confirm) return setError("비밀번호가 일치하지 않습니다.");
    setError("");
    setStep(4);
  };

  return (
    <AuthShell title="비밀번호 재설정" subtitle="본인 확인 후 새로운 비밀번호를 설정합니다.">
      <div className="mb-6 flex items-center gap-2 text-[11px]">
        {["정보 입력", "본인 확인", "비밀번호 설정", "완료"].map((label, index) => (
          <div key={label} className="flex flex-1 items-center gap-1.5">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] ${
                step > index ? "bg-crimson text-white" : "bg-hanji text-ink-muted"
              }`}
            >
              {index + 1}
            </span>
            <span className={`hidden sm:inline ${step > index ? "text-ink" : "text-ink-muted"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <input
            value={form.username}
            onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
            placeholder="아이디"
            aria-label="아이디"
            className={inputClass}
          />
          <input
            value={form.phone}
            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
            placeholder="휴대폰 번호"
            aria-label="휴대폰 번호"
            className={inputClass}
          />
          {error && <p className="text-[11px] text-crimson">{error}</p>}
          <button
            type="button"
            onClick={sendCode}
            className="h-12 w-full bg-brand text-[13px] text-hanji transition hover:bg-crimson"
          >
            인증번호 받기
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <p className="text-[11.5px] text-ink-muted">
            {form.phone}로 인증번호를 발송했습니다. (데모: 아무 6자리 숫자)
          </p>
          <input
            value={form.code}
            onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.replace(/[^0-9]/g, "") }))}
            placeholder="인증번호 6자리"
            aria-label="인증번호"
            maxLength={6}
            className={`${inputClass} tracking-[0.4em]`}
          />
          {error && <p className="text-[11px] text-crimson">{error}</p>}
          <button
            type="button"
            onClick={verify}
            className="h-12 w-full bg-crimson text-[13px] text-white transition hover:bg-crimson-dark"
          >
            확인
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="새 비밀번호 (8자 이상)"
            aria-label="새 비밀번호"
            className={inputClass}
          />
          <input
            type="password"
            value={form.confirm}
            onChange={(event) => setForm((prev) => ({ ...prev, confirm: event.target.value }))}
            placeholder="새 비밀번호 확인"
            aria-label="새 비밀번호 확인"
            className={inputClass}
          />
          {error && <p className="text-[11px] text-crimson">{error}</p>}
          <button
            type="button"
            onClick={reset}
            className="h-12 w-full bg-crimson text-[13px] text-white transition hover:bg-crimson-dark"
          >
            비밀번호 변경
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4 text-center">
          <p className="font-display text-[17px] text-ink">비밀번호가 변경되었습니다</p>
          <p className="text-[11.5px] text-ink-muted">새로운 비밀번호로 로그인해 주세요.</p>
          <Link
            to="/login"
            className="flex h-12 items-center justify-center bg-brand text-[12.5px] text-hanji transition hover:bg-crimson"
          >
            로그인하러 가기
          </Link>
        </div>
      )}
    </AuthShell>
  );
}