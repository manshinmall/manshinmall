import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ProductForm from "@/components/admin/ProductForm";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/admin/products/new")({
  validateSearch: (search) => ({ copy: search.copy }),
  component: ProductNewPage,
});

function ProductNewPage() {
  const navigate = useNavigate();
  const { copy } = Route.useSearch();
  const { adminProducts, setAdminProducts } = useShop();
  const source = copy ? adminProducts.find((product) => product.id === copy) : null;

  const handleSubmit = (payload) => {
    const id = `p${Date.now()}`;
    const product = {
      ...payload,
      id,
      rating: 0,
      reviewCount: 0,
      sold: 0,
      gallery: payload.images?.length ? payload.images : [payload.image],
      newArrival: Boolean(payload.newArrival),
      best: Boolean(payload.best),
      recommended: Boolean(payload.recommended),
    };
    setAdminProducts((prev) => [product, ...prev]);
    toast.success("상품이 등록되었습니다", { description: product.name });
    navigate({ to: "/admin/products" });
  };

  return (
    <div>
      <AdminPageHeader
        title={source ? "상품 복제 등록" : "상품 등록"}
        description="필수 항목을 입력하고 상품을 등록하세요."
        crumbs={["상품 관리", source ? "상품 복제" : "상품 등록"]}
      />
      <ProductForm
        initial={source ? { ...source, code: `${source.code}-C` } : null}
        mode="new"
        onSubmit={handleSubmit}
        onCancel={() => navigate({ to: "/admin/products" })}
      />
    </div>
  );
}