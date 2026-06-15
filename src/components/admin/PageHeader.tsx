interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export default function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-ink-100 mb-8">
      <div>
        {eyebrow && (
          <p className="text-[11px] uppercase tracking-[0.22em] text-ink-500">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl text-ink-950 mt-2">{title}</h1>
        {description && (
          <p className="text-ink-600 mt-2 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
