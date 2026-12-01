import { describe, expect, it } from 'vitest'
import {
  cheapestPrograms,
  daysLeft,
  deadlineLabel,
  formatMoney,
  hasCost,
  isUrgent,
  livingPerYear,
  normalizeUrl,
  totalPerYear,
  upcomingDeadlines,
} from './calc'
import { isoCode } from './countries'
import type { Item, Program } from './types'

const now = '2026-01-01T00:00:00.000Z'
const program = (over: Partial<Program>): Program => ({
  id: crypto.randomUUID(),
  type: 'program',
  name: 'P',
  status: 'Interested',
  createdAt: now,
  updatedAt: now,
  ...over,
})

describe('yearly costs', () => {
  it('matches the acceptance example: 3,900 + 800/month', () => {
    const p = { tuitionPerYear: 3900, livingPerMonth: 800 }
    expect(livingPerYear(p)).toBe(9600)
    expect(totalPerYear(p)).toBe(13500)
    expect(formatMoney(livingPerYear(p), 'eur')).toBe('9,600 EUR')
    expect(formatMoney(totalPerYear(p), 'EUR')).toBe('13,500 EUR')
  })

  it('treats missing values as zero and knows when nothing is set', () => {
    expect(totalPerYear({})).toBe(0)
    expect(totalPerYear({ livingPerMonth: 100 })).toBe(1200)
    expect(hasCost({})).toBe(false)
    expect(hasCost({ tuitionPerYear: 0 })).toBe(true)
  })
})

describe('deadlines', () => {
  const today = new Date(2026, 5, 10) // 10 June 2026, local time

  it('counts whole calendar days, negative when closed', () => {
    expect(daysLeft('2026-06-10', today)).toBe(0)
    expect(daysLeft('2026-06-11', today)).toBe(1)
    expect(daysLeft('2026-07-10', today)).toBe(30)
    expect(daysLeft('2026-06-09', today)).toBe(-1)
  })

  it('is urgent from 0 to 30 days only', () => {
    expect(isUrgent(0)).toBe(true)
    expect(isUrgent(30)).toBe(true)
    expect(isUrgent(31)).toBe(false)
    expect(isUrgent(-1)).toBe(false)
  })

  it('labels closed deadlines', () => {
    expect(deadlineLabel(-3)).toBe('Closed')
    expect(deadlineLabel(0)).toBe('Due today')
    expect(deadlineLabel(1)).toBe('1 day left')
    expect(deadlineLabel(12)).toBe('12 days left')
  })

  it('lists upcoming deadlines soonest first and skips closed ones', () => {
    const items: Item[] = [
      program({ name: 'later', deadline: '2026-09-01' }),
      program({ name: 'closed', deadline: '2026-01-01' }),
      program({ name: 'soon', deadline: '2026-06-20' }),
      program({ name: 'none' }),
    ]
    expect(upcomingDeadlines(items, today).map((i) => i.name)).toEqual(['soon', 'later'])
  })
})

describe('cheapestPrograms', () => {
  it('never compares across currencies and scales bars per currency', () => {
    const rows = cheapestPrograms([
      program({ name: 'eur-high', currency: 'EUR', tuitionPerYear: 10000 }),
      program({ name: 'usd', currency: 'USD', tuitionPerYear: 100 }),
      program({ name: 'eur-low', currency: 'eur', tuitionPerYear: 5000 }),
      program({ name: 'no-cost' }),
    ])
    expect(rows.map((r) => r.program.name)).toEqual(['eur-low', 'eur-high', 'usd'])
    expect(rows.map((r) => r.ratio)).toEqual([0.5, 1, 1])
  })

  it('returns at most n rows', () => {
    const many = Array.from({ length: 8 }, (_, i) => program({ currency: 'EUR', tuitionPerYear: i * 10 }))
    expect(cheapestPrograms(many, 5)).toHaveLength(5)
  })
})

describe('helpers', () => {
  it('adds https:// only when no scheme is given', () => {
    expect(normalizeUrl('daad.de')).toBe('https://daad.de')
    expect(normalizeUrl(' http://a.org ')).toBe('http://a.org')
    expect(normalizeUrl('')).toBe('')
    expect(normalizeUrl('javascript:alert(1)')).toBe('https://javascript:alert(1)')
  })

  it('maps countries to ISO codes with a two-letter fallback', () => {
    expect(isoCode('France')).toBe('FR')
    expect(isoCode('türkiye')).toBe('TR')
    expect(isoCode('United Kingdom')).toBe('GB')
    expect(isoCode('Europe')).toBe('EU')
    expect(isoCode('Narnia')).toBe('NA')
    expect(isoCode('')).toBe('')
  })
})
