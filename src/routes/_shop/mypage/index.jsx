import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Heart, Package, Ticket, Truck, Wallet } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useShop } from "@/lib/shopStore";
import { statusMeta, won } from "@/lib/format";

export const Route = createFileRoute("/_shop/mypage/")({
  component: MyDashboard,
});

function MyDashboard() {
  const { user, orders, wishlist } = useShop();
  const recent = orders.slice(0, 3);
  const shipping = orders.filter((order) => order.status === "shipping").length;

  const cards = [
    { icon: Package, label: "진행 중인 주문", value: `${orders.filter((o) => ["paid", "preparing", "shipping"].includes(o.status)).length}건`, to: "/mypage/orders" },
    { icon: Truck, label: "배송 중", value: `${shipping}건`, to: "/mypage/tracking" },
    { icon: Wallet, label: "보유 적립금", value: won(user?.points || 0), to: "/mypage/points" },
    { icon: Heart, label: "위시리스트", value: `${wishlist.length}개`, to: "/mypage/wishlist" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-brand-pale px-5 py-6">
        <div>
          <p className="text-[18px] font-extrabold tracking-[-0.03em] text-ink">
            {user ? `${user.name} 님, 안녕하세요` : "로그인해 주세요"}
          </p>
          <p className="mt-1.5 text-[12px] text-ink-muted">
            {user
              ? "의례 준비에 필요한 물건을 다시 확인해 보세요."
              : "로그인하면 주문 내역과 적립금을 확인할 수 있습니다."}
          </p>
        </div>
        <Link
          to={user ? "/mypage/profile" : "/login"}
          className="press flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[11.5px] font-semibold text-brand shadow-soft transition hover:bg-brand-light"
        >
          {user ? "회원정보 수정" : "로그인"}
          <ArrowRight size={12} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-2xl border border-line bg-white p-4 transition hover:border-brand/40 hover:shadow-soft"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-light text-brand">
                <Icon size={15} strokeWidth={1.9} />
              </span>
              <p className="mt-3 text-[11px] text-ink-muted">{card.label}</p>
              <p className="mt-0.5 text-[16.5px] font-extrabold tracking-[-0.03em] text-ink">{card.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-[14.5px] font-bold text-ink">최근 주문</h2>
          <Link
            to="/mypage/orders"
            className="flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[11.5px] text-ink-muted transition hover:text-brand"
          >
            전체보기
            <ArrowRight size={11} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-10 text-center text-[12px] text-ink-muted">주문 내역이 없습니다.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((order) => {
              const meta = statusMeta(order.status);
              return (
                <li key={order.id}>
                  <Link
                    to="/mypage/orders/$orderId"
                    params={{ orderId: order.id }}
                    className="flex items-center gap-3.5 px-5 py-4 transition hover:bg-hanji-soft"
                  >
                    <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-hanji-soft">
                      <Image src={order.items[0]?.image || ""} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-ink">
                        {order.items[0]?.name || "상품 정보 없음"}
                        {order.items.length > 1 && ` 외 ${order.items.length - 1}건`}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-ink-muted">
                        {order.date} · {order.orderNo}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${meta.tone}`}>
                      {meta.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Link
          to="/mypage/coupons"
          className="flex items-center justify-between rounded-2xl border border-line bg-white px-5 py-4 text-[12.5px] font-medium text-ink transition hover:border-brand/40"
        >
          <span className="flex items-center gap-2">
            <Ticket size={15} className="text-brand" />
            보유 쿠폰 확인
          </span>
          <ArrowRight size={13} className="text-ink-muted" />
        </Link>
        <Link
          to="/support/inquiries/new"
          className="flex items-center justify-between rounded-2xl border border-line bg-white px-5 py-4 text-[12.5px] font-medium text-ink transition hover:border-brand/40"
        >
          <span className="flex items-center gap-2">
            <Package size={15} className="text-brand" />
            1:1 상품 문의
          </span>
          <ArrowRight size={13} className="text-ink-muted" />
        </Link>
      </div>
    </div>
  );
}