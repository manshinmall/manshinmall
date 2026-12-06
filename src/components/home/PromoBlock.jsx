import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { promoBanners } from "@/lib/catalog";

export default function PromoBlock() {
  return (
    <section className="container-page grid gap-3 py-2 md:grid-cols-2 lg:gap-4">
      {promoBanners.map((promo) => (
        <Link
          key={promo.id}
          to={promo.link}
          className="group relative flex h-[190px] items-end overflow-hidden rounded-3xl sm:h-[210px]"
        >
          <Image
            src={promo.image}
            alt={promo.title.replace("\n", " ")}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2A5B]/85 via-[#0B2A5B]/45 to-transparent" />
          <div className="relative z-10 p-6 text-white">
            <p className="text-[11px] font-bold text-[#BBD5FF]">{promo.eyebrow}</p>
            <h3 className="mt-2 whitespace-pre-line text-[19px] font-extrabold leading-snug tracking-[-0.03em] sm:text-[21px]">
              {promo.title}
            </h3>
            <p className="mt-1.5 text-[12px] text-white/80">{promo.sub}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-[11.5px] font-semibold backdrop-blur">
              자세히 보기
              <ArrowRight size={12} className="transition group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}