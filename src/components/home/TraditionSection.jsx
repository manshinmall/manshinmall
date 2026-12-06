import { Link } from "@tanstack/react-router";
import { ArrowRight, Hammer, ScrollText, ShieldCheck } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/catalog";

const pillars = [
  {
    icon: ScrollText,
    title: "의례의 순서를 그대로",
    desc: "무복의 겹수와 제기의 구성까지, 전통 의례의 절차에 맞춰 준비합니다. 규모와 지역에 따른 차이도 상담으로 조정합니다.",
  },
  {
    icon: Hammer,
    title: "장인이 직접 만드는 물건",
    desc: "주물 방울, 방짜 유기, 손자수 무복. 공방과 직접 거래해 중간 유통 없이 같은 품질을 유지합니다.",
  },
  {
    icon: ShieldCheck,
    title: "발송 전 한 점씩 검수",
    desc: "소리와 짜임, 봉제 상태를 확인한 뒤 포장합니다. 하자 시 7일 이내 교환·환불이 가능합니다.",
  },
];

export default function TraditionSection() {
  return (
    <section className="container-page py-9 lg:py-12">
      <div className="grid gap-8 rounded-3xl bg-hanji-soft p-5 sm:p-8 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-14 lg:p-10">
        <div className="relative">
          <Image
            src={IMAGES.craft}
            alt="청동 방울을 살피는 장인의 손"
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
          <div className="absolute -bottom-4 -right-2 hidden rounded-2xl bg-brand px-6 py-4 text-white shadow-blue sm:block">
            <p className="text-[26px] font-extrabold leading-none tracking-[-0.04em]">1972</p>
            <p className="mt-1.5 text-[10px] font-semibold tracking-[0.2em] text-white/80">SINCE</p>
          </div>
        </div>
        <div>
          <p className="text-[11.5px] font-bold text-brand">신명당의 기준</p>
          <h2 className="mt-2 text-[24px] font-extrabold leading-[1.38] tracking-[-0.04em] text-ink sm:text-[30px]">
            전통을 지키는 일이
            <br />
            가장 현대적인 일입니다
          </h2>
          <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
            신명당은 의례의 형식을 소홀히 하지 않습니다. 재료와 제작 방식, 쓰임새까지 전통에
            맞춰 확인하고 보내드립니다.
          </p>

          <ul className="mt-6 space-y-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <li key={pillar.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <Icon size={16} strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-ink">{pillar.title}</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">{pillar.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <Link
            to="/support/about"
            className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[12px] font-semibold text-brand shadow-soft transition hover:bg-brand-light"
          >
            신명당 이야기
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}