import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import AuthShell from "@/components/auth/AuthShell";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/signup")({
  head: () => ({ meta: [{ title: "회원가입 | 만신몰" }] }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const { signUp } = useShop();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    password: "",
    confirm: "",
    name: "",
    phone: "",
    email: "",
    zip: "",
    address: "",
    addressDetail: "",
    agreeTerms: false,
    agreePrivacy: false,
    agreeMarketing: false,
  });
  const [error, setError] = useState("");

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.email.trim()) return setError("이메일을 입력해 주세요.");
    if (form.password.length < 8) return setError("비밀번호는 8자 이상이어야 합니다.");
    if (form.password !== form.confirm) return setError("비밀번호가 일치하지 않습니다.");
    if (!form.name.trim()) return setError("이름을 입력해 주세요.");
    if (!form.phone.trim()) return setError("휴대폰 번호를 입력해 주세요.");
    if (!form.agreeTerms || !form.agreePrivacy) return setError("필수 약관에 동의해 주세요.");

    setSubmitting(true);
    try {
      const result = await signUp({
        email: form.email.trim(),
        password: form.password,
        name: form.name.trim(),
        phone: form.phone.trim(),
        marketing: form.agreeMarketing,
        zipcode: form.zip.trim(),
        address1: form.address.trim(),
        address2: form.addressDetail.trim(),
      });
      if (result.session) {
        toast.success("회원가입이 완료되었습니다");
        navigate({ to: "/mypage" });
      } else {
        toast.success("가입 확인 메일을 보냈습니다", {
          description: "메일의 인증 링크를 누른 뒤 로그인해 주세요.",
        });
        navigate({ to: "/login" });
      }
    } catch (err) {
      setError(err?.message || "회원가입에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full border border-line bg-white px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted/70 focus:border-gilt focus:outline-none";

  return (
    <AuthShell title="회원가입" subtitle="의례에 필요한 물건을 더 편하게 준비하세요.">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="password">
              비밀번호 *
            </label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              className={inputClass}
              placeholder="8자 이상"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="confirm">
              비밀번호 확인 *
            </label>
            <input
              id="confirm"
              type="password"
              value={form.confirm}
              onChange={(event) => update("confirm", event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="name">
              이름 *
            </label>
            <input
              id="name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="phone">
              휴대폰 번호 *
            </label>
            <input
              id="phone"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              className={inputClass}
              placeholder="010-0000-0000"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="email">
              이메일 *
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              className={inputClass}
              placeholder="로그인에 사용할 이메일"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="zip">
              우편번호
            </label>
            <input
              id="zip"
              value={form.zip}
              onChange={(event) => update("zip", event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="address">
              주소
            </label>
            <input
              id="address"
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="addressDetail">
              상세 주소
            </label>
            <input
              id="addressDetail"
              value={form.addressDetail}
              onChange={(event) => update("addressDetail", event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-line pt-3 text-[11.5px] text-ink-soft">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.agreeTerms}
              onChange={(event) => update("agreeTerms", event.target.checked)}
              className="h-4 w-4 accent-[#3182F6]"
            />
            [필수] 이용약관 동의
            <Link to="/support/terms" className="ml-auto text-[10.5px] text-ink-muted underline">
              보기
            </Link>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.agreePrivacy}
              onChange={(event) => update("agreePrivacy", event.target.checked)}
              className="h-4 w-4 accent-[#3182F6]"
            />
            [필수] 개인정보 수집·이용 동의
            <Link to="/support/privacy" className="ml-auto text-[10.5px] text-ink-muted underline">
              보기
            </Link>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.agreeMarketing}
              onChange={(event) => update("agreeMarketing", event.target.checked)}
              className="h-4 w-4 accent-[#3182F6]"
            />
            [선택] 신상품·기획전 안내 수신
          </label>
        </div>

        {error && <p className="text-[11px] text-crimson">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="seal-button h-12 w-full bg-crimson text-[13px] text-white transition hover:bg-crimson-dark disabled:opacity-60"
        >
          {submitting ? "가입 중…" : "가입하기"}
        </button>
        <p className="text-center text-[11px] text-ink-muted">
          이미 회원이신가요?{" "}
          <Link to="/login" className="text-crimson underline underline-offset-2">
            로그인
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}