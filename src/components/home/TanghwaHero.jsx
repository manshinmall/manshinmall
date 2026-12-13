import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, ClipboardList, FileImage, Printer, ShieldCheck, Truck } from "lucide-react";
import { Image } from "@/components/ui/image";

const STEPS = [
  { icon: FileImage, title: "원본 파일 보내기", desc: "이미지·PDF 업로드" },
  { icon: Printer, title: "크기·재질 고르기", desc: "광목천·비단천·폴리·한지" },
  { icon: ClipboardList, title: "견적 확인", desc: "상태는 마이페이지에서" },
  { icon: Truck, title: "출력·배송", desc: "표구 후 안전 발송" },
];

export default function TanghwaHero() {
  return (
    <section className="container-page pt-4 lg:pt-6" aria-label="탱화 출력 안내">
      <div className="overflow-hidden rounded-3xl border border-line bg-brand-pale">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative z-10 flex flex-col justify-center px-6 py-9 sm:px-10 lg:py-12">
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11.5px] font-bold text-brand">
              <Printer size={12} /> 탱화 출력 전문점 · 만신몰
            </p>
            <h2 className="mt-3.5 text-[26px] font-extrabold leading-[1.3] tracking-[-0.045em] text-ink sm:text-[34px] lg:text-[40px]">
              탱화 출력,
              <br />
              원하는 그림을 원하는 크기로
            </h2>
            <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-ink-soft sm:text-[13.5px]">
              만신몰은 탱화 출력 전문점입니다. 보유하신 탱화 원본을 올려 주시면 광목천·비단천·폴리·한지에 크기·마감에 맞춰 정밀하게 출력해 드립니다. 완성작 구매와 주문제작 상담도 함께 받습니다.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                to="/tanghwa/print"
                className="press inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-[13px] font-bold text-white shadow-blue transition hover:bg-brand-dark"
              >
                탱화 출력 주문하기 <ArrowRight size={15} />
              </Link>
              <Link
                to="/tanghwa/custom"
                className="press inline-flex h-12 items-center rounded-xl border border-brand/30 bg-white px-6 text-[13px] font-bold text-brand transition hover:bg-brand-light"
              >
                주문제작 상담
              </Link>
            </div>
            <ul className="mt-5 space-y-1.5 text-[12px] text-ink-soft">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-brand" /> 이미지·PDF 파일 업로드 (20MB 이하)
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck size={13} className="text-brand" /> 올린 파일은 본인과 관리자만 볼 수 있습니다
              </li>
            </ul>
            <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="rounded-xl bg-white/80 px-3 py-3">
                    <div className="flex items-center justify-between">
                      <Icon size={16} className="text-brand" />
                      <span className="text-[10px] font-bold text-ink-muted">{index + 1}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] font-bold leading-tight text-ink">{step.title}</p>
                    <p className="mt-0.5 text-[10px] leading-tight text-ink-muted">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative h-[300px] overflow-hidden sm:h-[340px] lg:h-auto lg:min-h-[460px]">
            <Image
              src="/images/tanghwa/hero.jpg"
              alt="전통 탱화"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <Link
              to="/products"
              search={{ category: "tanghwa" }}
              className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-white/95 px-4 py-3 shadow-soft backdrop-blur transition hover:bg-white"
            >
              <span>
                <span className="block text-[12px] font-bold text-ink">완성작 탱화 바로 구매</span>
                <span className="mt-0.5 block text-[11px] text-ink-muted">채색을 마친 탱화를 검수 후 발송합니다</span>
              </span>
              <ArrowRight size={16} className="shrink-0 text-brand" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
