import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export default function SectionHead({ eyebrow, title, desc, link, linkLabel = "전체보기" }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="mb-1.5 text-[11.5px] font-semibold text-brand">{eyebrow}</p>}
        <h2 className="text-[20px] font-extrabold tracking-[-0.03em] text-ink sm:text-[23px]">{title}</h2>
        {desc && <p className="mt-1.5 text-[12.5px] text-ink-muted">{desc}</p>}
      </div>
      {link && (
        <Link
          to={link}
          className="group flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12px] font-medium text-ink-muted transition hover:bg-hanji-soft hover:text-brand"
        >
          {linkLabel}
          <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}