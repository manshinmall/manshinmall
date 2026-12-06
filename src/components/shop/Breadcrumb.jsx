import { Link } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="현재 위치" className="flex items-center gap-1 text-[11.5px] text-ink-muted">
      <Link to="/" className="flex items-center gap-1 rounded-md px-1 py-0.5 transition hover:text-brand">
        <Home size={12} />
        홈
      </Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-1">
          <ChevronRight size={11} className="text-[#C9CED6]" />
          {item.to ? (
            <Link to={item.to} search={item.search} className="rounded-md px-1 py-0.5 transition hover:text-brand">
              {item.label}
            </Link>
          ) : (
            <span className="px-1 py-0.5 font-medium text-ink-soft">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}