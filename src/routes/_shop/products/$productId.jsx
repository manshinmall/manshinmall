import { createFileRoute } from "@tanstack/react-router";
import Breadcrumb from "@/components/shop/Breadcrumb";
import ProductGallery from "@/components/shop/ProductGallery";
import ProductPurchasePanel from "@/components/shop/ProductPurchasePanel";
import ProductTabs from "@/components/shop/ProductTabs";
import RelatedProducts from "@/components/shop/RelatedProducts";
import { categoryBySlug, productById } from "@/lib/catalog";

export const Route = createFileRoute("/_shop/products/$productId")({
  head: () => ({
    meta: [{ title: "상품 상세 | 신명당" }],
  }),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { productId } = Route.useParams();
  const product = productById(productId);
  const category = product ? categoryBySlug(product.cat) : null;

  if (!product) {
    return (
      <div className="container-page flex flex-col items-center py-32 text-center">
        <p className="font-display text-[22px] text-ink">상품을 찾을 수 없습니다</p>
        <p className="mt-2 text-[12.5px] text-ink-muted">삭제되었거나 잘못된 주소입니다.</p>
      </div>
    );
  }

  return (
    <div className="container-page py-6 lg:py-9">
      <Breadcrumb
        items={[
          { label: "전체 상품", to: "/products" },
          { label: category?.name || "카테고리", to: "/products", search: { category: product.cat } },
          { label: product.sub },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <ProductGallery product={product} />
        <div className="lg:sticky lg:top-40 lg:self-start">
          <ProductPurchasePanel product={product} />
        </div>
      </div>

      <ProductTabs product={product} />
      <RelatedProducts product={product} />
    </div>
  );
}