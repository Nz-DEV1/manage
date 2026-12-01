/** Small flat illustration in theme colours; the only illustration in the app (spec 7.2). */
export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="col-span-full flex flex-col items-center px-4 py-10 text-center">
      <svg viewBox="0 0 180 120" className="mb-4 h-28 w-40" aria-hidden="true">
        <ellipse cx="90" cy="110" rx="66" ry="7" fill="var(--muted)" />
        <rect
          x="42"
          y="24"
          width="96"
          height="78"
          rx="6"
          fill="var(--card)"
          stroke="var(--border)"
          strokeWidth="2"
        />
        <rect x="42" y="24" width="96" height="16" rx="6" fill="var(--accent)" />
        <rect x="56" y="52" width="44" height="6" rx="3" fill="var(--border)" />
        <rect x="56" y="66" width="64" height="6" rx="3" fill="var(--border)" />
        <rect x="56" y="80" width="34" height="6" rx="3" fill="var(--primary)" />
      </svg>
      <p className="font-semibold">{title}</p>
      {children && <p className="text-subtle mt-1 max-w-sm">{children}</p>}
    </div>
  )
}
