import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buildSeed } from '@/lib/seed'
import { ITEMS_KEY, loadItems, saveItems } from '@/lib/storage'
import type { Item, ItemDraft, Status } from '@/lib/types'
import { EMPTY_FILTERS, StoreContext, type Filters, type StoreValue } from './context'

function initialItems(): Item[] {
  const stored = loadItems()
  if (stored !== null) return stored
  const seed = buildSeed() // first visit only
  saveItems(seed)
  return seed
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>(initialItems)
  const [saved, setSaved] = useState(true)
  const [filters, setFiltersState] = useState<Filters>(EMPTY_FILTERS)
  const skipSave = useRef(true)

  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false
      return
    }
    setSaved(saveItems(items))
  }, [items])

  // Keep two open tabs in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== ITEMS_KEY) return
      const next = loadItems()
      if (next) {
        skipSave.current = true
        setItems(next)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const getItem = useCallback((id: string) => items.find((i) => i.id === id), [items])

  const addItem = useCallback((draft: ItemDraft) => {
    const now = new Date().toISOString()
    const item = { ...draft, id: crypto.randomUUID(), createdAt: now, updatedAt: now } as Item
    setItems((prev) => [...prev, item])
    return item
  }, [])

  const updateItem = useCallback(
    (id: string, draft: ItemDraft) => {
      const prev = items.find((i) => i.id === id)
      if (!prev) return undefined
      const next = { ...draft, id, createdAt: prev.createdAt, updatedAt: new Date().toISOString() } as Item
      setItems((list) => list.map((i) => (i.id === id ? next : i)))
      return next
    },
    [items],
  )

  const setStatus = useCallback((id: string, status: Status) => {
    setItems((list) =>
      list.map((i) =>
        i.id === id && i.type !== 'resource' ? { ...i, status, updatedAt: new Date().toISOString() } : i,
      ),
    )
  }, [])

  const deleteItem = useCallback((id: string) => setItems((list) => list.filter((i) => i.id !== id)), [])
  const replaceAll = useCallback((next: Item[]) => setItems(next), [])
  const resetToSeed = useCallback(() => setItems(buildSeed()), [])
  const setFilters = useCallback(
    (patch: Partial<Filters>) => setFiltersState((f) => ({ ...f, ...patch })),
    [],
  )
  const clearFilters = useCallback(() => setFiltersState(EMPTY_FILTERS), [])

  const value = useMemo<StoreValue>(
    () => ({
      items,
      saved,
      getItem,
      addItem,
      updateItem,
      setStatus,
      deleteItem,
      replaceAll,
      resetToSeed,
      filters,
      setFilters,
      clearFilters,
    }),
    [
      items,
      saved,
      getItem,
      addItem,
      updateItem,
      setStatus,
      deleteItem,
      replaceAll,
      resetToSeed,
      filters,
      setFilters,
      clearFilters,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
