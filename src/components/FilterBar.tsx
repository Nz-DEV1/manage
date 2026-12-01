import { Flag, GraduationCap, MapPin, Search, Wallet, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LEVELS, STATUSES, type Level, type Status } from '@/lib/types'
import { EMPTY_FILTERS } from '@/store/context'
import { useStore } from '@/store/useStore'

const ALL = '__all__'

interface FilterSelectProps {
  label: string
  icon: typeof Flag
  value: string
  options: readonly string[]
  onChange: (v: string) => void
}

function FilterSelect({ label, icon: Icon, value, options, onChange }: FilterSelectProps) {
  return (
    <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? '' : v)}>
      <SelectTrigger aria-label={label} className="bg-card w-full shadow-sm">
        <span className="flex min-w-0 items-center gap-2">
          <Icon className="text-subtle" aria-hidden="true" />
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value={ALL} className="min-h-10">
          {label}
        </SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o} className="min-h-10">
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

interface Props {
  countries: string[]
  showLevelStatus: boolean
  showBudget: boolean
}

export function FilterBar({ countries, showLevelStatus, showBudget }: Props) {
  const { filters, setFilters, clearFilters } = useStore()
  const active = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS)

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
      <label className="relative col-span-2 lg:col-span-1">
        <span className="sr-only">Search</span>
        <Search
          className="text-subtle pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={filters.q}
          onChange={(e) => setFilters({ q: e.target.value })}
          placeholder="Search name, organisation, notes…"
          className="bg-card pl-9 shadow-sm"
        />
      </label>
      <FilterSelect
        label="All countries"
        icon={MapPin}
        value={filters.country}
        options={countries}
        onChange={(country) => setFilters({ country })}
      />
      {showLevelStatus && (
        <>
          <FilterSelect
            label="All levels"
            icon={GraduationCap}
            value={filters.level}
            options={LEVELS}
            onChange={(level) => setFilters({ level: level as Level | '' })}
          />
          <FilterSelect
            label="All statuses"
            icon={Flag}
            value={filters.status}
            options={STATUSES}
            onChange={(status) => setFilters({ status: status as Status | '' })}
          />
        </>
      )}
      {showBudget && (
        <label className="relative">
          <span className="sr-only">Max budget per year</span>
          <Wallet
            className="text-subtle pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            type="number"
            min={0}
            inputMode="decimal"
            value={filters.maxBudget}
            onChange={(e) => setFilters({ maxBudget: e.target.value })}
            placeholder="Max / year"
            className="num bg-card pl-9 shadow-sm"
          />
        </label>
      )}
      {active && (
        <Button variant="ghost" onClick={clearFilters} className="justify-self-start">
          <X aria-hidden="true" />
          Clear filters
        </Button>
      )}
    </div>
  )
}
