import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, PackageCheck, Printer, RotateCcw, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import QuantityStepper from "@/components/shop/QuantityStepper";
import { discountRate, won } from "@/lib/format";
import { SHOP, categoryBySlug } from "@/lib/catalog";
import { useShop } from "@/lib/shopStore";

export default function ProductPurchasePanel({ product }) {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const liked = wishlist.includes(product.id);
  const category = categoryBySlug(product.cat);

  const [selection, setSelection] = useState(() =>
    Object.fromEntries(product.options.map((option) => [option.name, option.values[0].label]))
  );
  const [qty, setQty] = useState(1);

  const extra = useMemo(
    () =>
      product.options.reduce((sum, option) => {
        const chosen = option.values.find((value) => value.label === selection[option.name]);
        return sum + (chosen?.extra || 0);
      }, 0),
    [product.options, selection]
  );

  const unitPrice = product.price + extra;
  const total = unitPrice * qty;
  const rate = discountRate(product.price, product.listPrice);
  const optionLabel = product.options.map((option) => selection[option.name]).join(" / ");

  const handleAdd = () => {
    addToCart(product, { option: optionLabel, qty, price: unitPrice });
    toast.success("장바구니에 담았습니다", { description: `${product.name} · ${qty}개` });
  };

  const handleBuyNow = () => {
    addToCart(product, { option: optionLabel, qty, price: unitPrice });
    navigate({ to: "/checkout" });
  };

  const handleWish = () => {
    toggleWishlist(product.id);
    toast.success(liked ? "위시리스트에서 삭제했습니다" : "위시리스트에 담았습니다");
  };

  return (
    <div>
      <div className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
        <Link to="/products" search={{ category: product.cat }} className="transition hover:text-brand">
          {category?.name}
        </Link>
        <span className="text-line">/</span>
        <span>{product.sub}</span>
      </div>

      <h1 className="mt-2.5 text-[22px] font-extrabold leading-snug tracking-[-0.03em] text-ink sm:text-[27px]">
        {product.name}
      </h1>

      <div className="mt-2 flex flex-wrap items-center gap-2.5 text-[11.5px] text-ink-muted">
        <span className="flex items-center gap-1">
          <Star size={12} className="fill-[#FFB020] text-[#FFB020]" />
          <span className="font-semibold text-ink">{product.rating}</span>({product.reviewCount})
        </span>
        <span className="h-3 w-px bg-line" />
        <span>상품코드 {product.code}</span>
        <span className="h-3 w-px bg-line" />
        <span>누적 판매 {product.sold.toLocaleString("ko-KR")}건</span>
      </div>

      <div className="mt-5 rounded-2xl bg-hanji-soft px-5 py-4">
        <div className="flex items-end gap-2.5">
          <span className="text-[19px] font-extrabold text-brand">{rate}%</span>
          <span className="text-[26px] font-extrabold tracking-[-0.03em] text-ink">{won(product.price)}</span>
        </div>
        <p className="mt-1 text-[12px] text-ink-muted line-through">{won(product.listPrice)}</p>
      </div>

      <p className="mt-5 text-[13px] leading-relaxed text-ink-soft">{product.short}</p>

      <div className="mt-6 space-y-5">
        {product.options.map((option) => (
          <div key={option.name}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-semibold text-ink">{option.name}</span>
              <span className="text-[11px] text-ink-muted">필수 선택</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {option.values.map((value) => {
                const selected = selection[option.name] === value.label;
                return (
                  <button
                    key={value.label}
                    type="button"
                    onClick={() => setSelection((prev) => ({ ...prev, [option.name]: value.label }))}
                    className={`press rounded-xl border px-3.5 py-2.5 text-[12px] transition ${
                      selected
                        ? "border-brand bg-brand-light font-semibold text-brand-dark"
                        : "border-line bg-white text-ink-soft hover:border-brand/40"
                    }`}
                  >
                    {value.label}
                    {value.extra > 0 && (
                      <span className={selected ? "ml-1 text-brand" : "ml-1 text-ink-muted"}>
                        +{won(value.extra)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {product.cat === "tanghwa" && (
        <div className="mt-6 rounded-2xl border border-brand/30 bg-brand-pale px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
            <Printer size={14} className="text-brand" />
            이 그림을 다른 크기로 출력할 수도 있습니다
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">
            완성작은 검수 후 발송하고, 원하는 크기·재질로 출력하려면 출력 주문을 이용해 주세요.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/tanghwa/print"
              search={{ product: product.id }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2.5 text-[11.5px] font-bold text-white transition hover:bg-brand-dark"
            >
              <Printer size={13} /> 이 그림 출력 주문
            </Link>
            <Link
              to="/tanghwa/custom"
              className="inline-flex items-center rounded-lg border border-brand/30 bg-white px-3.5 py-2.5 text-[11.5px] font-bold text-brand transition hover:bg-brand-light"
            >
              주문제작 상담
            </Link>
          </div>
        </div>
      )}

      {product.stock <= 0 ? (
        <p className="mt-5 border border-line bg-hanji-soft px-4 py-3 text-[12px] text-crimson">
          품절된 상품입니다. 입고 알림은 고객센터로 문의해 주세요.
        </p>
      ) : (
        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          <span className="text-[12px] font-semibold text-ink">수량</span>
          <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, product.stock)} />
        </div>
      )}

      <div className="mt-4 flex items-baseline justify-between rounded-2xl bg-brand-pale px-5 py-4">
        <span className="text-[12.5px] font-medium text-ink-soft">총 상품 금액</span>
        <span className="text-[21px] font-extrabold tracking-[-0.03em] text-brand-dark">{won(total)}</span>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={handleWish}
          aria-label="위시리스트"
          className={`press flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border bg-white transition ${
            liked ? "border-brand text-brand" : "border-line text-ink-muted hover:border-brand/40"
          }`}
          style={{ height: "3.25rem", width: "3.25rem" }}
        >
          <Heart size={19} fill={liked ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={handleAdd}
          disabled={product.stock <= 0}
          className="press flex h-13 flex-1 items-center justify-center gap-2 rounded-xl border border-brand/30 bg-white text-[13.5px] font-semibold text-brand transition hover:bg-brand-light disabled:border-line disabled:text-ink-muted"
          style={{ height: "3.25rem" }}
        >
          <ShoppingBag size={16} />
          장바구니
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={product.stock <= 0}
          className="seal-button flex h-13 flex-[1.2] items-center justify-center rounded-xl bg-brand text-[13.5px] font-bold text-white shadow-blue transition hover:bg-brand-dark disabled:bg-line disabled:text-ink-muted disabled:shadow-none"
          style={{ height: "3.25rem" }}
        >
          {product.stock <= 0 ? "품절" : "바로 구매"}
        </button>
      </div>

      <ul className="mt-6 space-y-2.5 rounded-2xl bg-hanji-soft p-4 text-[11.5px] text-ink-soft">
        <li className="flex items-center gap-2">
          <PackageCheck size={14} className="text-brand" />
          평일 오후 2시 이전 결제 시 당일 출고 (제작 상품 제외)
        </li>
        <li className="flex items-center gap-2">
          <RotateCcw size={14} className="text-brand" />
          수령 후 7일 이내 교환·반품 가능
        </li>
      </ul>
    </div>
  );
}