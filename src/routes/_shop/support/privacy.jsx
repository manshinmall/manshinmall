import { createFileRoute } from "@tanstack/react-router";
import SupportShell from "@/components/support/SupportShell";

export const Route = createFileRoute("/_shop/support/privacy")({
  head: () => ({ meta: [{ title: "개인정보처리방침 | 만신몰" }] }),
  component: PrivacyPage,
});

const sections = [
  {
    title: "1. 수집하는 개인정보 항목",
    body: "회사는 주문 및 배송을 위해 이름, 아이디, 비밀번호, 휴대폰 번호, 이메일, 주소를 수집합니다. 결제 과정에서 결제 수단 정보가 생성되나, 카드 정보는 결제대행사를 통해 처리되며 회사에 저장되지 않습니다.",
  },
  {
    title: "2. 개인정보의 수집 및 이용 목적",
    body: "회원 관리(본인 확인, 불량회원 부정이용 방지), 주문·배송·환불 처리, 고객 상담, 서비스 개선을 위한 통계 분석에 이용합니다.",
  },
  {
    title: "3. 개인정보의 보유 및 이용 기간",
    body: "회원 탈퇴 시 즉시 파기합니다. 다만 전자상거래법에 따라 계약·청약철회 기록은 5년, 대금결제 기록은 5년, 소비자 불만 처리 기록은 3년간 보존합니다.",
  },
  {
    title: "4. 개인정보의 제3자 제공",
    body: "배송을 위해 주문 정보(이름, 주소, 연락처)를 택배사에 제공하며, 결제를 위해 결제대행사에 결제 정보를 제공합니다. 그 외 목적으로는 이용자의 동의 없이 제공하지 않습니다.",
  },
  {
    title: "5. 개인정보 처리의 위탁",
    body: "회사는 원활한 서비스 제공을 위해 결제 처리, 배송, 문자 발송 업무를 외부 업체에 위탁하고 있으며, 위탁 계약 시 개인정보 보호 관련 사항을 명시합니다.",
  },
  {
    title: "6. 이용자의 권리",
    body: "이용자는 언제든지 자신의 개인정보를 조회·수정할 수 있으며, 수집·이용 동의를 철회할 수 있습니다. 마이페이지 > 회원정보 수정에서 직접 처리하거나 고객센터로 요청할 수 있습니다.",
  },
  {
    title: "7. 개인정보 보호책임자",
    body: "성명: 김신명 / 직위: 대표 / 연락처: 02-1234-5678 / 이메일: help@sinmyeongdang.kr",
  },
];

function PrivacyPage() {
  return (
    <SupportShell eyebrow="PRIVACY" title="개인정보처리방침" description="시행일: 2026년 11월 1일">
      <div className="max-w-3xl space-y-6">
        <p className="border border-line bg-white p-4 text-[12px] leading-relaxed text-ink-soft">
          만신몰은 이용자의 개인정보를 중요하게 생각하며, 개인정보 보호법 등 관련 법령을 준수합니다.
          본 방침은 회사가 어떤 정보를 수집하고 어떻게 이용·보호하는지 안내합니다.
        </p>
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-[15px] text-ink">{section.title}</h2>
            <p className="mt-2 text-[12.5px] leading-[1.95] text-ink-soft">{section.body}</p>
          </section>
        ))}
      </div>
    </SupportShell>
  );
}