import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import MySection from "@/components/mypage/MySection";
import { changePassword } from "@/lib/api/member";

export const Route = createFileRoute("/_shop/mypage/password")({
  component: PasswordPage,
});

function PasswordPage() {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const submit = async () => {
    if (!form.current) return setError("현재 비밀번호를 입력해 주세요.");
    if (form.next.length < 8) return setError("새 비밀번호는 8자 이상이어야 합니다.");
    if (form.next !== form.confirm) return setError("새 비밀번호가 일치하지 않습니다.");
    setError("");
    setSubmitting(true);
    try {
      await changePassword(form.current, form.next);
      setForm({ current: "", next: "", confirm: "" });
      toast.success("비밀번호를 변경했습니다");
    } catch (err) {
      setError(err?.message || "비밀번호를 변경하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink focus:border-gilt focus:outline-none";

  return (
    <MySection title="비밀번호 변경" description="8자 이상, 영문과 숫자를 함께 사용해 주세요.">
      <div className="max-w-md space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="current">
            현재 비밀번호
          </label>
          <input
            id="current"
            type="password"
            value={form.current}
            onChange={(e) => update("current", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="next">
            새 비밀번호
          </label>
          <input
            id="next"
            type="password"
            value={form.next}
            onChange={(e) => update("next", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="confirm">
            새 비밀번호 확인
          </label>
          <input
            id="confirm"
            type="password"
            value={form.confirm}
            onChange={(e) => update("confirm", e.target.value)}
            className={inputClass}
          />
        </div>
        {error && (
          <p className="flex items-center gap-1.5 text-[11px] text-crimson">
            <AlertCircle size={12} />
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="bg-brand px-6 py-3 text-[12px] text-hanji transition hover:bg-crimson disabled:bg-line disabled:text-ink-muted"
        >
          {submitting ? "변경 중…" : "비밀번호 변경"}
        </button>
      </div>
    </MySection>
  );
}