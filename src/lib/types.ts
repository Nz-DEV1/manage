export const LEVELS = ['Licence', 'Master', 'PhD', 'Other'] as const
export const STATUSES = ['Interested', 'Preparing', 'Applied', 'Accepted', 'Refused'] as const
export const ITEM_TYPES = ['program', 'scholarship', 'resource'] as const

export type Level = (typeof LEVELS)[number]
export type Status = (typeof STATUSES)[number]
export type ItemType = (typeof ITEM_TYPES)[number]

export interface BaseItem {
  id: string // crypto.randomUUID()
  name: string // required, always displayed first
  country?: string
  notes?: string
  createdAt: string // ISO
  updatedAt: string // ISO
}

export interface Program extends BaseItem {
  type: 'program'
  university?: string
  level?: Level
  language?: string // teaching language
  currency?: string // 'EUR', 'USD', 'MRU'…
  tuitionPerYear?: number
  livingPerMonth?: number // entered per month
  deadline?: string // 'YYYY-MM-DD'
  status: Status // default 'Interested'
  requirements?: string
  potential?: string // jobs, salary, chances
  website?: string
  admissionUrl?: string
}

export interface Scholarship extends BaseItem {
  type: 'scholarship'
  provider?: string
  level?: Level
  deadline?: string
  status: Status
  covers?: string // what it pays for
  eligibility?: string
  url?: string
}

export interface Resource extends BaseItem {
  type: 'resource'
  category?: string // 'Admission portal', 'Language test'…
  url?: string
}

export type Item = Program | Scholarship | Resource
export type TrackedItem = Program | Scholarship

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
/** An item without the fields the store manages (id and timestamps). */
export type ItemDraft = DistributiveOmit<Item, 'id' | 'createdAt' | 'updatedAt'>

export const isTracked = (item: Item): item is TrackedItem => item.type !== 'resource'
export const hasDeadline = (item: Item): item is TrackedItem & { deadline: string } =>
  item.type !== 'resource' && !!item.deadline

/** Organisation shown under the name: university, provider or category. */
export function organisationOf(item: Item): string | undefined {
  if (item.type === 'program') return item.university
  if (item.type === 'scholarship') return item.provider
  return undefined
}
