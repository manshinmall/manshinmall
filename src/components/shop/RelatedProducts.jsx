import { Link } from "@tanstack/react-router";
import { products } from "@/lib/catalog";
import ProductCard from "@/components/shop/ProductCard";
import SectionHead from "@/components/shop/SectionHead";

export default function RelatedProducts({ product }) {
  const related = products
    .filter((item) => item.cat === product.cat && item.id !== product.id)
    .slice(0, 4);
  const fallback = products.filter((item) => item.id !== product.id).slice(0, 4);
  const items = related.length >= 2 ? related : fallback;

  return (
    <section className="mt-12 border-t border-line pt-10">
      <SectionHead eyebrow="함께 보기" title="함께 살펴보면 좋은 상품" link="/products" linkLabel="전체보기" />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
        {items.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
      <div className="mt-9 text-center">
        <Link
          to="/products"
          search={{ category: product.cat }}
          className="press inline-flex rounded-xl border border-line bg-white px-6 py-3 text-[12.5px] font-semibold text-ink-soft transition hover:border-brand hover:text-brand"
        >
          같은 카테고리 더 보기
        </Link>
      </div>
    </section>
  );
}