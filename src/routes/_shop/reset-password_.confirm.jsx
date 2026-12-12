import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import AuthShell from "@/components/auth/AuthShell";
import { completePasswordReset } from "@/lib/api/member";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/_shop/reset-password_/confirm")({
  head: () => ({ meta: [{ title: "새 비밀번호 설정 | 만신몰" }] }),
  component: ResetPasswordConfirmPage,
});

function ResetPasswordConfirmPage() {
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setHasSession(Boolean(data.session?.user));
      setChecking(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted/70 focus:border-gilt focus:outline-none";

  const submit = async () => {
    if (form.password.length < 8) return setError("비밀번호는 8자 이상이어야 합니다.");
    if (form.password !== form.confirm) return setError("비밀번호가 일치하지 않습니다.");

    setError("");
    setSubmitting(true);
    try {
      await completePasswordReset(form.password);
      await supabase.auth.signOut();
      setDone(true);
    } catch (err) {
      setError(err?.message || "비밀번호를 변경하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="새 비밀번호 설정" subtitle="메일 링크로 확인된 계정의 비밀번호를 바꿉니다.">
      {checking ? (
        <p className="py-6 text-center text-[12px] text-ink-muted">확인 중…</p>
      ) : done ? (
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
      ) : !hasSession ? (
        <div className="space-y-4 text-center">
          <p className="font-display text-[16px] text-ink">링크가 만료되었습니다</p>
          <p className="text-[11.5px] leading-relaxed text-ink-muted">
            재설정 링크는 한 번만 쓸 수 있고 일정 시간이 지나면 만료됩니다. 다시 요청해 주세요.
          </p>
          <Link
            to="/reset-password"
            className="flex h-12 items-center justify-center border border-line text-[12.5px] text-ink-soft transition hover:border-ink"
          >
            재설정 메일 다시 받기
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <input
            type="password"
            value={form.password}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, password: event.target.value }));
              setError("");
            }}
            placeholder="새 비밀번호 (8자 이상)"
            aria-label="새 비밀번호"
            className={inputClass}
          />
          <input
            type="password"
            value={form.confirm}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, confirm: event.target.value }));
              setError("");
            }}
            placeholder="새 비밀번호 확인"
            aria-label="새 비밀번호 확인"
            className={inputClass}
          />
          {error && <p className="text-[11px] text-crimson">{error}</p>}
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="h-12 w-full bg-crimson text-[13px] text-white transition hover:bg-crimson-dark disabled:opacity-60"
          >
            {submitting ? "변경 중…" : "비밀번호 변경"}
          </button>
        </div>
      )}
    </AuthShell>
  );
}
