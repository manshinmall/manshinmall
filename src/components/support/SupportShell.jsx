import SupportNav from "@/components/support/SupportNav";

export default function SupportShell({ eyebrow, title, description, children }) {
  return (
    <div className="container-page py-7 lg:py-10">
      <div className="pb-5">
        <p className="text-[11.5px] font-bold text-brand">{eyebrow}</p>
        <h1 className="mt-1.5 text-[24px] font-extrabold tracking-[-0.04em] text-ink sm:text-[28px]">{title}</h1>
        {description && <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">{description}</p>}
      </div>
      <SupportNav />
      <div className="mt-7">{children}</div>
    </div>
  );
}