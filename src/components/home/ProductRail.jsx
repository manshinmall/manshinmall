import ProductCard from "@/components/shop/ProductCard";
import SectionHead from "@/components/shop/SectionHead";

export default function ProductRail({ eyebrow, title, desc, items, link, ranked = false }) {
  if (!items?.length) return null;
  return (
    <section className="container-page py-9 lg:py-11">
      <SectionHead eyebrow={eyebrow} title={title} desc={desc} link={link} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {items.map((product, i) => (
          <ProductCard key={product.id} product={product} rank={ranked ? i + 1 : undefined} />
        ))}
      </div>
    </section>
  );
}