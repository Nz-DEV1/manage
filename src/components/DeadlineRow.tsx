import { format, parseISO } from 'date-fns'
import { Link, useLocation } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { daysLeft, deadlineLabel, isUrgent } from '@/lib/calc'
import { TYPE_META } from '@/lib/meta'
import type { TrackedItem } from '@/lib/types'
import { cn } from '@/lib/utils'

export function DeadlineRow({ item }: { item: TrackedItem & { deadline: string } }) {
  const { pathname } = useLocation()
  const date = parseISO(item.deadline)
  const d = daysLeft(item.deadline)
  return (
    <Link
      to={`/item/${item.id}`}
      state={{ from: pathname }}
      className="hover:bg-muted focus-visible:ring-ring/50 flex items-center gap-3 rounded-lg border-b border-dashed px-1.5 py-2.5 outline-none last:border-b-0 focus-visible:ring-3"
    >
      <span className="bg-muted flex w-13 flex-none flex-col items-center rounded-xl py-1.5 leading-tight">
        <span className="num text-xl">{format(date, 'd')}</span>
        <span className="text-subtle text-[12px]">{format(date, 'MMM')}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{item.name}</span>
        <span className="text-subtle block truncate text-[13px]">
          {TYPE_META[item.type].label}
          {item.country ? ` · ${item.country}` : ''}
        </span>
      </span>
      <Badge
        variant="outline"
        className={cn(
          'num h-6 flex-none px-2.5 text-[13px]',
          isUrgent(d) ? 'chip-urgent' : 'bg-accent text-accent-foreground',
        )}
      >
        {deadlineLabel(d)}
      </Badge>
    </Link>
  )
}
