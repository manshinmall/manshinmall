import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import AuthShell from "@/components/auth/AuthShell";
import { findLoginEmail } from "@/lib/api/member";

export const Route = createFileRoute("/_shop/find-id")({
  head: () => ({ meta: [{ title: "아이디 찾기 | 만신몰" }] }),
  component: FindIdPage,
});

function FindIdPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted/70 focus:border-gilt focus:outline-none";

  const submit = async () => {
    if (!form.name.trim() || !form.phone.trim()) return setError("이름과 휴대폰 번호를 입력해 주세요.");
    setError("");
    setSubmitting(true);
    try {
      const data = await findLoginEmail(form.name.trim(), form.phone.trim());
      if (!data) {
        setError("일치하는 회원을 찾지 못했습니다. 이름과 휴대폰 번호를 확인해 주세요.");
        return;
      }
      setResult(data);
      setStep(2);
    } catch (err) {
      setError(err?.message || "아이디를 찾지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="아이디 찾기" subtitle="가입 시 등록한 이름과 휴대폰 번호로 확인합니다.">
      <div className="mb-6 flex items-center gap-2 text-[11px]">
        {["정보 입력", "결과 확인"].map((label, index) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${
                step >= index + 1 ? "bg-crimson text-white" : "bg-hanji text-ink-muted"
              }`}
            >
              {index + 1}
            </span>
            <span className={step >= index + 1 ? "text-ink" : "text-ink-muted"}>{label}</span>
            {index < 1 && <span className="ml-auto h-px flex-1 bg-line" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <input
            value={form.name}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, name: event.target.value }));
              setError("");
            }}
            placeholder="이름"
            aria-label="이름"
            className={inputClass}
          />
          <input
            value={form.phone}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, phone: event.target.value }));
              setError("");
            }}
            placeholder="휴대폰 번호"
            aria-label="휴대폰 번호"
            className={inputClass}
          />
          {error && <p className="text-[11px] text-crimson">{error}</p>}
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="h-12 w-full bg-brand text-[13px] text-hanji transition hover:bg-crimson disabled:opacity-60"
          >
            {submitting ? "확인 중…" : "아이디 찾기"}
          </button>
        </div>
      )}

      {step === 2 && result && (
        <div className="space-y-4 text-center">
          <p className="text-[12.5px] text-ink-muted">회원님의 아이디를 찾았습니다.</p>
          <div className="border border-line bg-hanji-soft px-6 py-6">
            <p className="font-display text-[20px] tracking-[0.04em] text-ink">{result.email}</p>
            {result.created_at && (
              <p className="mt-2 text-[11px] text-ink-muted">
                가입일 {new Date(result.created_at).toLocaleDateString("ko-KR")}
              </p>
            )}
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
