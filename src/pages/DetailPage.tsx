import { format, parseISO } from 'date-fns'
import {
  ArrowLeft,
  CalendarClock,
  CircleCheck,
  ExternalLink,
  Gift,
  Link2,
  List,
  MapPin,
  NotebookPen,
  Pencil,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { CostBar } from '@/components/CostBar'
import { Chip, CountryChip, TypeTile } from '@/components/ItemBits'
import { StatusSelect } from '@/components/StatusSelect'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { daysLeft, formatMoney, hasCost, isUrgent, livingPerYear, normalizeUrl } from '@/lib/calc'
import { sameCountry } from '@/lib/countries'
import { TYPE_META } from '@/lib/meta'
import { organisationOf, type Item } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useDialogs, useStore } from '@/store/useStore'
import { NotFound } from './NotFound'

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Gift
  title: string
  children: React.ReactNode
}) {
  return (
    <Card className="gap-3 px-4 py-4 sm:px-5">
      <h2 className="flex items-center gap-2 text-[17px] font-bold">
        <Icon className="text-subtle size-5" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </Card>
  )
}

function TextBlock({ icon, title, value }: { icon: typeof Gift; title: string; value?: string }) {
  return (
    <Section icon={icon} title={title}>
      {value ? (
        <p className="break-words whitespace-pre-wrap">{value}</p>
      ) : (
        <p className="text-subtle italic">Not added yet. Press Edit to add it.</p>
      )}
    </Section>
  )
}

function mainBlocks(item: Item) {
  if (item.type === 'program')
    return (
      <>
        <TextBlock icon={CircleCheck} title="Requirements" value={item.requirements} />
        <TextBlock icon={TrendingUp} title="Potential" value={item.potential} />
        <TextBlock icon={NotebookPen} title="Notes" value={item.notes} />
      </>
    )
  if (item.type === 'scholarship')
    return (
      <>
        <TextBlock icon={Gift} title="What it covers" value={item.covers} />
        <TextBlock icon={CircleCheck} title="Eligibility" value={item.eligibility} />
        <TextBlock icon={NotebookPen} title="Notes" value={item.notes} />
      </>
    )
  return <TextBlock icon={NotebookPen} title="Notes" value={item.notes} />
}

function links(item: Item): [string, string][] {
  const l: [string, string | undefined][] =
    item.type === 'program'
      ? [
          ['Program website', item.website],
          ['Admission / application', item.admissionUrl],
        ]
      : [['Official link', item.url]]
  return l.filter((x): x is [string, string] => !!x[1])
}

function facts(item: Item): [string, string][] {
  const rows: [string, string | undefined][] = [
    ['Organisation', organisationOf(item)],
    ['Country', item.country],
    ['Level', item.type !== 'resource' ? item.level : undefined],
    ['Language', item.type === 'program' ? item.language : undefined],
    ['Currency', item.type === 'program' ? item.currency : undefined],
    ['Category', item.type === 'resource' ? item.category : undefined],
  ]
  return rows.filter((r): r is [string, string] => !!r[1])
}

