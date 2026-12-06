import { createFileRoute } from "@tanstack/react-router";
import SupportShell from "@/components/support/SupportShell";

export const Route = createFileRoute("/_shop/support/terms")({
  head: () => ({ meta: [{ title: "이용약관 | 만신몰" }] }),
  component: TermsPage,
});

const articles = [
  {
    title: "제1조 (목적)",
    body: "이 약관은 만신몰(이하 '회사')이 운영하는 온라인 쇼핑몰에서 제공하는 서비스의 이용 조건과 절차, 회사와 회원의 권리·의무를 규정함을 목적으로 합니다.",
  },
  {
    title: "제2조 (정의)",
    body: "‘회원’이라 함은 회사의 쇼핑몰에 접속하여 이 약관에 따라 회원가입을 하고 서비스를 이용하는 자를 말합니다. ‘상품’이라 함은 회사가 판매하는 무복·무구·제기 등 일체의 물품을 말합니다.",
  },
  {
    title: "제3조 (약관의 효력과 변경)",
    body: "이 약관은 쇼핑몰 화면에 게시하여 공지함으로써 효력이 발생합니다. 회사는 관련 법령을 위배하지 않는 범위에서 약관을 변경할 수 있으며, 변경 시 7일 전부터 공지합니다.",
  },
  {
    title: "제4조 (회원가입)",
    body: "회원가입은 이용자가 약관에 동의하고 회사가 정한 양식에 따라 회원정보를 기입한 후 가입 신청을 하고 회사가 이를 승낙함으로써 성립합니다.",
  },
  {
    title: "제5조 (구매신청 및 계약의 성립)",
    body: "이용자는 상품 상세 화면에서 옵션과 수량을 선택하여 구매를 신청합니다. 회사는 주문 내용을 확인한 후 결제가 완료된 시점에 계약이 성립된 것으로 봅니다.",
  },
  {
    title: "제6조 (배송)",
    body: "회사는 결제 확인 후 영업일 기준 1~3일 내에 상품을 발송합니다. 제작이 필요한 상품은 별도 안내된 기간이 소요되며, 천재지변 등 불가항력의 경우 지연될 수 있습니다.",
  },
  {
    title: "제7조 (청약철회 및 환불)",
    body: "회원은 상품 수령 후 7일 이내에 청약철회를 할 수 있습니다. 단, 주문 제작 상품과 개봉한 소모품은 청약철회가 제한됩니다. 환불은 반품 상품 검수 후 3영업일 이내에 처리됩니다.",
  },
  {
    title: "제8조 (개인정보보호)",
    body: "회사는 관련 법령이 정하는 바에 따라 회원의 개인정보를 보호하며, 개인정보 처리방침을 쇼핑몰 화면에 게시합니다.",
  },
  {
    title: "제9조 (분쟁해결)",
    body: "회사와 회원 간 분쟁은 상호 협의로 해결하며, 협의가 이루어지지 않는 경우 관련 법령에 따른 관할 법원에 제소할 수 있습니다.",
  },
];

function TermsPage() {
  return (
    <SupportShell eyebrow="POLICY" title="이용약관" description="시행일: 2026년 1월 1일">
      <div className="max-w-3xl space-y-6">
        {articles.map((article) => (
          <section key={article.title}>
            <h2 className="font-display text-[15px] text-ink">{article.title}</h2>
            <p className="mt-2 text-[12.5px] leading-[1.95] text-ink-soft">{article.body}</p>
          </section>
        ))}
        <p className="border-t border-line pt-4 text-[11.5px] text-ink-muted">
          부칙: 이 약관은 2026년 1월 1일부터 시행합니다.
        </p>
      </div>
    </SupportShell>
  );
}