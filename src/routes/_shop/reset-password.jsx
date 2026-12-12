import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import AuthShell from "@/components/auth/AuthShell";
import { sendPasswordReset } from "@/lib/api/member";

export const Route = createFileRoute("/_shop/reset-password")({
  head: () => ({ meta: [{ title: "비밀번호 재설정 | 만신몰" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted/70 focus:border-gilt focus:outline-none";

  const submit = async () => {
    if (!email.trim()) return setError("가입한 이메일을 입력해 주세요.");
    setError("");
    setSubmitting(true);
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(err?.message || "재설정 메일을 보내지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="비밀번호 재설정" subtitle="가입한 이메일로 재설정 링크를 보내 드립니다.">
      {sent ? (
        <div className="space-y-4 text-center">
          <p className="font-display text-[17px] text-ink">메일을 보냈습니다</p>
          <p className="text-[11.5px] leading-relaxed text-ink-muted">
            {email}로 재설정 링크를 보냈습니다. 메일의 링크를 열어 새 비밀번호를 정해 주세요.
            <br />
            메일이 보이지 않으면 스팸함도 확인해 주세요.
          </p>
          <Link
            to="/login"
            className="flex h-12 items-center justify-center bg-brand text-[12.5px] text-hanji transition hover:bg-crimson"
          >
            로그인 화면으로
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
            placeholder="가입한 이메일"
            aria-label="가입한 이메일"
            autoComplete="email"
            className={inputClass}
          />
          {error && <p className="text-[11px] text-crimson">{error}</p>}
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="h-12 w-full bg-brand text-[13px] text-hanji transition hover:bg-crimson disabled:opacity-60"
          >
            {submitting ? "보내는 중…" : "재설정 메일 받기"}
          </button>
          <div className="flex items-center justify-between pt-1 text-[11px] text-ink-muted">
            <Link to="/find-id" className="transition hover:text-ink">
              아이디 찾기
            </Link>
            <Link to="/login" className="transition hover:text-ink">
              로그인
            </Link>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
