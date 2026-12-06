import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import AuthShell from "@/components/auth/AuthShell";

export const Route = createFileRoute("/_shop/find-id")({
  head: () => ({ meta: [{ title: "아이디 찾기 | 만신몰" }] }),
  component: FindIdPage,
});

function FindIdPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", phone: "", code: "" });
  const [error, setError] = useState("");

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted/70 focus:border-gilt focus:outline-none";

  const sendCode = () => {
    if (!form.name.trim() || !form.phone.trim()) return setError("이름과 휴대폰 번호를 입력해 주세요.");
    setError("");
    setStep(2);
  };

  const verify = () => {
    if (form.code.length < 6) return setError("인증번호 6자리를 입력해 주세요.");
    setError("");
    setStep(3);
  };

  return (
    <AuthShell title="아이디 찾기" subtitle="가입 시 등록한 이름과 휴대폰 번호로 확인합니다.">
      <div className="mb-6 flex items-center gap-2 text-[11px]">
        {["정보 입력", "본인 확인", "결과 확인"].map((label, index) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${
                step > index ? "bg-crimson text-white" : "bg-hanji text-ink-muted"
              }`}
            >
              {index + 1}
            </span>
            <span className={step > index ? "text-ink" : "text-ink-muted"}>{label}</span>
            {index < 2 && <span className="ml-auto h-px flex-1 bg-line" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="이름"
            aria-label="이름"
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
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full text-center text-[11px] text-ink-muted underline underline-offset-2"
          >
            정보 다시 입력
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 text-center">
          <p className="text-[12.5px] text-ink-muted">회원님의 아이디를 찾았습니다.</p>
          <div className="border border-line bg-hanji-soft px-6 py-6">
            <p className="font-display text-[22px] tracking-[0.1em] text-ink">seo*****</p>
            <p className="mt-2 text-[11px] text-ink-muted">가입일 2024.03.11</p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/login"
              className="flex h-11 flex-1 items-center justify-center bg-brand text-[12px] text-hanji transition hover:bg-crimson"
            >
              로그인
            </Link>
            <Link
              to="/reset-password"
              className="flex h-11 flex-1 items-center justify-center border border-line text-[12px] text-ink-soft transition hover:border-ink"
            >
              비밀번호 재설정
            </Link>
          </div>
        </div>
      )}
    </AuthShell>
  );
}