import { daysLeft, hasCost, totalPerYear } from './calc'
import { sameCountry } from './countries'
import type { Item, ItemType } from './types'

export type ListKind = 'programs' | 'scholarships' | 'resources' | 'deadlines'

export const LIST_TYPE: Record<ListKind, ItemType | null> = {
  programs: 'program',
  scholarships: 'scholarship',
  resources: 'resource',
  deadlines: null,
}

export interface FilterValues {
  q: string
  country: string
  level: string
  status: string
  maxBudget: string
}

const SKIP = new Set(['id', 'type', 'createdAt', 'updatedAt'])

/** Every text field of the item, lower-cased, for the search box. */
export function searchText(item: Item): string {
  return Object.entries(item)
    .filter(([k, v]) => !SKIP.has(k) && (typeof v === 'string' || typeof v === 'number'))
    .map(([, v]) => String(v))
    .join(' ')
    .toLowerCase()
}

export const listUsesLevelStatus = (kind: ListKind) => kind !== 'resources'
export const listUsesBudget = (kind: ListKind) => kind === 'programs'

/**
 * Applies the filters that make sense for this list. Filters stay set when
 * moving between lists, but level/status are ignored on Resources and the
 * budget only applies on Programs.
 */
export function filterItems(items: Item[], kind: ListKind, f: FilterValues): Item[] {
  const type = LIST_TYPE[kind]
  const terms = f.q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const budget = f.maxBudget.trim() === '' ? null : Number(f.maxBudget)
  const useLS = listUsesLevelStatus(kind)

  return items.filter((item) => {
    if (type && item.type !== type) return false
    if (kind === 'deadlines' && (item.type === 'resource' || !item.deadline)) return false
    if (terms.length) {
      const text = searchText(item)
      if (!terms.every((t) => text.includes(t))) return false
    }
    if (f.country && !sameCountry(item.country, f.country)) return false
    if (useLS && f.level && (item.type === 'resource' || item.level !== f.level)) return false
    if (useLS && f.status && (item.type === 'resource' || item.status !== f.status)) return false
    if (listUsesBudget(kind) && budget !== null && Number.isFinite(budget)) {
      // TODO: the budget is compared with each program's total in its own currency;
      // add a currency picker if programs in several currencies make this confusing.
      if (item.type !== 'program' || !hasCost(item) || totalPerYear(item) > budget) return false
    }
    return true
  })
}

export function sortForList(items: Item[], kind: ListKind, today: Date = new Date()): Item[] {
  const copy = [...items]
  if (kind !== 'deadlines') return copy.sort((a, b) => a.name.localeCompare(b.name))
  const dl = (i: Item) => (i.type !== 'resource' && i.deadline) || ''
  // Upcoming first (soonest first), then closed ones (most recent first).
  return copy.sort((a, b) => {
    const ca = daysLeft(dl(a), today) < 0
    const cb = daysLeft(dl(b), today) < 0
    if (ca !== cb) return ca ? 1 : -1
    return ca ? dl(b).localeCompare(dl(a)) : dl(a).localeCompare(dl(b))
  })
}

export function countryOptions(items: Item[]): string[] {
  const seen = new Map<string, string>()
  for (const i of items) {
    const c = i.country?.trim()
    if (c && !seen.has(c.toLowerCase())) seen.set(c.toLowerCase(), c)
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b))
}
