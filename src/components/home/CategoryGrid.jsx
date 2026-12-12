import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
export default function CategoryGrid({ categories = [] }) {
  if (!categories.length) return null;
  return (
    <section className="container-page pt-8 lg:pt-10">
      <div className="grid grid-cols-4 gap-y-5 sm:grid-cols-6 lg:grid-cols-7">
        {categories.map((category) => (
          <Link
            key={category.slug}
            to="/products"
            search={{ category: category.slug }}
            className="group flex flex-col items-center gap-2"
          >
            <div className="h-14 w-14 overflow-hidden rounded-2xl bg-hanji-soft ring-1 ring-line/70 transition group-hover:ring-brand lg:h-16 lg:w-16">
              <Image
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <span className="text-center text-[11px] leading-tight text-ink-soft transition group-hover:text-brand lg:text-[11.5px]">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}