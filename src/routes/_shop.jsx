import { Outlet, createFileRoute } from "@tanstack/react-router";
import Footer from "@/components/shop/Footer";
import Header from "@/components/shop/Header";
import MobileTabBar from "@/components/shop/MobileTabBar";

export const Route = createFileRoute("/_shop")({
  component: ShopLayout,
});

function ShopLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-hanji">
      <Header />
      <main className="flex-1 pb-16 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  );
}