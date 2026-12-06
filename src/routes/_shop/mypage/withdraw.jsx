import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import MySection from "@/components/mypage/MySection";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/withdraw")({
  component: WithdrawPage,
});

function WithdrawPage() {
  const navigate = useNavigate();
  const { logout } = useShop();
  const [agreed, setAgreed] = useState(false);

  return (
    <MySection title="회원 탈퇴" description="탈퇴 전 아래 내용을 확인해 주세요.">
      <div className="max-w-2xl">
        <ul className="space-y-2 border border-line bg-hanji-soft p-4 text-[11.5px] leading-relaxed text-ink-soft">
          <li>· 적립금과 쿠폰은 탈퇴와 동시에 소멸되며 복구되지 않습니다.</li>
          <li>· 진행 중인 주문이 있는 경우 탈퇴가 제한될 수 있습니다.</li>
          <li>· 작성한 후기와 문의는 삭제되지 않고 작성자 정보만 비활성화됩니다.</li>
          <li>· 탈퇴 후 동일 아이디로 재가입할 수 없습니다.</li>
        </ul>

        <label className="mt-5 flex items-start gap-2 text-[12px] text-ink">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#3182F6]"
          />
          위 내용을 확인하였으며 회원 탈퇴에 동의합니다.
        </label>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            disabled={!agreed}
            onClick={() => {
              toast.success("탈퇴가 처리되었습니다", { description: "데모 화면이므로 실제 데이터는 유지됩니다." });
              logout();
              navigate({ to: "/" });
            }}
            className="border border-crimson px-6 py-2.5 text-[12px] text-crimson transition hover:bg-crimson hover:text-white disabled:opacity-40"
          >
            회원 탈퇴
          </button>
          <span className="flex items-center gap-1 text-[10.5px] text-ink-muted">
            <AlertCircle size={11} />
            탈퇴 후에는 되돌릴 수 없습니다.
          </span>
        </div>
      </div>
    </MySection>
  );
}