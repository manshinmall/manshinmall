import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/catalog";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="container-page py-8 lg:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-line bg-white shadow-card lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden min-h-[520px] lg:block">
          <Image src={IMAGES.heroTable} alt="신명당 제구" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2A5B]/90 via-[#0B2A5B]/45 to-[#0B2A5B]/10" />
          <div className="relative flex h-full flex-col justify-end p-8 text-white">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#BBD5FF]">SINMYEONGDANG</p>
            <p className="mt-3 text-[22px] font-extrabold leading-snug tracking-[-0.03em]">
              전통을 지키는 일이
              <br />
              가장 현대적인 일입니다
            </p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-white/70">
              무복과 무구, 제기와 부적 재료까지. 의례의 형식을 그대로 담아 보내드립니다.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10">
          <p className="text-[11.5px] font-bold text-brand">회원 서비스</p>
          <h1 className="mt-1.5 text-[23px] font-extrabold tracking-[-0.03em] text-ink">{title}</h1>
          {subtitle && <p className="mt-1.5 text-[12.5px] text-ink-muted">{subtitle}</p>}
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 border-t border-line pt-5 text-[11.5px] text-ink-muted">{footer}</div>}
          <p className="mt-6 text-[11px] leading-relaxed text-ink-muted">
            본 화면은 데모입니다. 실제 회원 인증이나 결제는 이루어지지 않습니다.{" "}
            <Link to="/" className="font-semibold text-brand underline underline-offset-2">
              쇼핑 계속하기
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}