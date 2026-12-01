import { z } from 'zod'
import { currencyKey, isValidDate } from './calc'
import { ITEM_TYPES, LEVELS, STATUSES, type Item, type ItemDraft, type ItemType } from './types'

const str = z.string()
const amount = z
  .string()
  .trim()
  .refine((v) => v === '' || (Number.isFinite(Number(v)) && Number(v) >= 0), 'Enter a number, 0 or more')

/**
 * One flat set of string fields shared by all three types, so values typed
 * before switching type are kept (spec 5.5).
 */
export const itemFormSchema = z.object({
  type: z.enum(ITEM_TYPES),
  name: z.string().trim().min(1, 'Enter a name.'),
  country: str,
  notes: str,
  // program
  university: str,
  language: str,
  currency: str,
  tuitionPerYear: amount,
  livingPerMonth: amount,
  requirements: str,
  potential: str,
  website: str,
  admissionUrl: str,
  // program + scholarship
  level: z.union([z.enum(LEVELS), z.literal('')]),
  status: z.enum(STATUSES),
  deadline: z.string().refine((v) => v === '' || isValidDate(v), 'Enter a valid date.'),
  // scholarship
  provider: str,
  covers: str,
  eligibility: str,
  // scholarship + resource
  url: str,
  // resource
  category: str,
})

export type ItemFormValues = z.infer<typeof itemFormSchema>

export function emptyFormValues(type: ItemType): ItemFormValues {
  return {
    type,
    name: '',
    country: '',
    notes: '',
    university: '',
    language: '',
    currency: '',
    tuitionPerYear: '',
    livingPerMonth: '',
    requirements: '',
    potential: '',
    website: '',
    admissionUrl: '',
    level: '',
    status: 'Interested',
    deadline: '',
    provider: '',
    covers: '',
    eligibility: '',
    url: '',
    category: '',
  }
}

const s = (v?: string) => v ?? ''
const n = (v?: number) => (v == null ? '' : String(v))

export function itemToFormValues(item: Item): ItemFormValues {
  const v = emptyFormValues(item.type)
  v.name = item.name
  v.country = s(item.country)
  v.notes = s(item.notes)
  if (item.type === 'program') {
    Object.assign(v, {
      university: s(item.university),
      language: s(item.language),
      currency: s(item.currency),
      tuitionPerYear: n(item.tuitionPerYear),
      livingPerMonth: n(item.livingPerMonth),
      requirements: s(item.requirements),
      potential: s(item.potential),
      website: s(item.website),
      admissionUrl: s(item.admissionUrl),
      level: item.level ?? '',
      status: item.status,
      deadline: s(item.deadline),
    })
  } else if (item.type === 'scholarship') {
    Object.assign(v, {
      provider: s(item.provider),
      covers: s(item.covers),
      eligibility: s(item.eligibility),
      url: s(item.url),
      level: item.level ?? '',
      status: item.status,
      deadline: s(item.deadline),
    })
  } else {
    Object.assign(v, { category: s(item.category), url: s(item.url) })
  }
  return v
}

/** Empty strings become undefined so stored items stay minimal. */
const opt = (v: string) => {
  const t = v.trim()
  return t === '' ? undefined : t
}
const num = (v: string) => (v.trim() === '' ? undefined : Number(v))

function compact<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T
}

export function formValuesToDraft(v: ItemFormValues): ItemDraft {
  const common = { name: v.name.trim(), country: opt(v.country), notes: opt(v.notes) }
  if (v.type === 'program') {
    return compact({
      type: 'program' as const,
      ...common,
      university: opt(v.university),
      level: v.level || undefined,
      language: opt(v.language),
      currency: opt(currencyKey(v.currency)),
      tuitionPerYear: num(v.tuitionPerYear),
      livingPerMonth: num(v.livingPerMonth),
      deadline: opt(v.deadline),
      status: v.status,
      requirements: opt(v.requirements),
      potential: opt(v.potential),
      website: opt(v.website),
      admissionUrl: opt(v.admissionUrl),
    })
  }
  if (v.type === 'scholarship') {
    return compact({
      type: 'scholarship' as const,
      ...common,
      provider: opt(v.provider),
      level: v.level || undefined,
      deadline: opt(v.deadline),
      status: v.status,
      covers: opt(v.covers),
      eligibility: opt(v.eligibility),
      url: opt(v.url),
    })
  }
  return compact({ type: 'resource' as const, ...common, category: opt(v.category), url: opt(v.url) })
}
