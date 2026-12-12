import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
export default function HeroSlider({ banners = [] }) {
  const heroBanners = banners;
  const [index, setIndex] = useState(0);
  const total = heroBanners.length;

  useEffect(() => {
    if (!total) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % total), 7000);
    return () => clearInterval(timer);
  }, [total]);

  if (!total) return null;

  const go = (next) => setIndex((next + total) % total);

  return (
    <section className="container-page pt-4 lg:pt-6" aria-label="주요 기획전">
      <div className="overflow-hidden rounded-3xl border border-line bg-brand-pale">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative z-10 flex flex-col justify-center px-6 py-9 sm:px-10 lg:py-14">
            <div className="min-h-[220px] sm:min-h-[200px]">
              {heroBanners.map((banner, i) => (
                <div key={banner.id} className={i === index ? "fade-up block" : "hidden"} aria-hidden={i !== index}>
                  <p className="inline-flex rounded-full bg-white px-3 py-1 text-[11.5px] font-bold text-brand">
                    {banner.eyebrow}
                  </p>
                  <h2 className="mt-3.5 whitespace-pre-line text-[25px] font-extrabold leading-[1.32] tracking-[-0.045em] text-ink sm:text-[32px] lg:text-[38px]">
                    {banner.title}
                  </h2>
                  <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-ink-soft sm:text-[13.5px]">
                    {banner.sub}
                  </p>
                  <Link
                    to={banner.link}
                    className="press mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-[13px] font-bold text-white shadow-blue transition hover:bg-brand-dark"
                  >
                    {banner.cta}
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {heroBanners.map((banner, i) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`${i + 1}번 배너 보기`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === index ? "w-6 bg-brand" : "w-1.5 bg-[#C9D6EA] hover:bg-brand/50"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium text-ink-muted">
                {index + 1} / {total}
              </span>
              <div className="ml-1 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label="이전 배너"
                  className="press flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink-soft transition hover:text-brand"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label="다음 배너"
                  className="press flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink-soft transition hover:text-brand"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="relative h-[210px] overflow-hidden sm:h-[260px] lg:h-auto lg:min-h-[400px]">
            {heroBanners.map((banner, i) => (
              <Image
                key={banner.id}
                src={banner.image}
                alt={banner.title.replace("\n", " ")}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  i === index ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}