import { z } from 'zod'
import { isValidDate } from './calc'
import { LEVELS, STATUSES, type Item } from './types'

const text = z.string().optional()
const amount = z.number().finite().nonnegative().optional()
const date = z.string().refine(isValidDate, 'must be a date (YYYY-MM-DD)').optional()

const base = {
  id: z.string().min(1),
  name: z.string().trim().min(1, 'name is required'),
  country: text,
  notes: text,
  createdAt: z.string(),
  updatedAt: z.string(),
}

export const programSchema = z.object({
  ...base,
  type: z.literal('program'),
  university: text,
  level: z.enum(LEVELS).optional(),
  language: text,
  currency: text,
  tuitionPerYear: amount,
  livingPerMonth: amount,
  deadline: date,
  status: z.enum(STATUSES),
  requirements: text,
  potential: text,
  website: text,
  admissionUrl: text,
})

export const scholarshipSchema = z.object({
  ...base,
  type: z.literal('scholarship'),
  provider: text,
  level: z.enum(LEVELS).optional(),
  deadline: date,
  status: z.enum(STATUSES),
  covers: text,
  eligibility: text,
  url: text,
})

export const resourceSchema = z.object({
  ...base,
  type: z.literal('resource'),
  category: text,
  url: text,
})

export const itemSchema = z.discriminatedUnion('type', [programSchema, scholarshipSchema, resourceSchema])

export const itemsSchema = z
  .array(itemSchema)
  .refine((items) => new Set(items.map((i) => i.id)).size === items.length, 'duplicate ids')

export const BACKUP_APP = 'study-abroad-hub'
export const BACKUP_VERSION = 1

export const backupSchema = z.object({
  app: z.literal(BACKUP_APP),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string(),
  items: itemsSchema,
})

export type Backup = z.infer<typeof backupSchema>

// Compile-time check: the schema and the hand-written types stay in sync.
type Assert<T extends true> = T
export type _SchemaMatchesTypes = Assert<z.infer<typeof itemSchema> extends Item ? true : false>

export function makeBackup(items: Item[], now: Date = new Date()): Backup {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), items }
}

export type ParseResult = { ok: true; backup: Backup; legacy: boolean } | { ok: false; error: string }

function describeIssue(error: z.ZodError, input: unknown): string {
  const issue = error.issues[0]
  if (!issue) return 'The file is not a valid backup.'
  const path = issue.path
  const idx = path[0] === 'items' ? path[1] : undefined
  if (typeof idx === 'number') {
    const items = (input as { items?: unknown[] }).items
    const raw = items?.[idx] as { name?: unknown } | undefined
    const label = typeof raw?.name === 'string' && raw.name ? `"${raw.name}"` : `item ${idx + 1}`
    const field = path.slice(2).join('.') || 'item'
    return `Item ${label}: ${field} ${issue.message}.`
  }
  return `Not a Study Abroad Hub backup (${path.join('.') || 'file'}: ${issue.message}).`
}

/**
 * Validates backup text. Accepts the current format and the plain array
 * exported by the earlier single-page prototype (converted on the fly).
 * Nothing is changed here; the caller decides whether to apply the result.
 */
export function parseBackup(text: string, now: Date = new Date()): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This is not valid JSON.' }
  }
  let legacy = false
  if (Array.isArray(data)) {
    legacy = true
    data = makeBackup(data.map((raw) => fromLegacy(raw, now.toISOString())) as Item[], now)
  }
  const result = backupSchema.safeParse(data)
  if (!result.success) return { ok: false, error: describeIssue(result.error, data) }
  return { ok: true, backup: result.data, legacy }
}

// ---- Prototype format -------------------------------------------------------

const LEGACY_KEYS: Record<string, Record<string, string>> = {
  program: {
    org: 'university',
    lang: 'language',
    cur: 'currency',
    tuition: 'tuitionPerYear',
    livingM: 'livingPerMonth',
    req: 'requirements',
    site: 'website',
    admission: 'admissionUrl',
  },
  scholarship: { org: 'provider', elig: 'eligibility', link: 'url' },
  resource: { cat: 'category', link: 'url' },
}
const NUMERIC = new Set(['tuitionPerYear', 'livingPerMonth'])

function fromLegacy(raw: unknown, nowIso: string): unknown {
  if (!raw || typeof raw !== 'object') return raw
  const src = raw as Record<string, unknown>
  if (typeof src.createdAt === 'string') return raw // already the current shape
  const type = String(src.type)
  const rename = LEGACY_KEYS[type] ?? {}
  const out: Record<string, unknown> = { createdAt: nowIso, updatedAt: nowIso }
  for (const [k, v] of Object.entries(src)) {
    const key = rename[k] ?? k
    if (v === '' || v === null || v === undefined) continue
    out[key] = NUMERIC.has(key) ? Number(v) : v
  }
  if (type === 'resource') delete out.status
  if (type === 'resource') delete out.level
  if (type !== 'resource' && !out.status) out.status = 'Interested'
  return out
}
