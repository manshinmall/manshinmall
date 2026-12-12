import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useShop } from "@/lib/shopStore";

// 관리자 영역 접근 확인. 화면 보호용이며, 실제 권한은 Supabase RLS 가 판단합니다.
export default function AdminGuard({ children }) {
  const { user, authReady } = useShop();

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] text-[12px] text-ink-muted">
        확인 중…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F7F8FA] px-6 text-center">
        <ShieldAlert size={28} className="text-[#8A8F98]" />
        <p className="text-[15px] font-semibold text-ink">로그인이 필요합니다</p>
        <p className="text-[12px] text-ink-muted">관리자 계정으로 로그인한 뒤 다시 시도해 주세요.</p>
        <Link to="/login" className="mt-2 rounded bg-brand px-5 py-2.5 text-[12px] text-hanji">
          로그인
        </Link>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F7F8FA] px-6 text-center">
        <ShieldAlert size={28} className="text-crimson" />
        <p className="text-[15px] font-semibold text-ink">관리자 권한이 없습니다</p>
        <p className="text-[12px] text-ink-muted">
          {user.email} 계정은 관리자가 아닙니다. 관리자 계정으로 로그인해 주세요.
        </p>
        <Link to="/" className="mt-2 rounded border border-line bg-white px-5 py-2.5 text-[12px] text-ink-soft">
          쇼핑몰로 돌아가기
        </Link>
      </div>
    );
  }

  return children;
}
