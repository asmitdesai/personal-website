interface PageHeaderProps { title: string; subtitle?: string }

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <header data-page-header className="mb-14 max-w-[720px]">
      <h1 className="display text-[clamp(2.25rem,4.3vw,3.75rem)]">{title}</h1>
      {subtitle && <p className="mt-5 text-[1.0625rem] text-fg-2">{subtitle}</p>}
    </header>
  );
}
