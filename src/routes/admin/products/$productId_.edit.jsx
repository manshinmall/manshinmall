import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ProductForm from "@/components/admin/ProductForm";
import { updateProduct } from "@/lib/api/admin";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/admin/products/$productId_/edit")({
  component: ProductEditPage,
});

function ProductEditPage() {
  const navigate = useNavigate();
  const { productId } = Route.useParams();
  const { adminProducts, refreshAdminProducts } = useShop();
  const [saving, setSaving] = useState(false);
  const product = adminProducts.find((item) => item.id === productId);

  if (!product) {
    return (
      <div className="rounded border border-[#E5E8EB] bg-white py-20 text-center text-[12px] text-ink-muted">
        상품을 찾을 수 없습니다.
      </div>
    );
  }

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      await updateProduct(productId, payload);
      await refreshAdminProducts();
      toast.success("상품 정보를 수정했습니다");
      navigate({ to: "/admin/products/$productId", params: { productId } });
    } catch (error) {
      toast.error("수정에 실패했습니다", { description: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="상품 수정"
        description={saving ? "저장 중…" : product.name}
        crumbs={["상품 관리", "상품 수정"]}
      />
      <ProductForm
        initial={product}
        mode="edit"
        onSubmit={handleSubmit}
        onCancel={() => navigate({ to: "/admin/products" })}
      />
    </div>
  );
}
