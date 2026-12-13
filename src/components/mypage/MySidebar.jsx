import { Link, useLocation } from "@tanstack/react-router";
import { MEMBER_LEVELS } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

const groups = [
  {
    title: "쇼핑 정보",
    items: [
      { label: "마이페이지", to: "/mypage" },
      { label: "주문 내역", to: "/mypage/orders" },
      { label: "탱화 주문 내역", to: "/mypage/tanghwa" },
      { label: "배송 조회", to: "/mypage/tracking" },
      { label: "취소·반품 신청", to: "/mypage/claims" },
      { label: "장바구니", to: "/cart" },
      { label: "위시리스트", to: "/mypage/wishlist" },
    ],
  },
  {
    title: "혜택",
    items: [
      { label: "적립금 내역", to: "/mypage/points" },
      { label: "쿠폰", to: "/mypage/coupons" },
    ],
  },
  {
    title: "활동",
    items: [
      { label: "상품 문의", to: "/mypage/inquiries" },
      { label: "후기 관리", to: "/mypage/reviews" },
    ],
  },
  {
    title: "계정",
    items: [
      { label: "회원정보 수정", to: "/mypage/profile" },
      { label: "비밀번호 변경", to: "/mypage/password" },
      { label: "배송지 관리", to: "/mypage/addresses" },
      { label: "회원 탈퇴", to: "/mypage/withdraw" },
    ],
  },
];

export default function MySidebar() {
  const { pathname } = useLocation();
  const { user } = useShop();

  return (
    <aside>
      <div className="rounded-2xl bg-brand-pale p-5">
        <p className="text-[16px] font-extrabold tracking-[-0.03em] text-ink">
          {user ? user.name : "게스트"} 님
        </p>
        <p className="mt-1 text-[11.5px] text-ink-muted">
          {user ? `${MEMBER_LEVELS[user.level] || "일반회원"} · ${user.email}` : "로그인 후 이용해 주세요"}
        </p>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-[11.5px]">
          <span className="text-ink-muted">보유 적립금</span>
          <span className="font-bold text-brand">
            {user ? `${user.points.toLocaleString("ko-KR")}원` : "-"}
          </span>
        </div>
      </div>

      <nav className="mt-3 rounded-2xl border border-line bg-white p-2">
        {groups.map((group) => (
          <div key={group.title} className="py-1">
            <p className="px-2.5 py-1.5 text-[10.5px] font-semibold text-ink-muted">{group.title}</p>
            <ul>
              {group.items.map((item) => {
                const active = pathname === item.to || (item.to !== "/mypage" && pathname.startsWith(item.to));
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={`block rounded-lg px-2.5 py-2 text-[12.5px] transition ${
                        active
                          ? "bg-brand-light font-bold text-brand-dark"
                          : "text-ink-soft hover:bg-hanji-soft hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}