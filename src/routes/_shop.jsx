import { Outlet, createFileRoute } from "@tanstack/react-router";
import Footer from "@/components/shop/Footer";
import Header from "@/components/shop/Header";
import MobileTabBar from "@/components/shop/MobileTabBar";
import { fetchSettings } from "@/lib/api/content";
import { fetchCategories } from "@/lib/api/products";

export const Route = createFileRoute("/_shop")({
  loader: async () => {
    const [settings, categories] = await Promise.all([fetchSettings(), fetchCategories()]);
    return { settings, categories };
  },
  component: ShopLayout,
});

function ShopLayout() {
  const { settings, categories } = Route.useLoaderData();

  return (
    <div className="flex min-h-screen flex-col bg-hanji">
      <Header settings={settings} categories={categories} />
      <main className="flex-1 pb-16 lg:pb-0">
        <Outlet />
      </main>
      <Footer settings={settings} categories={categories} />
      <MobileTabBar />
    </div>
  );
}
