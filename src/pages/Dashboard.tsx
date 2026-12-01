import { format } from 'date-fns'
import { Award, BarChart3, Building2, CalendarClock, ExternalLink, Link2, Plus, Send } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DeadlineRow } from '@/components/DeadlineRow'
import { Bar, IsoBadge, TypeTile } from '@/components/ItemBits'
import { PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  cheapestPrograms,
  daysLeft,
  formatMoney,
  isUrgent,
  normalizeUrl,
  upcomingDeadlines,
} from '@/lib/calc'
import { STATUS_META } from '@/lib/meta'
import { SEED_NOTICE } from '@/lib/seed'
import { isTracked, STATUSES, type Program } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useDialogs, useStore } from '@/store/useStore'

function Panel({
  title,
  icon: Icon,
  seeAll,
  children,
  className,
}: {
  title: string
  icon: typeof Award
  seeAll?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Card className={cn('gap-3 px-4 py-4 sm:px-5', className)}>
      <div className="flex items-center gap-2">
        <h2 className="flex flex-1 items-center gap-2 text-[17px] font-bold">
          <Icon className="text-subtle size-5" aria-hidden="true" />
          {title}
        </h2>
        {seeAll && (
          <Link
            to={seeAll}
            className="text-primary focus-visible:ring-ring/50 rounded-sm text-sm font-semibold outline-none hover:underline focus-visible:ring-3"
          >
            See all<span className="sr-only"> {title.toLowerCase()}</span>
          </Link>
        )}
      </div>
      {children}
    </Card>
  )
}

function Stat({
  to,
  tile,
  icon: Icon,
  value,
  label,
  onClick,
}: {
  to: string
  tile: string
  icon: typeof Award
  value: number
  label: string
  onClick?: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="bg-card hover:border-primary focus-visible:ring-ring/50 flex items-center gap-3 rounded-xl border p-4 shadow-sm transition-colors outline-none focus-visible:ring-3"
    >
      <span className={cn('tile size-11 [&_svg]:size-[22px]', tile)} aria-hidden="true">
        <Icon />
      </span>
      <span className="min-w-0">
        <span className="num block text-[26px] leading-tight">{value}</span>
        <span className="text-subtle block text-[13px]">{label}</span>
      </span>
    </Link>
  )
}

const Muted = ({ children }: { children: React.ReactNode }) => (
  <p className="text-subtle py-4 text-center text-sm">{children}</p>
)

