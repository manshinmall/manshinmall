import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import ProductCard from "@/components/shop/ProductCard";
import SectionHead from "@/components/shop/SectionHead";
import { pickProducts } from "@/lib/productSort";

const tabSlugs = ["clothing", "fans", "tableware", "decorations", "instruments"];

export default function CategoryTabs({ categories = [], products = [] }) {
  const tabs = categories.filter((category) => tabSlugs.includes(category.slug));
  const [active, setActive] = useState(tabs[0]?.slug || tabSlugs[0]);
  const items = pickProducts(
    products.filter((product) => product.cat === active),
    "best",
    4
  );
  const current = categories.find((category) => category.slug === active);

  if (!tabs.length || !current) return null;

  return (
    <section className="bg-hanji-soft py-9 lg:py-12">
      <div className="container-page">
        <SectionHead
          eyebrow="카테고리"
          title="카테고리별 추천"
          desc="의례에 필요한 것을 카테고리별로 살펴보세요."
          link="/products"
        />
        <div className="mb-6 flex flex-wrap gap-1.5 rounded-xl bg-white p-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActive(tab.slug)}
              className={`rounded-lg px-4 py-2 text-[12.5px] transition ${
                active === tab.slug
                  ? "bg-brand font-bold text-white shadow-blue"
                  : "font-medium text-ink-soft hover:bg-hanji-soft"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
          <Link
            to="/products"
            search={{ category: active }}
            className="group relative hidden h-full min-h-[280px] overflow-hidden rounded-2xl lg:block"
          >
            <Image
              src={current.image}
              alt={current.name}
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2A5B]/85 via-[#0B2A5B]/25 to-transparent" />
            <div className="relative flex h-full flex-col justify-end p-5 text-white">
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-[#BBD5FF]">{current.en}</p>
              <p className="mt-1.5 text-[19px] font-extrabold">{current.name}</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/75">{current.desc}</p>
            </div>
          </Link>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}