import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export default function AdminPageHeader({ title, description, crumbs = [], actions }) {
  return (
    <div className="mb-5">
      <nav className="flex items-center gap-1 text-[10.5px] text-ink-muted">
        <Link to="/admin" className="rounded px-0.5 transition hover:text-brand">
          대시보드
        </Link>
        {crumbs.map((crumb) => (
          <span key={crumb} className="flex items-center gap-1">
            <ChevronRight size={10} className="text-[#C9CED6]" />
            {crumb}
          </span>
        ))}
      </nav>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-extrabold tracking-[-0.03em] text-ink">{title}</h1>
          {description && <p className="mt-1 text-[11.5px] text-ink-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}