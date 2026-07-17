import Link from 'next/link';
export function EmptyState({ title, text, actionLabel, actionHref }: { title: string; text: string; actionLabel?: string; actionHref?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center">
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-subtext">{text}</p>
      {actionLabel && actionHref ? <Link href={actionHref} className="btn-primary mt-5">{actionLabel}</Link> : null}
    </div>
  );
}
