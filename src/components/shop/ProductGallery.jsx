import { useState } from "react";
import { Expand, ZoomIn } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function ProductGallery({ product }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setZoom({
      on: true,
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div>
      <div
        className="group relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-[#F7F8FA]"
        onMouseMove={handleMove}
        onMouseLeave={() => setZoom((prev) => ({ ...prev, on: false }))}
      >
        <Image
          src={product.gallery[active]}
          alt={`${product.name} 이미지 ${active + 1}`}
          className="h-full w-full object-cover transition-transform duration-500 ease-out"
          style={{
            transform: zoom.on ? "scale(1.9)" : "scale(1)",
            transformOrigin: `${zoom.x}% ${zoom.y}%`,
          }}
        />
        <div className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-[10.5px] font-medium text-ink-soft backdrop-blur sm:flex">
          <ZoomIn size={12} />
          마우스를 올려 확대
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label="이미지 크게 보기"
              className="press absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-ink shadow-soft backdrop-blur transition hover:text-brand"
            >
              <Expand size={14} />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl border-none bg-white p-3">
            <DialogTitle className="sr-only">{product.name} 이미지 크게 보기</DialogTitle>
            <Image
              src={product.gallery[active]}
              alt={product.name}
              className="max-h-[78vh] w-full rounded-xl object-contain"
              fittingType="fit"
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-3 flex gap-2">
        {product.gallery.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`${index + 1}번 이미지 보기`}
            className={`h-20 w-16 overflow-hidden rounded-xl border-2 bg-white transition sm:h-24 sm:w-20 ${
              active === index ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"
            }`}
          >
            <Image src={image} alt="" className="h-full w-full rounded-[10px] object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}