import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/catalog";
import { designBanners, homeSections as seedSections } from "@/lib/content";

export const Route = createFileRoute("/admin/design")({
  component: AdminDesignPage,
});

function AdminDesignPage() {
  const [banners, setBanners] = useState(designBanners);
  const [sections, setSections] = useState(seedSections);

  const move = (index, direction) => {
    const next = [...banners];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setBanners(next);
  };

  return (
    <div>
      <AdminPageHeader
        title="디자인 관리"
        description="메인 배너와 홈 화면 구성을 관리합니다."
        crumbs={["디자인 관리"]}
        actions={
          <button
            type="button"
            onClick={() => {
              setBanners((prev) => [
                {
                  id: `db${Date.now()}`,
                  title: "새 배너",
                  position: "메인 상단",
                  period: "2026-12-01 ~ 2026-12-31",
                  visible: true,
                  image: IMAGES.heroFan,
                },
                ...prev,
              ]);
              toast.success("배너를 추가했습니다");
            }}
            className="flex items-center gap-1.5 rounded bg-brand px-4 py-2 text-[11.5px] text-hanji transition hover:bg-crimson"
          >
            <Plus size={12} /> 배너 추가
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded border border-[#E5E8EB] bg-white">
          <h2 className="border-b border-[#F0EEE9] px-4 py-3 text-[12.5px] font-medium text-ink">메인 배너</h2>
          <ul className="divide-y divide-[#F7F6F3]">
            {banners.map((banner, index) => (
              <li key={banner.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="h-14 w-24 shrink-0 overflow-hidden rounded bg-hanji">
                  <Image src={banner.image} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <input
                    value={banner.title}
                    onChange={(event) =>
                      setBanners((prev) =>
                        prev.map((item) => (item.id === banner.id ? { ...item, title: event.target.value } : item))
                      )
                    }
                    className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-[11.5px] text-ink hover:border-[#E5E8EB] focus:border-gilt focus:outline-none"
                  />
                  <p className="mt-0.5 px-1 text-[10px] text-ink-muted">
                    {banner.position} · {banner.period}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => move(index, -1)} aria-label="위로" className="text-ink-muted hover:text-ink">
                    <ArrowUp size={13} />
                  </button>
                  <button type="button" onClick={() => move(index, 1)} aria-label="아래로" className="text-ink-muted hover:text-ink">
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBanners((prev) =>
                        prev.map((item) => (item.id === banner.id ? { ...item, visible: !item.visible } : item))
                      )
                    }
                    aria-label="노출 전환"
                    className="text-ink-muted hover:text-ink"
                  >
                    {banner.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-[#F0EEE9] px-4 py-3 text-[10.5px] text-ink-muted">
            배너 순서는 홈 상단 슬라이더 순서와 동일합니다.
          </div>
        </section>

        <section className="rounded border border-[#E5E8EB] bg-white">
          <h2 className="border-b border-[#F0EEE9] px-4 py-3 text-[12.5px] font-medium text-ink">홈 화면 섹션</h2>
          <ul className="divide-y divide-[#F7F6F3]">
            {sections.map((section) => (
              <li key={section.id} className="flex items-center gap-2 px-4 py-3 text-[11.5px]">
                <span className="text-ink">{section.name}</span>
                <label className="ml-auto flex items-center gap-1.5 text-[10px] text-ink-muted">
                  <input
                    type="checkbox"
                    checked={section.visible}
                    onChange={(event) =>
                      setSections((prev) =>
                        prev.map((item) =>
                          item.id === section.id ? { ...item, visible: event.target.checked } : item
                        )
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#3182F6]"
                  />
                  노출
                </label>
              </li>
            ))}
          </ul>
          <div className="border-t border-[#F0EEE9] p-4">
            <button
              type="button"
              onClick={() => toast.success("홈 화면 구성을 저장했습니다")}
              className="w-full rounded bg-brand py-2.5 text-[11.5px] text-hanji transition hover:bg-crimson"
            >
              구성 저장
            </button>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          { title: "베스트 상품", desc: "판매량 상위 8개 자동 노출", value: "8개" },
          { title: "신상품", desc: "NEW 표시 상품 우선 노출", value: "4개" },
          { title: "추천 상품", desc: "관리자 추천 설정 상품", value: "4개" },
        ].map((card) => (
          <div key={card.title} className="rounded border border-[#E5E8EB] bg-white p-4">
            <p className="text-[11.5px] text-ink">{card.title}</p>
            <p className="mt-1 text-[10.5px] text-ink-muted">{card.desc}</p>
            <p className="mt-2 font-display text-[17px] text-crimson">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}