export default function StatCard({ label, value, change, icon: Icon, tone = "default" }) {
  const toneClass =
    tone === "crimson"
      ? "text-brand"
      : tone === "gold"
      ? "text-[#12B76A]"
      : "text-ink";
  return (
    <div className="rounded-xl border border-line bg-white p-4 transition hover:shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium text-ink-muted">{label}</p>
        {Icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-light text-brand">
            <Icon size={14} strokeWidth={1.9} />
          </span>
        )}
      </div>
      <p className={`mt-2 text-[20px] font-extrabold tracking-[-0.03em] ${toneClass}`}>{value}</p>
      {change && <p className="mt-1 text-[10.5px] text-ink-muted">{change}</p>}
    </div>
  );
}