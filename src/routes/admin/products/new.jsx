import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ProductForm from "@/components/admin/ProductForm";
import { createProduct } from "@/lib/api/admin";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/admin/products/new")({
  validateSearch: (search) => ({ copy: search.copy }),
  component: ProductNewPage,
});

function ProductNewPage() {
  const navigate = useNavigate();
  const { copy } = Route.useSearch();
  const { adminProducts, refreshAdminProducts } = useShop();
  const [saving, setSaving] = useState(false);
  const source = copy ? adminProducts.find((product) => product.id === copy) : null;

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      await createProduct({ ...payload, code: payload.code?.trim() });
      await refreshAdminProducts();
      toast.success("상품이 등록되었습니다", { description: payload.name });
      navigate({ to: "/admin/products" });
    } catch (error) {
      toast.error("상품 등록에 실패했습니다", { description: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={source ? "상품 복제 등록" : "상품 등록"}
        description={saving ? "저장 중…" : "필수 항목을 입력하고 상품을 등록하세요."}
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
