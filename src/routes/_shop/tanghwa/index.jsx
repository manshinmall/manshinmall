import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, ClipboardList, FileImage, Printer, ShieldCheck, Truck } from "lucide-react";
import { Image } from "@/components/ui/image";
import Breadcrumb from "@/components/shop/Breadcrumb";
import ProductRail from "@/components/home/ProductRail";
import { fetchCatalog } from "@/lib/api/products";
import { fetchReviews } from "@/lib/api/content";
import { pickProducts } from "@/lib/productSort";

export const Route = createFileRoute("/_shop/tanghwa/")({
  head: () => ({
    meta: [
      { title: "탱화 출력 전문점 | 탱화 출력·주문제작 | 만신몰" },
      {
        name: "description",
        content: "탱화 출력 전문점 만신몰. 원하는 탱화를 원하는 크기로 출력해 드립니다. 완성작 구매와 주문제작 상담까지, 탱화가 만신몰의 주력입니다.",
      },
    ],
  }),
  loader: async () => {
    const [catalog, reviews] = await Promise.all([
      fetchCatalog(),
      fetchReviews({ limit: 3 }),
    ]);
    return { ...catalog, reviews };
  },
  component: TanghwaPage,
});

const STEPS = [
  { icon: FileImage, title: "원본 파일 보내기", desc: "보유하신 탱화 이미지나 PDF를 올려 주세요. 파일이 없으면 원하는 신상·모양을 알려 주셔도 됩니다." },
  { icon: Printer, title: "크기·재질 고르기", desc: "가로·세로 크기(cm), 재질(광목천·비단천·폴리·한지), 마감(족자·액자·스크롤·출력만)을 고릅니다." },
  { icon: ClipboardList, title: "견적 확인", desc: "관리자 확인 후 견적과 진행 일정을 안내합니다. 회원은 마이페이지에서 상태를 볼 수 있습니다." },
  { icon: Truck, title: "출력·배송", desc: "확정 후 출력과 표구를 마쳐 안전하게 발송합니다. 완성작은 주문 후 검수를 거쳐 출고됩니다." },
];

function TanghwaPage() {
  const { products, reviews } = Route.useLoaderData();
  const finished = products.filter((product) => product.cat === "tanghwa");
  const best = pickProducts(finished, "best", 4);
  const tanghwaReviews = reviews.filter((review) => /탱화|출력/.test(review.body || review.title || ""));

  return (
    <div>
      <section className="border-b border-line bg-brand-pale">
        <div className="container-page py-10 lg:py-16">
          <Breadcrumb items={[{ label: "탱화" }]} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-bold text-brand">
                <Printer size={13} /> 탱화 출력 전문점 · 만신몰
              </p>
              <h1 className="mt-4 text-[30px] font-extrabold leading-[1.25] tracking-[-0.045em] text-ink sm:text-[40px]">
                탱화 출력,
                <br />
                원하는 그림을
                <br />
                원하는 크기로
              </h1>
              <p className="mt-4 max-w-lg text-[13.5px] leading-relaxed text-ink-soft">
                만신몰은 탱화 출력 전문점입니다. 보유하신 탱화 원본을 올려 주시면 광목천·비단천·폴리·한지에 크기·마감에 맞춰 정밀하게 출력해 드립니다.
                완성작 탱화 구매와 주문제작 상담도 함께 받습니다.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  to="/tanghwa/print"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-[13px] font-bold text-white shadow-blue transition hover:bg-brand-dark"
                >
                  탱화 출력 주문하기 <ArrowRight size={15} />
                </Link>
                <Link
                  to="/tanghwa/custom"
                  className="inline-flex h-12 items-center rounded-xl border border-brand/30 bg-white px-6 text-[13px] font-bold text-brand transition hover:bg-brand-light"
                >
                  주문제작 상담 신청
                </Link>
              </div>
              <ul className="mt-6 space-y-2 text-[12.5px] text-ink-soft">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-brand" /> 탱화 출력 전문점으로 재질별 색감·해상도를 맞춤 출력합니다
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-brand" /> 이미지·PDF 파일 업로드 (20MB 이하)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-brand" /> 광목천·비단천·폴리·한지 중 선택
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-brand" /> 올린 파일은 본인과 관리자만 볼 수 있습니다
                </li>
              </ul>
            </div>
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
              <Image
                src="/images/tanghwa/hero.jpg"
                alt="전통 탱화"
                className="aspect-[3/4] max-h-[520px] w-full object-cover sm:aspect-[4/3] lg:aspect-[3/4]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <p className="text-[11.5px] font-bold text-brand">HOW IT WORKS</p>
        <h2 className="mt-1.5 text-[22px] font-extrabold tracking-[-0.04em] text-ink sm:text-[26px]">출력 주문 진행 과정</h2>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <Icon size={18} />
                  </span>
                  <span className="text-[12px] font-bold text-ink-muted">{index + 1}</span>
                </div>
                <p className="mt-3 text-[14px] font-bold text-ink">{step.title}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <ProductRail
        eyebrow="완성작 탱화"
        title="바로 구매하는 완성작 탱화"
        desc="채색을 마친 완성작 탱화입니다. 같은 그림을 다른 크기로 출력하고 싶으면 출력 주문을 이용해 주세요."
        items={best}
        link="/products"
        ranked
      />

      <section className="border-y border-line bg-white">
        <div className="container-page grid gap-6 py-12 lg:grid-cols-2 lg:py-16">
          <div className="rounded-3xl bg-hanji-soft p-7">
            <p className="text-[11.5px] font-bold text-brand">CUSTOM</p>
            <h3 className="mt-2 text-[20px] font-extrabold tracking-[-0.03em] text-ink">원하는 탱화를 주문제작으로</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
              모시는 신상, 크기, 재질, 희망 날짜를 알려 주세요. 상담 후 견적을 안내해 드립니다.
              원본 파일이 없어도 도상을 함께 정할 수 있습니다.
            </p>
            <Link
              to="/tanghwa/custom"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-[12.5px] font-bold text-white transition hover:bg-brand-dark"
            >
              주문제작 상담 신청 <ArrowRight size={14} />
            </Link>
          </div>
          <div className="rounded-3xl bg-hanji-soft p-7">
            <p className="text-[11.5px] font-bold text-brand">PRINT</p>
            <h3 className="mt-2 text-[20px] font-extrabold tracking-[-0.03em] text-ink">보유한 원본으로 출력만</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
              사진이나 PDF를 올려 크기와 재질만 고르면 됩니다. 견본 세트로 색감을 먼저 확인할 수도 있습니다.
            </p>
            <Link
              to="/tanghwa/print"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl border border-brand/30 bg-white px-5 text-[12.5px] font-bold text-brand transition hover:bg-brand-light"
            >
              출력 주문하기 <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {tanghwaReviews.length > 0 && (
        <section className="container-page py-12 lg:py-16">
          <p className="text-[11.5px] font-bold text-brand">REVIEWS</p>
          <h2 className="mt-1.5 text-[22px] font-extrabold tracking-[-0.04em] text-ink sm:text-[26px]">탱화 후기</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {tanghwaReviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-line bg-white p-5">
                <p className="text-[12px] font-semibold text-brand">{review.productName}</p>
                <p className="mt-1 text-[13.5px] font-bold text-ink">{review.title || "탱화 후기"}</p>
                <p className="mt-2 line-clamp-4 text-[12.5px] leading-relaxed text-ink-muted">{review.body}</p>
                <p className="mt-3 text-[11px] text-ink-muted">{review.author} · {review.date}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