export function Dashboard() {
  const { items, setFilters, clearFilters } = useStore()
  const { openCreate } = useDialogs()
  const { pathname } = useLocation()

  const data = useMemo(() => {
    const programs = items.filter((i): i is Program => i.type === 'program')
    const scholarships = items.filter((i) => i.type === 'scholarship')
    const resources = items.filter((i) => i.type === 'resource')
    const tracked = items.filter(isTracked)
    const upcoming = upcomingDeadlines(items)
    return {
      programs,
      scholarships,
      resources,
      tracked,
      upcoming,
      soon: upcoming.filter((i) => isUrgent(daysLeft(i.deadline))).length,
      applied: tracked.filter((i) => i.status === 'Applied' || i.status === 'Accepted').length,
      cheapest: cheapestPrograms(programs, 5),
    }
  }, [items])

  return (
    <>
      <PageHeader title="Dashboard" sub={format(new Date(), 'EEEE d MMMM yyyy')}>
        <Button variant="outline" onClick={() => openCreate('scholarship')}>
          <Plus aria-hidden="true" />
          Scholarship
        </Button>
        <Button onClick={() => openCreate('program')}>
          <Plus aria-hidden="true" />
          Program
        </Button>
      </PageHeader>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          to="/programs"
          tile="tile-program"
          icon={Building2}
          value={data.programs.length}
          label="Programs"
          onClick={clearFilters}
        />
        <Stat
          to="/scholarships"
          tile="tile-scholarship"
          icon={Award}
          value={data.scholarships.length}
          label="Scholarships"
          onClick={clearFilters}
        />
        <Stat
          to="/deadlines"
          tile="tile-urgent"
          icon={CalendarClock}
          value={data.soon}
          label="Deadlines in 30 days"
          onClick={clearFilters}
        />
        <Stat
          to="/programs"
          tile="tile-success"
          icon={Send}
          value={data.applied}
          label="Applied or accepted"
          onClick={() => {
            clearFilters()
            setFilters({ status: 'Applied' })
          }}
        />
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Upcoming deadlines" icon={CalendarClock} seeAll="/deadlines">
          {data.upcoming.length ? (
            <div>
              {data.upcoming.slice(0, 5).map((i) => (
                <DeadlineRow key={i.id} item={i} />
              ))}
            </div>
          ) : (
            <Muted>No upcoming deadlines. Add a date to a program or scholarship.</Muted>
          )}
        </Panel>

        <Panel title="Application progress" icon={BarChart3}>
          <ul className="space-y-1">
            {STATUSES.map((s) => {
              const n = data.tracked.filter((i) => i.status === s).length
              return (
                <li
                  key={s}
                  className="grid grid-cols-[88px_minmax(0,1fr)_28px] items-center gap-3 py-1.5 text-sm"
                >
                  <span>{s}</span>
                  <Progress
                    value={data.tracked.length ? (n / data.tracked.length) * 100 : 0}
                    aria-label={`${s}: ${n} of ${data.tracked.length}`}
                    indicatorClassName={STATUS_META[s].bg}
                  />
                  <span className="num text-right">{n}</span>
                </li>
              )
            })}
          </ul>
          <p className="text-subtle text-[13px]">{data.tracked.length} programs and scholarships tracked</p>
        </Panel>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <Panel title="Programs" icon={Building2} seeAll="/programs">
          {data.cheapest.length ? (
            <>
              <ul>
                {data.cheapest.map(({ program, total, ratio }) => (
                  <li key={program.id}>
                    <Link
                      to={`/item/${program.id}`}
                      state={{ from: pathname }}
                      className="hover:bg-muted focus-visible:ring-ring/50 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 rounded-lg px-1.5 py-2 outline-none focus-visible:ring-3"
                    >
                      <span className="truncate font-semibold">
                        {program.name}
                        {program.country && (
                          <span className="text-subtle ml-1.5 text-[13px] font-normal">
                            {program.country}
                          </span>
                        )}
                      </span>
                      <span className="num">{formatMoney(total, program.currency)}</span>
                      <Bar ratio={ratio} className="col-span-2" />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="text-subtle text-[13px]">
                Total per year = tuition + living per month × 12. Cheapest first; bars only compare programs
                in the same currency.
              </p>
            </>
          ) : (
            <Muted>
              {data.programs.length ? 'Add tuition or living costs to compare programs.' : 'No programs yet.'}
            </Muted>
          )}
        </Panel>

        <Panel title="Scholarships" icon={Award} seeAll="/scholarships">
          {data.scholarships.length ? (
            <ul>
              {data.scholarships.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <Link
                    to={`/item/${s.id}`}
                    state={{ from: pathname }}
                    className="hover:bg-muted focus-visible:ring-ring/50 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border-b border-dashed px-1.5 py-2.5 outline-none focus-visible:ring-3"
                  >
                    <TypeTile type="scholarship" size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{s.name}</span>
                      <span className="text-subtle block truncate text-[13px]">
                        {[s.country, s.type === 'scholarship' ? s.level : undefined]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    <IsoBadge country={s.country} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Muted>No scholarships yet.</Muted>
          )}
          <p className="text-subtle text-[13px]">{SEED_NOTICE}</p>
        </Panel>
      </div>

      <Panel title="Quick links" icon={Link2} seeAll="/resources">
        {data.resources.length ? (
          <ul className="flex flex-wrap gap-2">
            {data.resources.map((r) =>
              r.type === 'resource' && r.url ? (
                <li key={r.id} className="max-w-full">
                  <a
                    href={normalizeUrl(r.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-muted hover:border-primary focus-visible:ring-ring/50 flex h-11 max-w-full items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-3"
                  >
                    <span className="truncate">{r.name}</span>
                    <ExternalLink className="text-subtle size-4 flex-none" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ) : (
                <li key={r.id} className="max-w-full">
                  <Link
                    to={`/item/${r.id}`}
                    state={{ from: pathname }}
                    className="bg-muted hover:border-primary focus-visible:ring-ring/50 flex h-11 items-center rounded-xl border px-3 text-sm font-semibold outline-none focus-visible:ring-3"
                  >
                    <span className="truncate">{r.name}</span>
                  </Link>
                </li>
              ),
            )}
          </ul>
        ) : (
          <Muted>No links yet.</Muted>
        )}
      </Panel>
    </>
  )
}
