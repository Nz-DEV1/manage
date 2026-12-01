import { Plus } from 'lucide-react'
import { useMemo } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { FilterBar } from '@/components/FilterBar'
import { ItemCard } from '@/components/ItemCard'
import { PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import {
  countryOptions,
  filterItems,
  LIST_TYPE,
  listUsesBudget,
  listUsesLevelStatus,
  sortForList,
  type ListKind,
} from '@/lib/filter'
import { TYPE_META } from '@/lib/meta'
import { SEED_NOTICE } from '@/lib/seed'
import { useDialogs, useStore } from '@/store/useStore'

const TITLES: Record<ListKind, string> = {
  programs: 'Programs',
  scholarships: 'Scholarships',
  resources: 'Resources',
  deadlines: 'Deadlines',
}

export function ListPage({ kind }: { kind: ListKind }) {
  const { items, filters } = useStore()
  const { openCreate } = useDialogs()
  const type = LIST_TYPE[kind]

  const inScope = useMemo(
    () => items.filter((i) => (type ? i.type === type : i.type !== 'resource' && !!i.deadline)),
    [items, type],
  )
  const list = useMemo(() => sortForList(filterItems(items, kind, filters), kind), [items, kind, filters])
  const countries = useMemo(() => countryOptions(inScope), [inScope])

  const addType = type ?? 'program'
  return (
    <>
      <PageHeader title={TITLES[kind]}>
        <Button onClick={() => openCreate(addType)}>
          <Plus aria-hidden="true" />
          Add {TYPE_META[addType].label.toLowerCase()}
        </Button>
      </PageHeader>

      <FilterBar
        countries={countries}
        showLevelStatus={listUsesLevelStatus(kind)}
        showBudget={listUsesBudget(kind)}
      />

      <p className="text-subtle mt-3 mb-4 text-[13px]" role="status">
        {list.length} {list.length === 1 ? 'item' : 'items'}
        {list.length !== inScope.length && ` of ${inScope.length}`}
        {kind === 'scholarships' && ` · ${SEED_NOTICE}`}
      </p>

      <section
        className="grid grid-cols-[repeat(auto-fill,minmax(min(270px,100%),1fr))] gap-4"
        aria-label={TITLES[kind]}
      >
        {list.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
        {list.length === 0 &&
          (inScope.length === 0 ? (
            <EmptyState title="Nothing here yet">
              {kind === 'deadlines'
                ? 'Add a deadline to a program or scholarship and it shows up here.'
                : `Press "Add ${TYPE_META[addType].label.toLowerCase()}" to add the first one.`}
            </EmptyState>
          ) : (
            <EmptyState title="No match">No item matches these filters.</EmptyState>
          ))}
      </section>
    </>
  )
}
