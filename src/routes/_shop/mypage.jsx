import { Outlet, createFileRoute } from "@tanstack/react-router";
import MySidebar from "@/components/mypage/MySidebar";

export const Route = createFileRoute("/_shop/mypage")({
  head: () => ({ meta: [{ title: "마이페이지 | 신명당" }] }),
  component: MyPageLayout,
});

function MyPageLayout() {
  return (
    <div className="container-page py-8 lg:py-12">
      <div className="border-b border-line pb-5">
        <p className="text-[10.5px] tracking-[0.28em] text-crimson">MY ACCOUNT</p>
        <h1 className="mt-2 font-display text-[24px] tracking-[-0.03em] text-ink sm:text-[28px]">
          마이페이지
        </h1>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[236px_1fr] lg:gap-10">
        <MySidebar />
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}