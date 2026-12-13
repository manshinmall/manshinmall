import { Link, createFileRoute } from "@tanstack/react-router";
import TanghwaForm from "@/components/tanghwa/TanghwaForm";
import Breadcrumb from "@/components/shop/Breadcrumb";
import { fetchCatalog } from "@/lib/api/products";
import { pickProducts } from "@/lib/productSort";
import ProductCard from "@/components/shop/ProductCard";

export const Route = createFileRoute("/_shop/tanghwa/print")({
  validateSearch: (search) => ({ product: search.product }),
  head: () => ({ meta: [{ title: "탱화 출력 주문 | 탱화 출력 전문점 만신몰" }] }),
  loader: () => fetchCatalog(),
  component: TanghwaPrintPage,
});

function TanghwaPrintPage() {
  const { products } = Route.useLoaderData();
  const { product } = Route.useSearch();
  const source = products.find((item) => item.id === product) || null;
  const related = pickProducts(products.filter((item) => item.cat === "tanghwa"), "best", 4);

  return (
    <div className="container-page py-8 lg:py-12">
      <Breadcrumb items={[{ label: "탱화", to: "/tanghwa" }, { label: "출력 주문" }]} />
      <div className="mt-6 border-b border-line pb-6">
        <p className="text-[11.5px] font-bold text-brand">PRINT ORDER</p>
        <h1 className="mt-1.5 text-[25px] font-extrabold tracking-[-0.04em] text-ink sm:text-[29px]">탱화 출력 주문</h1>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-ink-muted">
          탱화 출력 전문점 만신몰입니다.
          {source
            ? `${source.name} 그림으로 출력 주문합니다. 원본 파일을 올리거나, 같은 그림을 다른 크기로 주문해 주세요.`
            : "보유하신 탱화 이미지나 PDF를 올려 주세요. 크기와 재질, 마감을 고르면 견적과 일정을 안내해 드립니다."}
        </p>
      </div>

      <div className="mt-8">
        <TanghwaForm kind="print" product={source} />
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11.5px] font-bold text-brand">FINISHED TANGHWA</p>
              <h2 className="mt-1 text-[20px] font-extrabold tracking-[-0.04em] text-ink">바로 구매하는 완성작 탱화</h2>
            </div>
            <Link to="/products" search={{ category: "tanghwa" }} className="shrink-0 text-[12px] font-semibold text-brand hover:underline">
              전체 보기
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
