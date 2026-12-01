import { createContext } from 'react'
import type { Item, ItemDraft, ItemType, Level, Status } from '@/lib/types'

export interface Filters {
  q: string
  country: string // '' = all
  level: Level | ''
  status: Status | ''
  maxBudget: string // '' = no limit
}

export const EMPTY_FILTERS: Filters = { q: '', country: '', level: '', status: '', maxBudget: '' }

export interface StoreValue {
  items: Item[]
  /** false when the browser refused to save (storage full or blocked). */
  saved: boolean
  getItem: (id: string) => Item | undefined
  addItem: (draft: ItemDraft) => Item
  updateItem: (id: string, draft: ItemDraft) => Item | undefined
  setStatus: (id: string, status: Status) => void
  deleteItem: (id: string) => void
  replaceAll: (items: Item[]) => void
  resetToSeed: () => void
  filters: Filters
  setFilters: (patch: Partial<Filters>) => void
  clearFilters: () => void
}

export const StoreContext = createContext<StoreValue | null>(null)

export interface DialogsValue {
  openCreate: (type?: ItemType) => void
  openEdit: (id: string) => void
  openBackup: () => void
}

export const DialogsContext = createContext<DialogsValue | null>(null)