export function DetailPage() {
  const { id = '' } = useParams()
  const { items, getItem, setStatus, deleteItem } = useStore()
  const { openEdit } = useDialogs()
  const navigate = useNavigate()
  const location = useLocation()
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const confirmDelete = confirmId === id
  const setConfirmDelete = (on: boolean) => setConfirmId(on ? id : null)
  const item = getItem(id)

  // Disarm the delete confirmation after a few seconds (it also resets when the item changes).
  useEffect(() => {
    if (!confirmDelete) return
    const t = setTimeout(() => setConfirmId(null), 5000)
    return () => clearTimeout(t)
  }, [confirmDelete])

  if (!item) return <NotFound what="This item does not exist. It may have been deleted." />

  const from = (location.state as { from?: string } | null)?.from
  const back = from && !from.startsWith('/item/') ? from : TYPE_META[item.type].path
  const meta = TYPE_META[item.type]
  const org = organisationOf(item)
  const others = item.country
    ? items.filter((o) => o.id !== item.id && sameCountry(o.country, item.country)).slice(0, 5)
    : []
  const itemLinks = links(item)
  const itemFacts = facts(item)

  const onDelete = () => {
    if (!confirmDelete) return setConfirmDelete(true)
    deleteItem(item.id)
    toast.success(`Deleted "${item.name}"`)
    navigate(back, { replace: true })
  }

  return (
    <>
      <div className="mb-4">
        <Button variant="outline" asChild>
          <Link to={back}>
            <ArrowLeft aria-hidden="true" />
            Back
          </Link>
        </Button>
      </div>

      <Card
        className={cn(
          'grid gap-4 border-t-4 px-4 py-5 sm:px-7 sm:py-6 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center',
          meta.border,
        )}
      >
        <div className="flex items-center gap-4 md:contents">
          <TypeTile type={item.type} size="lg" />
          <div className="min-w-0">
            <div className={cn('text-[13px] font-semibold', meta.text)}>
              {meta.label}
              {item.type === 'resource' && item.category ? ` · ${item.category}` : ''}
            </div>
            <h1 className="my-1 text-2xl leading-tight font-extrabold break-words sm:text-[32px]">
              {item.name}
            </h1>
            <div className="flex flex-wrap gap-1.5">
              <CountryChip country={item.country} />
              {org && (
                <Chip>
                  <span className="truncate">{org}</span>
                </Chip>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 md:justify-end">
          {item.type !== 'resource' && (
            <StatusSelect
              aria-label="Status"
              value={item.status}
              onChange={(s) => {
                setStatus(item.id, s)
                toast.success(`Status saved: ${s}`)
              }}
              className="bg-background"
            />
          )}
          <Button variant="outline" onClick={() => openEdit(item.id)}>
            <Pencil aria-hidden="true" />
            Edit
          </Button>
          <Button
            variant={confirmDelete ? 'default' : 'outline'}
            className={cn(
              confirmDelete
                ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                : 'text-text-urgent',
            )}
            onClick={onDelete}
            aria-live="polite"
          >
            <Trash2 aria-hidden="true" />
            {confirmDelete ? 'Press again to delete' : 'Delete'}
          </Button>
          {confirmDelete && (
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
          )}
        </div>
      </Card>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="grid gap-4">{mainBlocks(item)}</div>

        <div className="grid gap-4">
          {item.type !== 'resource' && (
            <Section icon={CalendarClock} title="Deadline">
              {item.deadline ? (
                (() => {
                  const d = daysLeft(item.deadline)
                  return (
                    <div>
                      <div
                        className={cn(
                          'num text-[40px] leading-none',
                          isUrgent(d) && 'text-text-urgent',
                          d < 0 && 'text-subtle',
                        )}
                      >
                        {d < 0 ? 'Closed' : d}
                      </div>
                      <p className="text-subtle mt-1 text-[13px]">
                        {d >= 0 && (d === 1 ? 'day left · ' : 'days left · ')}
                        {format(parseISO(item.deadline), 'EEEE d MMMM yyyy')}
                      </p>
                    </div>
                  )
                })()
              ) : (
                <p className="text-subtle italic">No deadline set yet.</p>
              )}
            </Section>
          )}

          {item.type === 'program' && (
            <Section icon={Wallet} title="Yearly budget">
              {hasCost(item) ? (
                <BudgetBody
                  tuition={item.tuitionPerYear ?? 0}
                  livingMonth={item.livingPerMonth ?? 0}
                  currency={item.currency}
                />
              ) : (
                <p className="text-subtle italic">
                  Not added yet. Press Edit to add tuition and living costs.
                </p>
              )}
            </Section>
          )}

          {itemLinks.length > 0 && (
            <Section icon={Link2} title="Links">
              <div className="grid gap-2">
                {itemLinks.map(([label, url]) => (
                  <Button key={label} variant="outline" asChild className="justify-between">
                    <a href={normalizeUrl(url)} target="_blank" rel="noopener noreferrer">
                      <span className="truncate">{label}</span>
                      <ExternalLink aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </Button>
                ))}
              </div>
            </Section>
          )}

          {itemFacts.length > 0 && (
            <Section icon={List} title="Key facts">
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5">
                {itemFacts.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-subtle text-sm">{k}</dt>
                    <dd className="text-right font-semibold break-words">{v}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          )}

          {others.length > 0 && (
            <Section icon={MapPin} title={`Also in ${item.country}`}>
              <ul>
                {others.map((o) => (
                  <li key={o.id}>
                    <Link
                      to={`/item/${o.id}`}
                      state={{ from: back }}
                      className="hover:bg-muted focus-visible:ring-ring/50 flex items-center gap-3 rounded-lg border-b border-dashed px-1.5 py-2 outline-none last:border-b-0 focus-visible:ring-3"
                    >
                      <TypeTile type={o.type} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold">{o.name}</span>
                        <span className="text-subtle block text-[13px]">{TYPE_META[o.type].label}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </>
  )
}

function BudgetBody({
  tuition,
  livingMonth,
  currency,
}: {
  tuition: number
  livingMonth: number
  currency?: string
}) {
  const livingYear = livingPerYear({ livingPerMonth: livingMonth })
  const total = tuition + livingYear
  return (
    <div>
      <div className="num text-[36px] leading-none">{formatMoney(total, currency)}</div>
      <p className="text-subtle mt-1 text-[13px]">total per year</p>
      <CostBar tuition={tuition} living={livingYear} currency={currency} />
      <BudgetRow label="Tuition / year" value={formatMoney(tuition, currency)} dot="bg-primary" />
      <BudgetRow label="Living / month" value={formatMoney(livingMonth, currency)} dot="bg-chart-3" />
      <BudgetRow label="Living / year (× 12)" value={formatMoney(livingYear, currency)} />
      <BudgetRow label="Total / year" value={formatMoney(total, currency)} strong />
    </div>
  )
}

function BudgetRow({
  label,
  value,
  dot,
  strong,
}: {
  label: string
  value: string
  dot?: string
  strong?: boolean
}) {
  return (
    <div
      className={cn(
        'flex justify-between gap-3 py-1.5',
        strong && 'mt-1.5 border-t pt-3 text-[17px] font-semibold',
      )}
    >
      <span className={cn('flex items-center gap-2', !dot && !strong && 'text-subtle')}>
        {dot && <span className={cn('size-2 rounded-full', dot)} aria-hidden="true" />}
        {label}
      </span>
      <span className="num whitespace-nowrap">{value}</span>
    </div>
  )
}
