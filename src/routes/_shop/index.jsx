import { createFileRoute } from "@tanstack/react-router";
import { products } from "@/lib/catalog";
import HeroSlider from "@/components/home/HeroSlider";
import CategoryGrid from "@/components/home/CategoryGrid";
import BenefitStrip from "@/components/home/BenefitStrip";
import ProductRail from "@/components/home/ProductRail";
import PromoBlock from "@/components/home/PromoBlock";
import TraditionSection from "@/components/home/TraditionSection";
import CategoryTabs from "@/components/home/CategoryTabs";
import ReviewSection from "@/components/home/ReviewSection";
import CustomerTypeSection from "@/components/home/CustomerTypeSection";
import NoticeSection from "@/components/home/NoticeSection";

export const Route = createFileRoute("/_shop/")({
  head: () => ({
    meta: [
      { title: "만신몰 | 신명을 잇는 제구의 집" },
      {
        name: "description",
        content:
          "무복·무구 부채·방울·제기·부적 재료까지. 의례의 전통을 그대로 지키는 무속용품 전문 만신몰.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const best = products.filter((product) => product.best).slice(0, 8);
  const newArrivals = products.filter((product) => product.newArrival).slice(0, 4);
  const recommended = products.filter((product) => product.recommended).slice(0, 4);
  const popular = [...products].sort((a, b) => b.sold - a.sold).slice(0, 4);

  return (
    <>
      <HeroSlider />
      <CategoryGrid />
      <BenefitStrip />
      <ProductRail
        eyebrow="베스트"
        title="베스트 상품"
        desc="의례의 자리에서 가장 많이 선택받은 물건들입니다."
        items={best}
        link="/products"
      />
      <PromoBlock />
      <ProductRail
        eyebrow="신상품"
        title="신상품"
        desc="새로 입고된 제구와 의례 용품을 먼저 만나보세요."
        items={newArrivals}
        link="/products"
      />
      <TraditionSection />
      <CategoryTabs />
      <ProductRail
        eyebrow="추천"
        title="추천 상품"
        desc="만신몰이 의례의 흐름에 맞춰 고른 구성입니다."
        items={recommended}
        link="/products"
      />
      <ProductRail
        eyebrow="인기"
        title="인기 상품"
        desc="최근 한 달 동안 가장 많이 찾은 상품입니다."
        items={popular}
        ranked
        link="/products"
      />
      <ReviewSection />
      <CustomerTypeSection />
      <NoticeSection />
    </>
  );
}