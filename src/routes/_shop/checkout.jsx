import { useEffect, useState } from "react";
import { Link, createFileRoute, getRouteApi, useNavigate } from "@tanstack/react-router";
import { AlertCircle, Check, ChevronRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { SHOP } from "@/lib/catalog";
import { createOrder } from "@/lib/api/orders";
import { fetchCatalog } from "@/lib/api/products";
import { fetchMyCoupons } from "@/lib/api/member";
import { won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

const shopRoute = getRouteApi("/_shop");

export const Route = createFileRoute("/_shop/checkout")({
  head: () => ({ meta: [{ title: "주문/결제 | 만신몰" }] }),
  loader: () => fetchCatalog(),
  component: CheckoutPage,
});

const payMethods = [
  { id: "card", label: "신용카드", desc: "모든 카드사 사용 가능" },
  { id: "transfer", label: "계좌이체", desc: "실시간 이체" },
  { id: "deposit", label: "무통장입금", desc: "주문 후 24시간 내 입금" },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, user, removeItems, refreshOrders } = useShop();
  const settings = shopRoute.useLoaderData().settings || {};
  const { products } = Route.useLoaderData();
  const shippingFee = settings.shippingFee ?? SHOP.shippingFee;
  const freeShipping = settings.freeShipping ?? SHOP.freeShipping;
  const stockByCode = new Map(products.map((product) => [product.code, product.stock]));
  const [coupons, setCoupons] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchMyCoupons(user.id)
      .then((list) => setCoupons(list.filter((item) => !item.used)))
      .catch(() => setCoupons([]));
  }, [user]);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    recipient: user?.name || "",
    zip: "",
    address: user?.address || "",
    addressDetail: "",
    memo: "",
    payMethod: "card",
    coupon: "",
    points: "",
    agreeTerms: false,
    agreePrivacy: false,
  });
  const [errors, setErrors] = useState({});

  const subtotal = cart.reduce((sum, line) => sum + line.price * line.qty, 0);
  const shipping = subtotal === 0 || subtotal >= freeShipping ? 0 : shippingFee;
  const coupon = coupons.find((item) => item.id === form.coupon);
  const couponDiscount = coupon && subtotal >= (coupon.minOrder || 0)
    ? coupon.type === "fixed"
      ? coupon.value
      : Math.round((subtotal * coupon.value) / 100)
    : 0;
  const pointDiscount = Math.min(Number(form.points) || 0, user?.points || 0, subtotal - couponDiscount);
  const total = Math.max(0, subtotal + shipping - couponDiscount - pointDiscount);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "주문자 이름을 입력해 주세요.";
    if (!form.phone.trim()) nextErrors.phone = "연락처를 입력해 주세요.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "주문 조회에 쓸 이메일을 정확히 입력해 주세요.";
    }
    if (!form.address.trim()) nextErrors.address = "배송 주소를 입력해 주세요.";
    if (!form.agreeTerms || !form.agreePrivacy) nextErrors.agree = "필수 약관에 동의해 주세요.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("입력하지 않은 항목이 있습니다");
      return;
    }

    // 재고보다 많은 수량은 주문할 수 없습니다.
    const shortage = cart.find((line) => line.qty > (stockByCode.get(line.productId) ?? 0));
    if (shortage) {
      toast.error(`${shortage.name}의 재고가 부족합니다`);
      return;
    }

    setSubmitting(true);
    try {
      const { orderNo } = await createOrder({
        userId: user?.id || null,
        items: cart.map((line) => ({
          productDbId: line.productDbId || null,
          name: line.name,
          image: line.image,
          option: line.option,
          qty: line.qty,
          price: line.price,
        })),
        subtotal,
        shippingFee: shipping,
        discount: couponDiscount + pointDiscount,
        couponId: coupon?.couponId || null,
        couponDiscount,
        pointsUsed: pointDiscount,
        receiverName: form.recipient || form.name,
        receiverPhone: form.phone,
        zipcode: form.zip,
        address1: form.address,
        address2: form.addressDetail,
        memo: form.memo,
        payMethod: payMethods.find((method) => method.id === form.payMethod)?.label || "신용카드",
        buyerEmail: form.email.trim(),
      });

      removeItems(cart.map((line) => line.key));
      refreshOrders();
      toast.success("주문이 접수되었습니다");
      navigate({ to: "/order-complete", search: { orderNo } });
    } catch (error) {
      toast.error("주문을 저장하지 못했습니다", { description: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container-page flex flex-col items-center py-24 text-center">
        <h1 className="font-display text-[22px] text-ink">주문할 상품이 없습니다</h1>
        <p className="mt-2 text-[12.5px] text-ink-muted">장바구니에 상품을 담아 주세요.</p>
        <Link to="/products" className="mt-6 rounded-xl bg-brand px-6 py-3.5 text-[12.5px] font-bold text-white shadow-blue">
          상품 보러 가기
        </Link>
      </div>
    );
  }

  const inputClass = (key) =>
    `h-11 w-full rounded-xl border bg-[#F7F8FA] px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none ${
      errors[key] ? "border-error" : "border-line"
    }`;

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="border-b border-line pb-5">
        <div className="flex items-center gap-1.5 text-[11.5px]">
          <span className="rounded-full bg-hanji-soft px-2.5 py-1 font-medium text-ink-muted">장바구니</span>
          <ChevronRight size={11} className="text-[#C9CED6]" />
          <span className="rounded-full bg-brand px-2.5 py-1 font-bold text-white">주문/결제</span>
          <ChevronRight size={11} className="text-[#C9CED6]" />
          <span className="rounded-full bg-hanji-soft px-2.5 py-1 font-medium text-ink-muted">주문완료</span>
        </div>
        <h1 className="mt-3 text-[23px] font-extrabold tracking-[-0.04em] text-ink sm:text-[26px]">주문 / 결제</h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div className="space-y-8">
          <section className="rounded-2xl border border-line bg-white">
            <h2 className="border-b border-line px-5 py-4 text-[14.5px] font-bold text-ink">
              주문 상품 <span className="text-[11.5px] text-ink-muted">({cart.length}종)</span>
            </h2>
            <ul className="divide-y divide-line">
              {cart.map((line) => (
                <li key={line.key} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-16 w-14 shrink-0 overflow-hidden bg-hanji-soft">
                    <Image src={line.image} alt={line.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] text-ink">{line.name}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {line.option} · {line.qty}개
                    </p>
                  </div>
                  <p className="text-[12.5px] text-ink">{won(line.price * line.qty)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-line bg-white">
            <h2 className="border-b border-line px-5 py-4 text-[14.5px] font-bold text-ink">
              주문자 정보
            </h2>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="name">
                  주문자 이름 *
                </label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  className={inputClass("name")}
                  placeholder="이름"
                />
                {errors.name && <p className="mt-1 text-[10.5px] text-error">{errors.name}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="phone">
                  연락처 *
                </label>
                <input
                  id="phone"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  className={inputClass("phone")}
                  placeholder="010-0000-0000"
                />
                {errors.phone && <p className="mt-1 text-[10.5px] text-error">{errors.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="email">
                  이메일
                </label>
                <input
                  id="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  className={inputClass("email")}
                  placeholder="주문 내역을 받을 이메일"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white">
            <h2 className="border-b border-line px-5 py-4 text-[14.5px] font-bold text-ink">
              배송지 정보
            </h2>
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="recipient">
                    받는 분
                  </label>
                  <input
                    id="recipient"
                    value={form.recipient}
                    onChange={(event) => update("recipient", event.target.value)}
                    className={inputClass("recipient")}
                    placeholder="받는 분 이름"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="zip">
                    우편번호
                  </label>
                  <input
                    id="zip"
                    value={form.zip}
                    onChange={(event) => update("zip", event.target.value)}
                    className={inputClass("zip")}
                    placeholder="00000"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="address">
                  주소 *
                </label>
                <input
                  id="address"
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  className={inputClass("address")}
                  placeholder="도로명 주소"
                />
                {errors.address && <p className="mt-1 text-[10.5px] text-error">{errors.address}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="addressDetail">
                  상세 주소
                </label>
                <input
                  id="addressDetail"
                  value={form.addressDetail}
                  onChange={(event) => update("addressDetail", event.target.value)}
                  className={inputClass("addressDetail")}
                  placeholder="동, 호수"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] text-ink-muted" htmlFor="memo">
                  배송 요청사항
                </label>
                <input
                  id="memo"
                  value={form.memo}
                  onChange={(event) => update("memo", event.target.value)}
                  className={inputClass("memo")}
                  placeholder="예: 문 앞에 놓아주세요"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white">
            <h2 className="border-b border-line px-5 py-4 text-[14.5px] font-bold text-ink">
              결제 수단
            </h2>
            <div className="space-y-2 p-5">
              {payMethods.map((method) => (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 transition ${
                    form.payMethod === method.id ? "border-brand bg-brand-light" : "border-line hover:border-brand/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payMethod"
                    checked={form.payMethod === method.id}
                    onChange={() => update("payMethod", method.id)}
                    className="h-4 w-4 accent-[#3182F6]"
                  />
                  <span className="text-[12.5px] text-ink">{method.label}</span>
                  <span className="text-[11px] text-ink-muted">{method.desc}</span>
                </label>
              ))}
              <p className="flex items-center gap-1.5 pt-2 text-[10.5px] text-ink-muted">
                <Lock size={11} />
                카드 결제 연동 전이라, 접수된 주문은 관리자 확인 후 처리됩니다.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white">
            <h2 className="border-b border-line px-5 py-4 text-[14.5px] font-bold text-ink">
              약관 동의
            </h2>
            <div className="space-y-2.5 p-5 text-[12px]">
              <label className="flex items-center gap-2 font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.agreeTerms && form.agreePrivacy}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      agreeTerms: event.target.checked,
                      agreePrivacy: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#3182F6]"
                />
                전체 동의
              </label>
              <div className="space-y-2 border-t border-line pt-2.5 text-[11.5px] text-ink-soft">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.agreeTerms}
                    onChange={(event) => update("agreeTerms", event.target.checked)}
                    className="h-4 w-4 accent-[#3182F6]"
                  />
                  [필수] 이용약관 동의
                  <Link to="/support/terms" className="ml-auto text-[10.5px] text-ink-muted underline">
                    보기
                  </Link>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.agreePrivacy}
                    onChange={(event) => update("agreePrivacy", event.target.checked)}
                    className="h-4 w-4 accent-[#3182F6]"
                  />
                  [필수] 개인정보 수집·이용 동의
                  <Link to="/support/privacy" className="ml-auto text-[10.5px] text-ink-muted underline">
                    보기
                  </Link>
                </label>
              </div>
              {errors.agree && (
                <p className="flex items-center gap-1 text-[10.5px] text-error">
                  <AlertCircle size={11} />
                  {errors.agree}
                </p>
              )}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-white p-6 shadow-soft lg:sticky lg:top-40">
          <h2 className="text-[15.5px] font-bold text-ink">결제 정보</h2>
          <dl className="mt-5 space-y-3 text-[12.5px]">
            <div className="flex justify-between">
              <dt className="text-ink-muted">상품 금액</dt>
              <dd className="text-ink">{won(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">배송비</dt>
              <dd className="text-ink">{shipping === 0 ? "무료" : won(shipping)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">쿠폰 할인</dt>
              <dd className="text-crimson">-{won(couponDiscount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">적립금 사용</dt>
              <dd className="text-crimson">-{won(pointDiscount)}</dd>
            </div>
          </dl>

          <div className="mt-4 space-y-2 border-t border-line pt-4">
            <select
              value={form.coupon}
              onChange={(event) => update("coupon", event.target.value)}
              aria-label="쿠폰 선택"
              className="h-10 w-full border border-line bg-white px-3 text-[11.5px] text-ink-soft focus:border-brand focus:outline-none"
            >
              <option value="">쿠폰 선택</option>
              {coupons
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.type === "fixed" ? won(item.value) : `${item.value}%`})
                  </option>
                ))}
            </select>
            <div className="flex items-center gap-2">
              <input
                value={form.points}
                onChange={(event) => update("points", event.target.value.replace(/[^0-9]/g, ""))}
                placeholder="적립금 사용"
                aria-label="적립금 사용"
                className="h-10 w-full border border-line bg-white px-3 text-[11.5px] focus:border-brand focus:outline-none"
              />
              <span className="shrink-0 text-[10.5px] text-ink-muted">
                보유 {won(user?.points || 0)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-[12px] text-ink-muted">총 결제 금액</span>
            <span className="text-[23px] font-extrabold tracking-[-0.03em] text-brand">{won(total)}</span>
          </div>

          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="seal-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-4 text-[13.5px] font-bold text-white shadow-blue transition hover:bg-brand-dark disabled:opacity-60"
          >
            <Check size={15} />
            {submitting ? "주문 저장 중…" : `${won(total)} 결제하기`}
          </button>
          <p className="mt-3 text-center text-[10.5px] leading-relaxed text-ink-muted">
            주문 내용과 배송 정보를 다시 확인해 주세요.
          </p>
        </aside>
      </div>
    </div>
  );
}