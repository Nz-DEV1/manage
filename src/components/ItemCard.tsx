import { Link, useLocation } from 'react-router-dom'
import { formatMoney, hasCost, totalPerYear } from '@/lib/calc'
import { TYPE_META } from '@/lib/meta'
import { organisationOf, type Item } from '@/lib/types'
import { Chip, CountryChip, DeadlineChip, StatusDot, TypeTile } from './ItemBits'

export function ItemCard({ item }: { item: Item }) {
  const { pathname } = useLocation()
  const org = organisationOf(item)
  const meta = TYPE_META[item.type]
  return (
    <Link
      to={`/item/${item.id}`}
      state={{ from: pathname }}
      className="bg-card text-card-foreground hover:border-primary focus-visible:border-ring focus-visible:ring-ring/50 flex min-w-0 flex-col gap-3 rounded-xl border p-4 shadow-sm transition-colors outline-none focus-visible:ring-3"
    >
      <div className="flex items-center gap-3">
        <TypeTile type={item.type} />
        <div className="min-w-0">
          <div className="text-subtle text-[13px] font-semibold">
            {meta.label}
            {item.type === 'resource' && item.category ? ` · ${item.category}` : ''}
          </div>
          <h3 className="text-lg leading-snug font-bold break-words">{item.name}</h3>
        </div>
      </div>
      {org && <p className="text-subtle text-[13px]">{org}</p>}
      <div className="flex flex-wrap gap-1.5">
        <CountryChip country={item.country} />
        {item.type !== 'resource' && item.level && <Chip>{item.level}</Chip>}
        {item.type !== 'resource' && <DeadlineChip deadline={item.deadline} />}
      </div>
      {item.type === 'scholarship' && item.covers && (
        <p className="text-subtle line-clamp-2 text-[13px]">{item.covers}</p>
      )}
      {item.type !== 'resource' && (
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed pt-3">
          {item.type === 'program' ? (
            <span className="text-subtle text-[13px]">
              Per year{' '}
              <span className="num text-foreground">
                {hasCost(item) ? formatMoney(totalPerYear(item), item.currency) : 'not set'}
              </span>
            </span>
          ) : (
            <span />
          )}
          <StatusDot status={item.status} />
        </div>
      )}
    </Link>
  )
}
