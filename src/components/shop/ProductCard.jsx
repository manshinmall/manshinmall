import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { discountRate, won } from "@/lib/format";
import { useShop } from "@/lib/shopStore";

export default function ProductCard({ product, rank }) {
  const { wishlist, toggleWishlist, addToCart } = useShop();
  const liked = wishlist.includes(product.id);
  const rate = discountRate(product.price, product.listPrice);

  const handleWish = () => {
    toggleWishlist(product.id);
    toast.success(liked ? "위시리스트에서 삭제했습니다" : "위시리스트에 담았습니다");
  };

  const handleQuickAdd = () => {
    addToCart(product, { qty: 1 });
    toast.success("장바구니에 담았습니다", { description: product.name });
  };

  return (
    <div className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-2xl bg-[#F7F8FA]">
        <Link
          to="/products/$productId"
          params={{ productId: product.id }}
          className="block aspect-[4/5] w-full"
          aria-label={product.name}
        >
          <Image
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {product.best && (
            <span className="rounded-md bg-brand px-2 py-1 text-[9.5px] font-bold tracking-wide text-white">BEST</span>
          )}
          {product.newArrival && (
            <span className="rounded-md bg-white px-2 py-1 text-[9.5px] font-bold tracking-wide text-brand shadow-soft">
              NEW
            </span>
          )}
          {typeof rank === "number" && (
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/95 text-[11px] font-bold text-brand shadow-soft">
              {rank}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWish}
          aria-label={liked ? "위시리스트에서 삭제" : "위시리스트에 담기"}
          className={`press absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-soft transition ${
            liked ? "text-brand" : "text-ink-muted hover:text-ink"
          }`}
        >
          <Heart size={15} fill={liked ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute inset-x-2.5 bottom-2.5 hidden h-9 items-center justify-center gap-1.5 rounded-xl bg-brand text-[11.5px] font-semibold text-white shadow-blue transition hover:bg-brand-dark sm:flex sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        >
          <ShoppingBag size={13} />
          장바구니 담기
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <p className="text-[11px] text-ink-muted">{product.sub}</p>
        <Link
          to="/products/$productId"
          params={{ productId: product.id }}
          className="mt-1 line-clamp-2 text-[13.5px] font-medium leading-[1.45] text-ink transition hover:text-brand"
        >
          {product.name}
        </Link>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-[13.5px] font-bold text-crimson">{rate}%</span>
          <span className="text-[15px] font-bold tracking-[-0.02em] text-ink">{won(product.price)}</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <span className="text-[11.5px] text-ink-muted line-through">{won(product.listPrice)}</span>
          <span className="flex items-center gap-0.5 text-[11px] text-ink-muted">
            <Star size={10} className="fill-[#FFB020] text-[#FFB020]" />
            {product.rating} ({product.reviewCount})
          </span>
        </div>
      </div>
    </div>
  );
}