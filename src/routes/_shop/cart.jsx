import { useState } from "react";
import { Link, createFileRoute, getRouteApi, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import QuantityStepper from "@/components/shop/QuantityStepper";
import { SHOP } from "@/lib/catalog";
import { fetchCatalog } from "@/lib/api/products";
import { won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

const shopRoute = getRouteApi("/_shop");

export const Route = createFileRoute("/_shop/cart")({
  head: () => ({ meta: [{ title: "장바구니 | 만신몰" }] }),
  loader: () => fetchCatalog(),
  component: CartPage,
});

function CartPage() {
  const navigate = useNavigate();
  const { cart, setQty, removeItem, removeItems } = useShop();
  const [excluded, setExcluded] = useState([]);
  const settings = shopRoute.useLoaderData().settings || {};
  const { products } = Route.useLoaderData();
  const stockByCode = new Map(products.map((product) => [product.code, product.stock]));
  const stockOf = (line) => stockByCode.get(line.productId) ?? 0;

  const selectedLines = cart.filter((line) => !excluded.includes(line.key));
  const selectedTotal = selectedLines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const shippingFee = settings.shippingFee ?? SHOP.shippingFee;
  const freeShipping = settings.freeShipping ?? SHOP.freeShipping;
  const shipping = selectedTotal === 0 || selectedTotal >= freeShipping ? 0 : shippingFee;
  const allSelected = cart.length > 0 && excluded.length === 0;

  const toggle = (key) => {
    setExcluded((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
  };

  const removeSelected = () => {
    removeItems(selectedLines.map((line) => line.key));
    setExcluded([]);
  };

  if (cart.length === 0) {
    return (
      <div className="container-page flex flex-col items-center py-24 text-center lg:py-32">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-white text-ink-muted">
          <ShoppingBag size={24} strokeWidth={1.4} />
        </span>
        <h1 className="mt-6 text-[20px] font-extrabold tracking-[-0.03em] text-ink">장바구니가 비어 있습니다</h1>
        <p className="mt-2 text-[12.5px] text-ink-muted">의례에 필요한 물건을 둘러보세요.</p>
        <Link
          to="/products"
          className="mt-7 rounded-xl bg-brand px-7 py-3.5 text-[12.5px] font-bold text-white shadow-blue transition hover:bg-brand-dark"
        >
          상품 보러 가기
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex items-end justify-between border-b border-line pb-5">
        <h1 className="text-[23px] font-extrabold tracking-[-0.04em] text-ink sm:text-[26px]">장바구니</h1>
        <p className="text-[11.5px] text-ink-muted">전체 {cart.length}종</p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="hidden items-center gap-4 border-b border-line pb-3 text-[11px] text-ink-muted sm:flex">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => setExcluded(allSelected ? cart.map((line) => line.key) : [])}
                className="h-4 w-4 accent-[#3182F6]"
              />
              전체선택
            </label>
            <span className="ml-4 flex-1">상품정보</span>
            <span className="w-24 text-center">수량</span>
            <span className="w-24 text-right">상품금액</span>
            <span className="w-8" />
          </div>

          <ul className="divide-y divide-line">
            {cart.map((line) => {
              const checked = !excluded.includes(line.key);
              return (
                <li key={line.key} className="flex gap-4 py-5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(line.key)}
                    aria-label={`${line.name} 선택`}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#3182F6]"
                  />
                  <Link
                    to="/products/$productId"
                    params={{ productId: line.productId }}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-hanji-soft"
                  >
                    <Image src={line.image} alt={line.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <Link
                        to="/products/$productId"
                        params={{ productId: line.productId }}
                        className="line-clamp-2 font-display text-[13.5px] text-ink transition hover:text-crimson"
                      >
                        {line.name}
                      </Link>
                      <p className="mt-1 text-[11px] text-ink-muted">{line.option}</p>
                      {stockOf(line) <= 0 && (
                        <p className="mt-1 text-[11px] font-medium text-crimson">품절 · 주문할 수 없습니다</p>
                      )}
                      <p className="mt-1 text-[12px] text-ink-soft">{won(line.price)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <QuantityStepper
                        value={line.qty}
                        onChange={(qty) => setQty(line.key, Math.min(qty, Math.max(1, stockOf(line))))}
                        max={Math.max(1, stockOf(line))}
                        size="sm"
                      />
                      <span className="w-24 text-right text-[13px] font-medium text-ink">
                        {won(line.price * line.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(line.key)}
                        aria-label={`${line.name} 삭제`}
                        className="flex h-8 w-8 items-center justify-center text-ink-muted transition hover:text-crimson"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
            <button
              type="button"
              onClick={removeSelected}
              disabled={selectedLines.length === 0}
              className="rounded-lg border border-line bg-white px-4 py-2.5 text-[11.5px] font-medium text-ink-soft transition hover:border-brand hover:text-brand disabled:opacity-40"
            >
              선택 상품 삭제
            </button>
            <Link
              to="/products"
              className="flex items-center gap-1.5 text-[11.5px] text-ink-muted transition hover:text-ink"
            >
              계속 쇼핑하기
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-white p-6 shadow-soft lg:sticky lg:top-40">
          <h2 className="text-[15.5px] font-bold text-ink">결제 예정 금액</h2>
          <dl className="mt-5 space-y-3 text-[12.5px]">
            <div className="flex justify-between">
              <dt className="text-ink-muted">상품 합계</dt>
              <dd className="text-ink">{won(selectedTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">배송비</dt>
              <dd className="text-ink">{shipping === 0 ? "무료" : won(shipping)}</dd>
            </div>
          </dl>
          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-[12px] text-ink-muted">총 결제 금액</span>
            <span className="text-[23px] font-extrabold tracking-[-0.03em] text-brand">
              {won(selectedTotal + shipping)}
            </span>
          </div>
          <button
            type="button"
            disabled={selectedLines.length === 0}
            onClick={() => navigate({ to: "/checkout" })}
            className="seal-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-4 text-[13.5px] font-bold text-white shadow-blue transition hover:bg-brand-dark disabled:bg-line disabled:text-ink-muted disabled:shadow-none"
          >
            주문하기
            <ArrowRight size={15} />
          </button>
          <ul className="mt-4 space-y-1 text-[10.5px] leading-relaxed text-ink-muted">
            <li>· 무통장 입금 시 주문자명으로 입금해 주세요.</li>
            <li>· 제작 상품은 입고 일정을 별도로 안내드립니다.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}