import { BadgeCheck, PackageCheck, RotateCcw } from "lucide-react";

const benefits = [
  { icon: PackageCheck, title: "평일 오후 2시 이전 당일 출고", desc: "제작 상품은 상담한 일정에 맞춰 발송" },
  { icon: BadgeCheck, title: "장인 직거래 상품", desc: "공방에서 직접 받아 검수 후 발송" },
  { icon: RotateCcw, title: "7일 이내 교환·반품", desc: "상품 하자는 만신몰이 배송비 부담" },
];

export default function BenefitStrip() {
  return (
    <section className="container-page pt-7">
      <ul className="grid gap-2 sm:grid-cols-3">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <li key={benefit.title} className="flex items-center gap-3 rounded-2xl bg-hanji-soft px-4 py-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                <Icon size={16} strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-[12.5px] font-bold text-ink">{benefit.title}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">{benefit.desc}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}