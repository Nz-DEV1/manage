import { differenceInCalendarDays, isValid, parseISO } from 'date-fns'
import type { Item, Program, TrackedItem } from './types'

type Costs = Pick<Program, 'tuitionPerYear' | 'livingPerMonth'>

/** livingPerYear = livingPerMonth × 12 */
export const livingPerYear = (p: Costs): number => (p.livingPerMonth ?? 0) * 12

/** totalPerYear = tuitionPerYear + livingPerYear */
export const totalPerYear = (p: Costs): number => (p.tuitionPerYear ?? 0) + livingPerYear(p)

/** True when at least one cost has been entered. */
export const hasCost = (p: Costs): boolean => p.tuitionPerYear != null || p.livingPerMonth != null

/** Whole days from today until the deadline. Negative means closed. */
export function daysLeft(deadline: string, today: Date = new Date()): number {
  return differenceInCalendarDays(parseISO(deadline), today)
}

export const isValidDate = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value))

export const URGENT_DAYS = 30
export const isUrgent = (days: number): boolean => days >= 0 && days <= URGENT_DAYS

export function deadlineLabel(days: number): string {
  if (days < 0) return 'Closed'
  if (days === 0) return 'Due today'
  if (days === 1) return '1 day left'
  return `${days} days left`
}

/** Currency key used for grouping; amounts are never combined across keys. */
export const currencyKey = (currency?: string): string => (currency ?? '').trim().toUpperCase()

export function formatAmount(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 })
}

export function formatMoney(n: number, currency?: string): string {
  const c = currencyKey(currency)
  return c ? `${formatAmount(n)} ${c}` : formatAmount(n)
}

/** Accepts input without a scheme and adds https:// when opening. */
export function normalizeUrl(url?: string): string {
  const u = (url ?? '').trim()
  if (!u) return ''
  return /^[a-z][a-z\d+.-]*:\/\//i.test(u) ? u : `https://${u}`
}

/** Items with a deadline today or later, soonest first. */
export function upcomingDeadlines(items: Item[], today: Date = new Date()) {
  return items
    .filter((i): i is TrackedItem & { deadline: string } => i.type !== 'resource' && !!i.deadline)
    .filter((i) => daysLeft(i.deadline, today) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
}

export interface CheapestRow {
  program: Program
  total: number
  /** Share of the most expensive program in the same currency, 0–1. */
  ratio: number
}

/**
 * The n cheapest programs by total per year.
 * Amounts in different currencies are never compared: programs are grouped by
 * currency (largest group first), and sorted by total inside each group.
 * Bars are scaled against the most expensive program of the same currency.
 */
export function cheapestPrograms(programs: Program[], n = 5): CheapestRow[] {
  const withCost = programs.filter(hasCost)
  const groups = new Map<string, Program[]>()
  for (const p of withCost) {
    const key = currencyKey(p.currency)
    groups.set(key, [...(groups.get(key) ?? []), p])
  }
  const ordered = [...groups.entries()].sort(
    ([ka, a], [kb, b]) => b.length - a.length || ka.localeCompare(kb),
  )
  const rows: CheapestRow[] = []
  for (const [, group] of ordered) {
    const max = Math.max(...group.map(totalPerYear))
    const sorted = [...group].sort(
      (a, b) => totalPerYear(a) - totalPerYear(b) || a.name.localeCompare(b.name),
    )
    for (const program of sorted) {
      const total = totalPerYear(program)
      rows.push({ program, total, ratio: max > 0 ? total / max : 0 })
    }
  }
  return rows.slice(0, n)
}
