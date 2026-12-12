import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Image } from "@/components/ui/image";
import { won } from "@/lib/format";
import { deleteProducts } from "@/lib/api/admin";
import { useShop } from "@/lib/shopStore";

export const Route = createFileRoute("/admin/products/$productId")({
  component: AdminProductDetail,
});

function AdminProductDetail() {
  const navigate = useNavigate();
  const { productId } = Route.useParams();
  const { adminProducts, refreshAdminProducts } = useShop();
  const product = adminProducts.find((item) => item.id === productId);

  if (!product) {
    return (
      <div className="rounded border border-[#E5E8EB] bg-white py-20 text-center text-[12px] text-ink-muted">
        상품을 찾을 수 없습니다.
      </div>
    );
  }

  const rows = [
    ["상품코드", product.code],
    ["카테고리", product.sub || product.catName],
    ["제조사", product.maker || "-"],
    ["원산지", product.origin || "-"],
    ["정상가", won(product.listPrice)],
    ["판매가", won(product.price)],
    ["재고", `${product.stock}개`],
    ["누적 판매", `${product.sold || 0}건`],
  ];

  return (
    <div>
      <AdminPageHeader
        title="상품 상세"
        description={product.name}
        crumbs={["상품 관리", "상품 상세"]}
        actions={
          <>
            <Link
              to="/admin/products/new"
              search={{ copy: product.id }}
              className="flex items-center gap-1.5 rounded border border-[#E5E8EB] bg-white px-3.5 py-2 text-[11.5px] text-ink-soft hover:border-ink"
            >
              <Copy size={12} /> 복제
            </Link>
            <Link
              to="/admin/products/$productId/edit"
              params={{ productId: product.id }}
              className="flex items-center gap-1.5 rounded border border-[#E5E8EB] bg-white px-3.5 py-2 text-[11.5px] text-ink-soft hover:border-ink"
            >
              <Pencil size={12} /> 수정
            </Link>
            <button
              type="button"
              onClick={async () => {
                try {
                  await deleteProducts([product.id]);
                  await refreshAdminProducts();
                  toast.success("상품을 삭제했습니다");
                  navigate({ to: "/admin/products" });
                } catch (error) {
                  toast.error("삭제에 실패했습니다", { description: error.message });
                }
              }}
              className="flex items-center gap-1.5 rounded border border-[#E5E8EB] bg-white px-3.5 py-2 text-[11.5px] text-ink-soft hover:border-crimson hover:text-crimson"
            >
              <Trash2 size={12} /> 삭제
            </button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="rounded border border-[#E5E8EB] bg-white p-4">
          <div className="aspect-[4/5] overflow-hidden rounded bg-hanji">
            <Image src={product.image} alt={product.name} className="h-full w-full object-cover" />
          </div>
          <div className="mt-3 flex gap-2">
            {(product.gallery || [product.image]).slice(0, 4).map((image, index) => (
              <div key={index} className="h-14 w-12 overflow-hidden rounded bg-hanji">
                <Image src={image} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded border border-[#E5E8EB] bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              {product.best && <span className="rounded bg-brand px-2 py-0.5 text-[9px] text-gilt">BEST</span>}
              {product.newArrival && <span className="rounded bg-crimson px-2 py-0.5 text-[9px] text-white">NEW</span>}
              <span className="rounded border border-[#E5E8EB] px-2 py-0.5 text-[9.5px] text-ink-muted">
                {product.stock > 0 ? "판매중" : "품절"}
              </span>
            </div>
            <h2 className="mt-3 font-display text-[19px] text-ink">{product.name}</h2>
            <p className="mt-1 text-[11.5px] text-ink-muted">{product.short}</p>
            <p className="mt-3 font-display text-[20px] font-semibold text-crimson">{won(product.price)}</p>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-[#F0EEE9] pt-4 text-[11.5px]">
              {rows.map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <dt className="w-16 shrink-0 text-ink-muted">{label}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded border border-[#E5E8EB] bg-white p-5">
            <h3 className="mb-3 text-[12.5px] font-medium text-ink">옵션 구성</h3>
            {product.options?.length ? (
              <ul className="space-y-2 text-[11.5px]">
                {product.options.map((option) => (
                  <li key={option.name} className="flex flex-wrap gap-1.5">
                    <span className="w-16 shrink-0 text-ink-muted">{option.name}</span>
                    {option.values.map((value) => (
                      <span key={value.label} className="rounded border border-[#E5E8EB] px-2 py-0.5 text-ink-soft">
                        {value.label}
                        {value.extra > 0 && ` (+${won(value.extra)})`}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11.5px] text-ink-muted">옵션이 없는 상품입니다.</p>
            )}
          </div>

          <div className="rounded border border-[#E5E8EB] bg-white p-5">
            <h3 className="mb-3 text-[12.5px] font-medium text-ink">상품 설명</h3>
            <div className="space-y-2 text-[11.5px] leading-relaxed text-ink-soft">
              {(product.desc || []).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}