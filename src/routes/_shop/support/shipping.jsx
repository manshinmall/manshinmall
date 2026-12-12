import { Link, createFileRoute, getRouteApi } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import SupportShell from "@/components/support/SupportShell";
import { SHOP } from "@/lib/catalog";
import { won } from "@/lib/format";

export const Route = createFileRoute("/_shop/support/shipping")({
  head: () => ({ meta: [{ title: "배송·교환·반품 안내 | 만신몰" }] }),
  component: ShippingPage,
});

const shopRoute = getRouteApi("/_shop");

const buildSections = (shippingFee, freeShipping) => [
  {
    title: "배송 안내",
    items: [
      `배송비는 ${won(shippingFee)}이며, ${won(freeShipping)} 이상 구매 시 무료입니다.`,
      "평일 오후 2시 이전 결제 건은 당일 출고되며, 이후 주문은 다음 영업일에 출고됩니다.",
      "제작이 필요한 무복과 신상은 7~14일이 소요되며, 입고 일정을 문자로 안내드립니다.",
      "제주 및 도서산간 지역은 추가 배송비 3,000원이 발생할 수 있습니다.",
    ],
  },
  {
    title: "교환·반품 안내",
    items: [
      "수령 후 7일 이내에 고객센터 또는 1:1 문의로 접수해 주세요.",
      "단순 변심의 경우 왕복 배송비가 발생하며, 상품 하자의 경우 만신몰이 부담합니다.",
      "주문 제작 상품, 개봉한 소모품(향·초·주사 등)은 교환·반품이 제한됩니다.",
      "반품 시 상품과 포장재를 함께 보내주셔야 확인이 가능합니다.",
    ],
  },
  {
    title: "환불 안내",
    items: [
      "반품 상품 검수 완료 후 3영업일 이내에 결제 수단으로 환불됩니다.",
      "무통장 입금의 경우 환불 계좌를 안내받아 처리합니다.",
      "카드 결제 취소는 카드사 정책에 따라 3~5영업일이 소요될 수 있습니다.",
    ],
  },
];

function ShippingPage() {
  const settings = shopRoute.useLoaderData().settings || {};
  const sections = buildSections(
    settings.shippingFee ?? SHOP.shippingFee,
    settings.freeShipping ?? SHOP.freeShipping
  );

  return (
    <SupportShell
      eyebrow="GUIDE"
      title="배송·교환·반품 안내"
      description="의례 일정에 차질이 없도록 미리 확인해 주세요."
    >
      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-[17px] text-ink">{section.title}</h2>
            <ul className="mt-3 space-y-2 border-t border-line pt-3">
              {section.items.map((item) => (
                <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-soft">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gilt" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-3 border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-ink-soft">
          교환이나 반품이 필요하신가요? 접수 후 순차적으로 안내드립니다.
        </p>
        <Link
          to="/mypage/claims"
          className="inline-flex items-center justify-center gap-1.5 bg-brand px-5 py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
        >
          취소·반품 신청
          <ArrowRight size={12} />
        </Link>
      </div>
    </SupportShell>
  );
}