import { createFileRoute } from "@tanstack/react-router";
import Breadcrumb from "@/components/shop/Breadcrumb";
import ProductGallery from "@/components/shop/ProductGallery";
import ProductPurchasePanel from "@/components/shop/ProductPurchasePanel";
import ProductTabs from "@/components/shop/ProductTabs";
import RelatedProducts from "@/components/shop/RelatedProducts";
import { fetchCatalog, fetchProduct, fetchRelatedProducts } from "@/lib/api/products";
import { fetchInquiries, fetchReviews } from "@/lib/api/content";

export const Route = createFileRoute("/_shop/products/$productId")({
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    return {
      meta: [
        { title: product ? `${product.name} | 만신몰` : "상품 상세 | 만신몰" },
        { name: "description", content: product?.short || "만신몰의 제구와 의례 용품입니다." },
        { property: "og:title", content: product?.name || "만신몰" },
        { property: "og:description", content: product?.short || "만신몰의 제구와 의례 용품입니다." },
        ...(product?.image ? [{ property: "og:image", content: product.image }] : []),
      ],
    };
  },
  loader: async ({ params }) => {
    const product = await fetchProduct(params.productId);
    if (!product) return { product: null, categories: [], related: [], reviews: [], inquiries: [] };

    const [{ categories }, related, reviews, inquiries] = await Promise.all([
      fetchCatalog(),
      fetchRelatedProducts(product, 4),
      fetchReviews({ productCode: params.productId }),
      fetchInquiries({ productCode: params.productId }),
    ]);
    return { product, categories, related, reviews, inquiries };
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { product, categories, related, reviews, inquiries } = Route.useLoaderData();
  const category = product ? categories.find((item) => item.slug === product.cat) : null;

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

      <ProductTabs product={product} reviews={reviews} inquiries={inquiries} />
      <RelatedProducts product={product} items={related} />
    </div>
  );
}
