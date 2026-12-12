import { Link, createFileRoute } from "@tanstack/react-router";
import ProductCard from "@/components/shop/ProductCard";
import { fetchCatalog } from "@/lib/api/products";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/_shop/mypage/wishlist")({
  loader: () => fetchCatalog(),
  component: WishlistPage,
});

function WishlistPage() {
  const { products } = Route.useLoaderData();
  const { wishlist } = useShop();
  const items = products.filter((product) => wishlist.includes(product.id));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between border-b border-line pb-4">
        <h2 className="font-display text-[16px] text-ink">위시리스트</h2>
        <p className="text-[11.5px] text-ink-muted">총 {items.length}개</p>
      </div>

      {items.length === 0 ? (
        <div className="border border-line bg-white py-20 text-center">
          <p className="font-display text-[16px] text-ink">담아둔 상품이 없습니다</p>
          <p className="mt-2 text-[12px] text-ink-muted">마음에 드는 제구를 담아두고 비교해 보세요.</p>
          <Link to="/products" className="mt-5 inline-block bg-brand px-6 py-2.5 text-[12px] text-hanji">
            상품 둘러보기
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
