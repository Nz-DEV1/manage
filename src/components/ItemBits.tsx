import { CalendarClock } from 'lucide-react'
import { daysLeft, deadlineLabel, isUrgent } from '@/lib/calc'
import { isoCode } from '@/lib/countries'
import { STATUS_META, TYPE_META } from '@/lib/meta'
import type { ItemType, Status } from '@/lib/types'
import { cn } from '@/lib/utils'

const TILE_SIZES = {
  sm: 'size-9 [&_svg]:size-[18px]',
  md: 'size-11 [&_svg]:size-[22px]',
  lg: 'size-16 [&_svg]:size-8',
} as const

export function TypeTile({ type, size = 'md' }: { type: ItemType; size?: keyof typeof TILE_SIZES }) {
  const { icon: Icon, tile } = TYPE_META[type]
  return (
    <span className={cn('tile', tile, TILE_SIZES[size])} aria-hidden="true">
      <Icon />
    </span>
  )
}

export function IsoBadge({ country }: { country?: string }) {
  const code = isoCode(country)
  if (!code) return null
  return (
    <span className="num bg-foreground text-background rounded-sm px-1.5 text-[12px] leading-5 font-semibold">
      {code}
    </span>
  )
}

export function Chip({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'bg-muted inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap [&_svg]:size-3.5',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function CountryChip({ country }: { country?: string }) {
  if (!country) return null
  return (
    <Chip>
      <IsoBadge country={country} />
      <span className="truncate">{country}</span>
    </Chip>
  )
}

export function DeadlineChip({ deadline }: { deadline?: string }) {
  if (!deadline) return null
  const d = daysLeft(deadline)
  return (
    <Chip className={cn(isUrgent(d) && 'chip-urgent font-semibold', d < 0 && 'text-subtle')}>
      <CalendarClock aria-hidden="true" />
      <span className="num">{deadlineLabel(d)}</span>
    </Chip>
  )
}

export function StatusDot({ status, className }: { status: Status; className?: string }) {
  const m = STATUS_META[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px] font-semibold', m.text, className)}>
      <span className={cn('size-2 rounded-full', m.bg)} aria-hidden="true" />
      {status}
    </span>
  )
}

/** Plain horizontal bar. The value is always shown as text next to it. */
export function Bar({
  ratio,
  className,
  barClass = 'bg-primary',
}: {
  ratio: number
  className?: string
  barClass?: string
}) {
  const pct = Math.max(0, Math.min(1, ratio)) * 100
  return (
    <span className={cn('bg-muted block h-2 overflow-hidden rounded-full', className)} aria-hidden="true">
      <span className={cn('block h-full rounded-full', barClass)} style={{ width: `${pct}%` }} />
    </span>
  )
}
