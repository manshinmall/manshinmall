import { useState } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { Lock, PenLine, Star } from "lucide-react";
import { Image } from "@/components/ui/image";
import { SHOP } from "@/lib/catalog";
import { won } from "@/lib/format";

const tabs = [
  { id: "info", label: "상품정보" },
  { id: "shipping", label: "배송·교환·반품" },
  { id: "inquiry", label: "상품문의" },
  { id: "review", label: "고객후기" },
];

const shopRoute = getRouteApi("/_shop");

export default function ProductTabs({ product, reviews: productReviews = [], inquiries: productInquiries = [] }) {
  const [active, setActive] = useState("info");
  const settings = shopRoute.useLoaderData().settings || {};
  const shippingFee = settings.shippingFee ?? SHOP.shippingFee;
  const freeShipping = settings.freeShipping ?? SHOP.freeShipping;

  return (
    <section className="mt-14">
      <div className="flex gap-1 overflow-x-auto rounded-xl bg-hanji-soft p-1 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`shrink-0 rounded-lg px-4 py-2.5 text-[12.5px] transition ${
              active === tab.id
                ? "bg-white font-bold text-ink shadow-soft"
                : "font-medium text-ink-muted hover:text-ink"
            }`}
          >
            {tab.label}
            {tab.id === "inquiry" && ` (${productInquiries.length})`}
            {tab.id === "review" && ` (${product.reviews})`}
          </button>
        ))}
      </div>

      <div className="py-7">
        {active === "info" && (
          <div className="max-w-3xl">
            {product.desc.map((paragraph, index) => (
              <p key={index} className="mb-4 text-[13px] leading-[1.9] text-ink-soft">
                {paragraph}
              </p>
            ))}
            <div className="my-7 overflow-hidden rounded-2xl">
              <Image src={product.gallery[1]} alt={`${product.name} 상세 이미지`} className="w-full object-cover" />
            </div>
            <table className="w-full overflow-hidden rounded-xl border border-line text-[12px]">
              <tbody>
                {[
                  ["제조사", product.maker],
                  ["원산지", product.origin],
                  ["상품코드", product.code],
                  ["카테고리", product.cat === "etc" ? "기타" : product.sub || product.catName || ""],
                  ["구성", product.options.map((option) => option.name).join(" · ")],
                  ["배송비", `${won(shippingFee)} (${won(freeShipping)} 이상 무료)`],
                ].map(([label, value]) => (
                  <tr key={label} className="border-b border-line last:border-0">
                    <th className="w-32 bg-hanji-soft px-4 py-3 text-left font-medium text-ink-muted">{label}</th>
                    <td className="px-4 py-3 text-ink-soft">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {active === "shipping" && (
          <div className="max-w-3xl space-y-5 text-[12.5px] leading-[1.9] text-ink-soft">
            <div className="rounded-2xl bg-hanji-soft p-5">
              <h3 className="mb-1.5 text-[14px] font-bold text-ink">배송 안내</h3>
              <p>
                평일 오후 2시 이전 결제 건은 당일 출고됩니다. 제작이 필요한 무복과 신상은 7~14일이
                소요되며, 입고 일정은 문자로 안내드립니다. 배송비는 {won(shippingFee)}이며{" "}
                {won(freeShipping)} 이상 구매 시 무료입니다.
              </p>
            </div>
            <div className="rounded-2xl bg-hanji-soft p-5">
              <h3 className="mb-1.5 text-[14px] font-bold text-ink">교환·반품 안내</h3>
              <p>
                수령 후 7일 이내에 고객센터로 접수해 주세요. 단순 변심의 경우 왕복 배송비가 발생하며,
                주문 제작 상품과 개봉한 소모품은 교환·반품이 제한됩니다. 상품 하자의 경우 배송비는
                만신몰이 부담합니다.
              </p>
            </div>
            <div className="rounded-2xl bg-hanji-soft p-5">
              <h3 className="mb-1.5 text-[14px] font-bold text-ink">의례 일정 상담</h3>
              <p>
                의례 날짜가 정해져 있다면 주문 전에 알려주세요. 제작 일정과 발송 방법을 조정해
                드립니다. 상담 전화 {SHOP.phone} (평일 10:00 - 17:00)
              </p>
            </div>
          </div>
        )}

        {active === "inquiry" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[12px] text-ink-muted">상품에 대해 궁금한 점을 남겨주세요.</p>
              <Link
                to="/support/inquiries/new"
                search={{ product: product.id }}
                className="press flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-[11.5px] font-semibold text-ink-soft transition hover:border-brand hover:text-brand"
              >
                <PenLine size={12} />
                문의 작성
              </Link>
            </div>
            {productInquiries.length === 0 ? (
              <div className="rounded-2xl border border-line py-14 text-center text-[12px] text-ink-muted">
                등록된 상품 문의가 없습니다.
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {productInquiries.map((inquiry) => (
                  <li key={inquiry.id} className="py-5">
                    <div className="flex items-center gap-2 text-[11px] text-ink-muted">
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-semibold ${
                          inquiry.status === "answered"
                            ? "bg-brand-light text-brand-dark"
                            : "bg-hanji-soft text-ink-muted"
                        }`}
                      >
                        {inquiry.status === "answered" ? "답변완료" : "답변대기"}
                      </span>
                      <span>{inquiry.author}</span>
                      <span>{inquiry.date}</span>
                      {inquiry.secret && <Lock size={11} />}
                    </div>
                    <p className="mt-2 text-[13px] font-medium text-ink">{inquiry.title}</p>
                    <p className="mt-1.5 whitespace-pre-line text-[12px] leading-relaxed text-ink-muted">
                      {inquiry.secret ? "비밀글입니다." : inquiry.body}
                    </p>
                    {inquiry.answer && (
                      <div className="mt-3 rounded-xl bg-brand-pale px-4 py-3">
                        <p className="text-[11px] font-bold text-brand">만신몰 답변</p>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-ink-soft">{inquiry.answer}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {active === "review" && (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Star size={15} className="fill-[#FFB020] text-[#FFB020]" />
                <span className="text-[17px] font-extrabold text-ink">{product.rating}</span>
                <span className="text-[12px] text-ink-muted">/ 5.0 · {product.reviews}개 후기</span>
              </div>
              <Link
                to="/support/reviews/new"
                search={{ product: product.id }}
                className="press flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-[11.5px] font-semibold text-ink-soft transition hover:border-brand hover:text-brand"
              >
                <PenLine size={12} />
                후기 작성
              </Link>
            </div>
            {productReviews.length === 0 ? (
              <div className="rounded-2xl border border-line py-14 text-center text-[12px] text-ink-muted">
                아직 등록된 후기가 없습니다. 첫 후기를 남겨주세요.
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {productReviews.map((review) => (
                  <li key={review.id} className="py-5">
                    <div className="flex items-center gap-1 text-[#FFB020]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={11}
                          className={i < review.rating ? "fill-[#FFB020] text-[#FFB020]" : "text-line"}
                        />
                      ))}
                      <span className="ml-2 text-[11px] text-ink-muted">
                        {review.author} · {review.date}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] font-medium text-ink">{review.title}</p>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">{review.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}