import { createFileRoute } from "@tanstack/react-router";
import TanghwaForm from "@/components/tanghwa/TanghwaForm";
import Breadcrumb from "@/components/shop/Breadcrumb";

export const Route = createFileRoute("/_shop/tanghwa/custom")({
  head: () => ({ meta: [{ title: "탱화 주문제작 상담 | 탱화 출력 전문점 만신몰" }] }),
  component: TanghwaCustomPage,
});

function TanghwaCustomPage() {
  return (
    <div className="container-page py-8 lg:py-12">
      <Breadcrumb items={[{ label: "탱화", to: "/tanghwa" }, { label: "주문제작 상담" }]} />
      <div className="mt-6 border-b border-line pb-6">
        <p className="text-[11.5px] font-bold text-brand">CUSTOM ORDER</p>
        <h1 className="mt-1.5 text-[25px] font-extrabold tracking-[-0.04em] text-ink sm:text-[29px]">탱화 주문제작 상담</h1>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-ink-muted">
          탱화 출력 전문점 만신몰에서 주문제작을 상담합니다. 모시는 신상과 크기, 재질, 희망 날짜를 알려 주세요. 원본 파일이 있으면 함께 올려 주시면 도상과 견적을 더 정확히 안내해 드립니다.
        </p>
      </div>
      <div className="mt-8">
        <TanghwaForm kind="custom" />
      </div>
    </div>
  );
}
