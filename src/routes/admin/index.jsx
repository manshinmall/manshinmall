import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Boxes,
  DollarSign,
  Package,
  ShoppingCart,
  Truck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatCard from "@/components/admin/StatCard";
import { Image } from "@/components/ui/image";
import { adminStats, categoryShare, dailyOrders, members, monthlySales, orders } from "@/lib/content";
import { inquiries } from "@/lib/content";
import { statusMeta, won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const pieColors = ["#3182F6", "#7EB3FF", "#1B64DA", "#A8C8F5", "#D6E7FF"];

function AdminDashboard() {
  const { adminProducts } = useShop();
  const recentProducts = adminProducts.slice(0, 4);
  const recentOrders = orders.slice(0, 5);
  const recentMembers = members.slice(0, 4);
  const recentInquiries = inquiries.slice(0, 4);

  return (
    <div>
      <AdminPageHeader
        title="대시보드"
        description="오늘의 운영 현황을 한눈에 확인하세요."
        actions={
          <>
            <Link
              to="/admin/products/new"
              className="rounded bg-brand px-4 py-2 text-[11.5px] text-hanji transition hover:bg-crimson"
            >
              상품 등록
            </Link>
            <Link
              to="/admin/orders"
              className="rounded border border-line bg-white px-4 py-2 text-[11.5px] text-ink-soft transition hover:border-ink"
            >
              주문 관리
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="전체 상품" value={`${adminStats.totalProducts}개`} icon={Package} change="판매중 34 · 품절 4" />
        <StatCard label="전체 회원" value={`${adminStats.totalMembers.toLocaleString("ko-KR")}명`} icon={Users} change={`신규 ${adminStats.newMembers}명`} />
        <StatCard label="오늘 주문" value={`${adminStats.todayOrders}건`} icon={ShoppingCart} change="전일 대비 +12%" />
        <StatCard label="오늘 매출" value={won(adminStats.todayRevenue)} icon={DollarSign} tone="crimson" change="전일 대비 +8%" />
        <StatCard label="이번 달 매출" value={won(adminStats.monthlyRevenue)} icon={DollarSign} tone="gold" change="목표 대비 92%" />
        <StatCard label="배송 준비" value={`${adminStats.pendingShipments}건`} icon={Truck} change="오늘 출고 예정" />
        <StatCard label="신규 회원" value={`${adminStats.newMembers}명`} icon={UserPlus} change="이번 주 68명" />
        <StatCard label="품절 상품" value={`${adminStats.outOfStock}개`} icon={Boxes} tone="crimson" change="재고 확인 필요" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="rounded border border-line bg-white p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[13px] font-medium text-ink">월별 매출 추이</h2>
            <span className="text-[10.5px] text-ink-muted">최근 6개월</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3182F6" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#3182F6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8EB" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#6B7684" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 10, fill: "#6B7684" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value / 10000}만`}
                />
                <Tooltip
                  formatter={(value) => [won(value), "매출"]}
                  contentStyle={{ fontSize: 11, borderRadius: 4, border: "1px solid #E5E8EB" }}
                />
                <Area type="monotone" dataKey="amount" stroke="#3182F6" strokeWidth={2} fill="url(#salesFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded border border-line bg-white p-5">
          <h2 className="mb-4 text-[13px] font-medium text-ink">카테고리별 매출 비중</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryShare} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {categoryShare.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} contentStyle={{ fontSize: 11, borderRadius: 4 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-1.5">
            {categoryShare.map((entry, index) => (
              <li key={entry.name} className="flex items-center gap-1.5 text-[10.5px] text-ink-muted">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: pieColors[index % pieColors.length] }}
                />
                {entry.name} {entry.value}%
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="rounded border border-line bg-white p-5">
          <h2 className="mb-4 text-[13px] font-medium text-ink">요일별 주문</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyOrders} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8EB" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#6B7684" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#6B7684" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [`${value}건`, "주문"]} contentStyle={{ fontSize: 11, borderRadius: 4 }} />
                <Bar dataKey="orders" fill="#7EB3FF" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded border border-line bg-white p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[13px] font-medium text-ink">최근 주문</h2>
            <Link to="/admin/orders" className="text-[10.5px] text-ink-muted hover:text-crimson">
              전체보기
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11.5px]">
              <thead>
                <tr className="border-b border-[#E5E8EB] text-[10.5px] text-ink-muted">
                  <th className="py-2 font-normal">주문번호</th>
                  <th className="py-2 font-normal">주문자</th>
                  <th className="py-2 font-normal">상품</th>
                  <th className="py-2 text-right font-normal">금액</th>
                  <th className="py-2 text-right font-normal">상태</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const total =
                    order.items.reduce((sum, item) => sum + item.price * item.qty, 0) +
                    order.shippingFee -
                    order.discount;
                  const meta = statusMeta(order.status);
                  return (
                    <tr key={order.id} className="border-b border-[#E5E8EB] last:border-0">
                      <td className="py-2.5 text-ink-muted">{order.orderNo}</td>
                      <td className="py-2.5 text-ink">{order.member}</td>
                      <td className="max-w-[160px] truncate py-2.5 text-ink-soft">{order.items[0].name}</td>
                      <td className="py-2.5 text-right text-ink">{won(total)}</td>
                      <td className="py-2.5 text-right">
                        <span className={`inline-block rounded border px-1.5 py-0.5 text-[9.5px] ${meta.tone}`}>
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <section className="rounded border border-line bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[13px] font-medium text-ink">최근 가입 회원</h2>
            <Link to="/admin/members" className="text-[10.5px] text-ink-muted hover:text-crimson">
              전체보기
            </Link>
          </div>
          <ul className="divide-y divide-[#E5E8EB]">
            {recentMembers.map((member) => (
              <li key={member.id} className="flex items-center gap-2.5 py-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-hanji-soft text-[10px] text-ink">
                  {member.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] text-ink">{member.name}</p>
                  <p className="text-[10px] text-ink-muted">{member.joined}</p>
                </div>
                <span className="text-[10px] text-ink-muted">{member.level === "vip" ? "VIP" : member.level === "wholesale" ? "도매" : "일반"}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded border border-line bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[13px] font-medium text-ink">최근 상품 문의</h2>
            <Link to="/admin/boards" className="text-[10.5px] text-ink-muted hover:text-crimson">
              전체보기
            </Link>
          </div>
          <ul className="divide-y divide-[#E5E8EB]">
            {recentInquiries.map((inquiry) => (
              <li key={inquiry.id} className="py-2.5">
                <p className="truncate text-[11.5px] text-ink">{inquiry.title}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-muted">
                  {inquiry.author} · {inquiry.date}
                  <span className={inquiry.status === "answered" ? "text-emerald-600" : "text-crimson"}>
                    {inquiry.status === "answered" ? "답변완료" : "답변대기"}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded border border-line bg-white p-5 md:col-span-2 xl:col-span-1">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[13px] font-medium text-ink">최근 등록 상품</h2>
            <Link to="/admin/products" className="text-[10.5px] text-ink-muted hover:text-crimson">
              전체보기
            </Link>
          </div>
          <ul className="divide-y divide-[#E5E8EB]">
            {recentProducts.map((product) => (
              <li key={product.id} className="flex items-center gap-2.5 py-2.5">
                <div className="h-10 w-9 shrink-0 overflow-hidden rounded bg-hanji-soft">
                  <Image src={product.image} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] text-ink">{product.name}</p>
                  <p className="text-[10px] text-ink-muted">
                    {product.code} · 재고 {product.stock}
                  </p>
                </div>
                <span className="text-[10.5px] text-ink">{won(product.price)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}