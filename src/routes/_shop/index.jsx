import { createFileRoute } from "@tanstack/react-router";
import { fetchCatalog } from "@/lib/api/products";
import { fetchBanners, fetchHomeSections, fetchNotices, fetchReviews } from "@/lib/api/content";
import { pickProducts } from "@/lib/productSort";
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
  loader: async () => {
    const [catalog, banners, notices, reviews, sections] = await Promise.all([
      fetchCatalog(),
      fetchBanners(),
      fetchNotices(4),
      fetchReviews({ limit: 3 }),
      fetchHomeSections(),
    ]);
    return { ...catalog, banners, notices, reviews, sections };
  },
  component: HomePage,
});

function HomePage() {
  const { products, categories, banners, notices, reviews, sections } = Route.useLoaderData();
  const visible = (id) => sections.find((section) => section.id === id)?.is_visible !== false;

  const mainBanners = banners.filter((banner) => banner.placement === "main_top");

  const best = pickProducts(products, "best", 8);
  const newArrivals = pickProducts(products, "new", 4);
  const recommendedPool = products.filter((product) => product.recommended);
  const recommended = pickProducts(
    recommendedPool.length ? recommendedPool : products,
    "rating",
    4
  );
  const popular = pickProducts(products, "popular", 4);

  return (
    <>
      <HeroSlider banners={mainBanners} />
      <CategoryGrid categories={categories} />
      <BenefitStrip />
      {visible("best") && (
        <ProductRail
          eyebrow="베스트"
          title="베스트 상품"
          desc="의례의 자리에서 가장 많이 선택받은 물건들입니다."
          items={best}
          link="/products?sort=best"
        />
      )}
      {visible("promo") && <PromoBlock banners={banners} />}
      {visible("new") && (
        <ProductRail
          eyebrow="신상품"
          title="신상품"
          desc="새로 입고된 제구와 의례 용품을 먼저 만나보세요."
          items={newArrivals}
          link="/products"
        />
      )}
      <TraditionSection />
      <CategoryTabs categories={categories} products={products} />
      {visible("recommend") && (
        <ProductRail
          eyebrow="추천"
          title="추천 상품"
          desc="만신몰이 의례의 흐름에 맞춰 고른 구성입니다."
          items={recommended}
          link="/products"
        />
      )}
      {visible("popular") && (
        <ProductRail
          eyebrow="인기"
          title="인기 상품"
          desc="최근 한 달 동안 가장 많이 찾은 상품입니다."
          items={popular}
          ranked
          link="/products"
        />
      )}
      {visible("reviews") && <ReviewSection reviews={reviews} />}
      <CustomerTypeSection />
      {visible("notices") && <NoticeSection notices={notices} />}
    </>
  );
}
