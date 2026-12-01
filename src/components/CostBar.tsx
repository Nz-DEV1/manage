import { formatMoney } from '@/lib/calc'

/** Tuition vs living split for one program's yearly budget. */
export function CostBar({
  tuition,
  living,
  currency,
}: {
  tuition: number
  living: number
  currency?: string
}) {
  const total = tuition + living
  const t = total > 0 ? (tuition / total) * 100 : 0
  const l = total > 0 ? (living / total) * 100 : 0
  return (
    <div
      className="bg-muted my-4 flex h-3 overflow-hidden rounded-full"
      role="img"
      aria-label={`Tuition ${formatMoney(tuition, currency)}, living ${formatMoney(living, currency)} per year`}
    >
      <span className="bg-primary h-full" style={{ width: `${t}%` }} />
      <span className="bg-chart-3 h-full" style={{ width: `${l}%` }} />
    </div>
  )
}
