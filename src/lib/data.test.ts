import { describe, expect, it } from 'vitest'
import { filterItems, sortForList } from './filter'
import { emptyFormValues, formValuesToDraft, itemToFormValues } from './form'
import { makeBackup, parseBackup } from './schema'
import { buildSeed } from './seed'
import type { Item } from './types'

const NO_FILTERS = { q: '', country: '', level: '', status: '', maxBudget: '' }
const seed = buildSeed(new Date('2026-01-01T00:00:00Z'))

describe('seed', () => {
  it('has the expected items and they are all valid', () => {
    expect(seed.filter((i) => i.type === 'scholarship')).toHaveLength(9)
    expect(seed.filter((i) => i.type === 'resource')).toHaveLength(8)
    const programs = seed.filter((i) => i.type === 'program')
    expect(programs.length).toBeGreaterThanOrEqual(2)
    expect(programs.every((p) => p.name.startsWith('Sample'))).toBe(true)
    expect(seed.some((i) => i.type !== 'resource' && i.deadline)).toBe(false)
    expect(parseBackup(JSON.stringify(makeBackup(seed))).ok).toBe(true)
  })
})

describe('backup', () => {
  it('export then import restores exactly the same data', () => {
    const text = JSON.stringify(makeBackup(seed))
    const r = parseBackup(text)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.backup.items).toEqual(seed)
  })

  it('rejects invalid input with a message', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, error: 'This is not valid JSON.' })
    const noName = makeBackup([{ ...seed[0], name: '' } as Item])
    const r = parseBackup(JSON.stringify(noName))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/name/)
    expect(parseBackup('{"foo":1}').ok).toBe(false)
  })

  it('rejects duplicate ids', () => {
    expect(parseBackup(JSON.stringify(makeBackup([seed[0], seed[0]]))).ok).toBe(false)
  })

  it('converts the earlier prototype format', () => {
    const legacy = [
      {
        id: 'p1',
        type: 'program',
        name: 'Old',
        org: 'Uni',
        cur: 'EUR',
        tuition: 3900,
        livingM: 800,
        status: 'Applied',
        deadline: '',
      },
      { id: 'r1', type: 'resource', name: 'IELTS', cat: 'Language test', link: 'https://ielts.org/' },
    ]
    const r = parseBackup(JSON.stringify(legacy))
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.legacy).toBe(true)
    expect(r.backup.items[0]).toMatchObject({
      university: 'Uni',
      currency: 'EUR',
      tuitionPerYear: 3900,
      livingPerMonth: 800,
      status: 'Applied',
    })
    expect(r.backup.items[0]).not.toHaveProperty('deadline')
    expect(r.backup.items[1]).toMatchObject({ category: 'Language test', url: 'https://ielts.org/' })
  })
})

describe('form conversion', () => {
  it('a name alone is a valid program', () => {
    const v = { ...emptyFormValues('program'), name: '  My program ' }
    expect(formValuesToDraft(v)).toEqual({ type: 'program', name: 'My program', status: 'Interested' })
  })

  it('round-trips an item', () => {
    for (const item of seed) {
      const { id: _id, createdAt: _c, updatedAt: _u, ...draft } = item
      expect(formValuesToDraft(itemToFormValues(item))).toEqual(draft)
    }
  })
})

describe('filters', () => {
  const items = seed

  it('combines country, level and search', () => {
    const r = filterItems(items, 'scholarships', {
      ...NO_FILTERS,
      country: 'germany',
      level: 'Master',
      q: 'daad',
    })
    expect(r.map((i) => i.name)).toEqual(['DAAD Scholarships'])
  })

  it('searches every text field', () => {
    const r = filterItems(items, 'scholarships', { ...NO_FILTERS, q: 'turkish language' })
    expect(r.map((i) => i.name)).toEqual(['Türkiye Bursları'])
  })

  it('applies status and budget on programs only', () => {
    const budget = filterItems(items, 'programs', { ...NO_FILTERS, maxBudget: '10000' })
    expect(budget.every((p) => p.type === 'program')).toBe(true)
    expect(budget.map((p) => p.name).sort()).toEqual(['Sample: Master Computer Engineering'])
    const status = filterItems(items, 'programs', { ...NO_FILTERS, status: 'Preparing' })
    expect(status.map((p) => p.name)).toEqual(['Sample: MSc Data Science'])
    // Status filter is ignored on resources (they have no status).
    expect(filterItems(items, 'resources', { ...NO_FILTERS, status: 'Applied' })).toHaveLength(8)
  })

  it('deadlines list shows only dated items, upcoming first then closed', () => {
    const today = new Date(2026, 5, 10)
    const dated: Item[] = [
      { ...seed[0], id: 'a', deadline: '2026-05-01' } as Item,
      { ...seed[1], id: 'b', deadline: '2026-08-01' } as Item,
      { ...seed[2], id: 'c', deadline: '2026-06-15' } as Item,
      ...seed.slice(3),
    ]
    const r = sortForList(filterItems(dated, 'deadlines', NO_FILTERS), 'deadlines', today)
    expect(r.map((i) => i.id)).toEqual(['c', 'b', 'a'])
  })
})
