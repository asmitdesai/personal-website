export function EmptyState({ label = 'Nothing published here yet.', children }: { label?: string; children?: React.ReactNode }) {
  return (
    <div data-empty-state className="flex min-h-[180px] flex-col items-start justify-center gap-3 rounded-lg border border-dashed border-border-hover p-8">
      <p className="text-fg-2">{label}</p>
      {children}
    </div>
  );
}
