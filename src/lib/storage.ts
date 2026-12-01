import { itemSchema } from './schema'
import type { Item } from './types'

export const ITEMS_KEY = 'study-hub.items.v1'
const CORRUPT_KEY = 'study-hub.items.unreadable'

/**
 * Reads items from localStorage.
 * Returns null when nothing is stored yet (first visit → seed).
 * Invalid entries are skipped; the raw text is kept aside so nothing is lost.
 */
export function loadItems(): Item[] | null {
  let raw: string | null
  try {
    raw = localStorage.getItem(ITEMS_KEY)
  } catch {
    return null
  }
  if (raw === null) return null
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) throw new Error('not an array')
    const items: Item[] = []
    for (const entry of data) {
      const r = itemSchema.safeParse(entry)
      if (r.success) items.push(r.data)
    }
    if (items.length !== data.length) keepAside(raw)
    return items
  } catch {
    keepAside(raw)
    return []
  }
}

function keepAside(raw: string) {
  try {
    localStorage.setItem(CORRUPT_KEY, raw)
  } catch {
    /* storage full or blocked: nothing more we can do */
  }
}

export function saveItems(items: Item[]): boolean {
  try {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}
