import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import SupportShell from "@/components/support/SupportShell";
import { Image } from "@/components/ui/image";
import { IMAGES, SHOP } from "@/lib/catalog";

export const Route = createFileRoute("/_shop/support/about")({
  head: () => ({ meta: [{ title: "회사소개 | 만신몰" }] }),
  component: AboutPage,
});

const milestones = [
  { year: "1972", text: "종로 북촌에서 제구 공방으로 시작" },
  { year: "1998", text: "무복 제작실을 열고 장인과 함께 봉제" },
  { year: "2014", text: "부여 주물·안성 유기 공방과 직거래" },
  { year: "2021", text: "도매회원 제도 도입, 전국 제구점과 거래" },
  { year: "2026", text: "온라인 만신몰 개관" },
];

const values = [
  { title: "전통의 형식", desc: "의례의 순서와 쓰임새를 먼저 확인합니다. 화려함보다 정확함을 앞세웁니다." },
  { title: "재료의 정직", desc: "명주, 놋쇠, 닥나무 한지. 값이 싼 대체재로 바꾸지 않습니다." },
  { title: "장인과의 직거래", desc: "중간 유통 없이 공방과 직접 거래해 같은 품질을 오래 유지합니다." },
];

function AboutPage() {
  return (
    <SupportShell
      eyebrow="ABOUT"
      title="만신몰 이야기"
      description="신명을 잇는 제구의 집, 만신몰입니다."
    >
      <div className="relative h-[260px] overflow-hidden sm:h-[340px]">
        <Image src={IMAGES.craft} alt="청동 방울을 살피는 장인의 손" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2A5B]/85 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-hanji">
          <p className="text-[10px] tracking-[0.3em] text-gilt">SINCE 1972</p>
          <p className="mt-2 font-display text-[22px] leading-snug sm:text-[26px]">
            전통을 지키는 일이
            <br />
            가장 현대적인 일입니다
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4 text-[13px] leading-[1.95] text-ink-soft">
          <p>
            만신몰은 1972년 종로 북촌의 작은 제구 공방에서 시작했습니다. 무복 한 벌, 방울 하나를
            만들 때도 의례의 순서와 쓰임새를 먼저 확인했습니다.
          </p>
          <p>
            지금은 부여의 주물 공방, 안성의 유기 공방, 한지 공방과 직접 거래하며 물건을 준비합니다.
            중간 유통을 줄여 같은 품질을 오래 유지하는 것이 만신몰의 방식입니다.
          </p>
          <p>
            무업에 종사하시는 분, 제구점을 운영하시는 분, 개인 기도를 준비하시는 분, 그리고 전통
            예술을 사랑하시는 분까지. 각자의 자리에서 필요한 물건을 정확하게 안내해 드립니다.
          </p>
        </div>
        <div className="border border-line bg-white p-5">
          <p className="text-[10.5px] tracking-[0.22em] text-crimson">STORE INFO</p>
          <dl className="mt-4 space-y-2.5 text-[11.5px]">
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">상호</dt>
              <dd className="text-ink">{SHOP.name}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">대표</dt>
              <dd className="text-ink">{SHOP.ceo}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">주소</dt>
              <dd className="text-ink">{SHOP.address}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">전화</dt>
              <dd className="text-ink">{SHOP.phone}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">이메일</dt>
              <dd className="text-ink">{SHOP.email}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-ink-muted">사업자</dt>
              <dd className="text-ink">{SHOP.businessNo}</dd>
            </div>
          </dl>
          <Link
            to="/support/inquiries/new"
            className="mt-5 flex items-center justify-center gap-1.5 bg-brand py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
          >
            문의하기
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {values.map((value) => (
          <div key={value.title} className="border-t border-ink pt-4">
            <p className="font-display text-[15px] text-ink">{value.title}</p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">{value.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <h2 className="font-display text-[18px] text-ink">연혁</h2>
        <ul className="mt-4 space-y-3 border-l border-line pl-5">
          {milestones.map((milestone) => (
            <li key={milestone.year} className="relative">
              <span className="absolute -left-[23px] top-1.5 h-2 w-2 rounded-full bg-crimson" />
              <span className="font-display text-[13px] text-crimson">{milestone.year}</span>
              <p className="mt-0.5 text-[12px] text-ink-soft">{milestone.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </SupportShell>
  );
}