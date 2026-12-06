import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { customerTypes } from "@/lib/content";
import SectionHead from "@/components/shop/SectionHead";

export default function CustomerTypeSection() {
  return (
    <section className="container-page py-9 lg:py-12">
      <SectionHead
        eyebrow="고객 안내"
        title="고객에 맞춘 안내"
        desc="무업에 종사하시는 분부터 개인 기도를 준비하시는 분까지."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {customerTypes.map((type, index) => (
          <Link
            key={type.id}
            to={type.link}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-5 transition hover:border-brand/40 hover:shadow-card"
          >
            <div>
              <span className="text-[12px] font-bold text-brand">0{index + 1}</span>
              <h3 className="mt-2 text-[14.5px] font-bold leading-snug text-ink">{type.title}</h3>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">{type.desc}</p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-brand">
              {type.cta}
              <ArrowRight size={12} className="transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}