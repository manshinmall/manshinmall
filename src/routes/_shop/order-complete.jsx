import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { won } from "@/lib/format";
import { fetchOrderByNo } from "@/lib/api/orders";

export const Route = createFileRoute("/_shop/order-complete")({
  validateSearch: (search) => ({ orderNo: search.orderNo }),
  head: () => ({ meta: [{ title: "주문 완료 | 만신몰" }] }),
  loader: ({ deps }) => fetchOrderByNo(deps.orderNo),
  component: OrderCompletePage,
});

function OrderCompletePage() {
  const order = Route.useLoaderData();
  const { orderNo } = Route.useSearch();

  // 비회원 주문은 주문 테이블을 읽을 수 없습니다. 주문번호와 조회 방법만 안내합니다.
  if (!order) {
    return (
      <div className="container-page flex flex-col items-center py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-hanji-soft text-crimson">
          <CheckCircle2 size={30} strokeWidth={1.5} />
        </span>
        <h1 className="mt-5 font-display text-[22px] text-ink">주문이 접수되었습니다</h1>
        {orderNo && (
          <div className="mt-5 border border-line bg-white px-8 py-4">
            <p className="text-[10.5px] tracking-[0.2em] text-ink-muted">주문번호</p>
            <p className="mt-1 font-display text-[19px] tracking-wide text-ink">{orderNo}</p>
          </div>
        )}
        <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-ink-muted">
          비회원 주문은 로그인 화면의 <b>비회원 주문 조회</b>에서 주문번호와 주문 시 입력한 이메일로 확인하실 수
          있습니다.
        </p>
        <div className="mt-6 flex gap-2">
          <Link to="/login" className="border border-ink px-5 py-2.5 text-[12px] text-ink">
            주문 조회
          </Link>
          <Link to="/" className="bg-brand px-5 py-2.5 text-[12px] text-hanji">
            홈으로
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="container-page py-10 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-hanji-soft text-crimson">
            <CheckCircle2 size={30} strokeWidth={1.5} />
          </span>
          <h1 className="mt-5 font-display text-[24px] tracking-[-0.03em] text-ink sm:text-[30px]">
            주문이 완료되었습니다
          </h1>
          <p className="mt-2 text-[12.5px] text-ink-muted">
            의례에 필요한 물건을 한 점씩 확인하여 준비하겠습니다.
          </p>
          <div className="mt-6 border border-line bg-white px-8 py-4">
            <p className="text-[10.5px] tracking-[0.2em] text-ink-muted">주문번호</p>
            <p className="mt-1 font-display text-[19px] tracking-wide text-ink">{order.orderNo}</p>
          </div>
        </div>

        <section className="mt-10 border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="font-display text-[15px] text-ink">주문 상품</h2>
            <span className="text-[11px] text-ink-muted">{order.date}</span>
          </div>
          <ul className="divide-y divide-line">
            {order.items.map((item) => (
              <li key={`${item.productId}-${item.option}`} className="flex items-center gap-4 px-5 py-4">
                <div className="h-16 w-14 shrink-0 overflow-hidden bg-hanji-soft">
                  <Image src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] text-ink">{item.name}</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {item.option} · {item.qty}개
                  </p>
                </div>
                <p className="text-[12.5px] text-ink">{won(item.price * item.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-line px-5 py-4 text-[12px]">
            <div className="flex justify-between">
              <dt className="text-ink-muted">상품 금액</dt>
              <dd className="text-ink">{won(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">배송비</dt>
              <dd className="text-ink">{order.shippingFee === 0 ? "무료" : won(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">할인</dt>
              <dd className="text-crimson">-{won(order.discount)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-2">
              <dt className="text-[12px] text-ink-muted">총 결제 금액</dt>
              <dd className="font-display text-[21px] font-semibold text-crimson">
                {won(subtotal + order.shippingFee - order.discount)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="mt-4 grid gap-4 border border-line bg-white p-5 text-[12px] sm:grid-cols-2">
          <div>
            <p className="text-[10.5px] tracking-[0.16em] text-ink-muted">배송지</p>
            <p className="mt-1.5 text-ink">
              {order.recipient} · {order.phone}
            </p>
            <p className="mt-1 text-ink-muted">{order.address}</p>
            {order.memo && <p className="mt-1 text-ink-muted">요청: {order.memo}</p>}
          </div>
          <div>
            <p className="text-[10.5px] tracking-[0.16em] text-ink-muted">결제 수단</p>
            <p className="mt-1.5 text-ink">{order.payMethod}</p>
            <p className="mt-1 text-ink-muted">입금 확인 후 순차적으로 준비됩니다.</p>
          </div>
        </section>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            to="/mypage/orders/$orderId"
            params={{ orderId: order.id }}
            className="flex h-12 items-center justify-center border border-ink px-7 text-[12.5px] text-ink transition hover:bg-white"
          >
            주문 상세 보기
          </Link>
          <Link
            to="/products"
            className="flex h-12 items-center justify-center bg-brand px-7 text-[12.5px] text-hanji transition hover:bg-crimson"
          >
            계속 쇼핑하기
          </Link>
        </div>
      </div>
    </div>
  );
}