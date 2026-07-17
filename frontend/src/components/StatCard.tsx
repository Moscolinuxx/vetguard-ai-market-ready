export function StatCard({ title, value, helper, label }: { title: string; value: string | number; helper: string; label?: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-subtext">{title}</p>
          <p className="mt-3 text-3xl font-extrabold text-ink">{value}</p>
          <p className="mt-2 text-sm text-subtext">{helper}</p>
        </div>
        {label ? <span className="rounded-full bg-primarySoft px-3 py-1 text-xs font-bold text-primary">{label}</span> : null}
      </div>
    </div>
  );
}
