import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useMemo } from 'react'
import { Controller, useForm, useWatch, type UseFormRegisterReturn } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { formatMoney, livingPerYear, totalPerYear } from '@/lib/calc'
import {
  emptyFormValues,
  formValuesToDraft,
  itemFormSchema,
  itemToFormValues,
  type ItemFormValues,
} from '@/lib/form'
import { STATUS_META, TYPE_META } from '@/lib/meta'
import { ITEM_TYPES, LEVELS, STATUSES, type Item, type ItemType } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useStore } from '@/store/useStore'

export type FormTarget = { mode: 'create'; type: ItemType } | { mode: 'edit'; id: string }

const NONE = '__none__'
const COMMON_CURRENCIES = ['EUR', 'USD', 'GBP', 'CAD', 'MRU', 'MAD', 'TND', 'XOF', 'TRY', 'JPY', 'CNY']

function uniq(values: (string | undefined)[]): string[] {
  const seen = new Map<string, string>()
  for (const v of values) {
    const t = v?.trim()
    if (t && !seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t)
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b))
}

interface FieldProps {
  id: string
  label: string
  wide?: boolean
  error?: string
  children: React.ReactNode
}

function Field({ id, label, wide, error, children }: FieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', wide && 'sm:col-span-2')}>
      <label htmlFor={id} className="text-subtle text-[13px] font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-text-urgent text-[13px] font-semibold">
          {error}
        </p>
      )}
    </div>
  )
}

/** Live-preview parse: empty, missing or invalid input counts as "not set". */
const N = (v: string | undefined) => {
  const t = (v ?? '').trim()
  return t === '' || !Number.isFinite(Number(t)) ? undefined : Number(t)
}

export function ItemFormDialog({ target, onClose }: { target: FormTarget | null; onClose: () => void }) {
  const { items, getItem, addItem, updateItem } = useStore()
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  const editing: Item | undefined = target?.mode === 'edit' ? getItem(target.id) : undefined
  const open = !!target && (target.mode === 'create' || !!editing)

  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: editing
      ? itemToFormValues(editing)
      : emptyFormValues(target?.mode === 'create' ? target.type : 'program'),
  })
  const { register, handleSubmit, setValue, control, setFocus, formState } = form
  const { errors } = formState
  const type = useWatch({ control, name: 'type' })

  const suggestions = useMemo(
    () => ({
      countries: uniq(items.map((i) => i.country)),
      categories: uniq(items.map((i) => (i.type === 'resource' ? i.category : undefined))),
      currencies: uniq([
        ...COMMON_CURRENCIES,
        ...items.map((i) => (i.type === 'program' ? i.currency : undefined)),
      ]),
    }),
    [items],
  )

  const onSubmit = handleSubmit((values) => {
    const draft = formValuesToDraft(values)
    const label = TYPE_META[draft.type].label
    if (editing) {
      const saved = updateItem(editing.id, draft)
      onClose()
      toast.success('Changes saved')
      if (saved && pathname !== `/item/${saved.id}`)
        navigate(`/item/${saved.id}`, { state: { from: pathname } })
    } else {
      const created = addItem(draft)
      onClose()
      toast.success(`${label} added`)
      navigate(`/item/${created.id}`, {
        state: { from: pathname.startsWith('/item/') ? (state as { from?: string } | null)?.from : pathname },
      })
    }
  })

  const text = (
    name: keyof ItemFormValues,
    label: string,
    opts: {
      wide?: boolean
      list?: string
      type?: string
      placeholder?: string
      mono?: boolean
      inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
    } = {},
  ) => {
    const id = `f-${name}`
    const err = errors[name]?.message
    const reg: UseFormRegisterReturn = register(name)
    return (
      <Field key={name} id={id} label={label} wide={opts.wide} error={err}>
        <Input
          id={id}
          type={opts.type ?? 'text'}
          list={opts.list}
          placeholder={opts.placeholder}
          inputMode={opts.inputMode}
          min={opts.type === 'number' ? 0 : undefined}
          step={opts.type === 'number' ? 'any' : undefined}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-error` : undefined}
          className={cn('bg-card', opts.mono && 'num')}
          autoComplete="off"
          {...reg}
        />
      </Field>
    )
  }

  const area = (name: keyof ItemFormValues, label: string) => (
    <Field key={name} id={`f-${name}`} label={label} wide>
      <Textarea id={`f-${name}`} rows={3} className="bg-card min-h-22" {...register(name)} />
    </Field>
  )

  const levelSelect = (
    <Field key="level" id="f-level" label="Level">
      <Controller
        control={control}
        name="level"
        render={({ field }) => (
          <Select value={field.value || NONE} onValueChange={(v) => field.onChange(v === NONE ? '' : v)}>
            <SelectTrigger id="f-level" className="bg-card w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={NONE} className="min-h-10">
                Not set
              </SelectItem>
              {LEVELS.map((l) => (
                <SelectItem key={l} value={l} className="min-h-10">
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </Field>
  )

  const statusSelect = (
    <Field key="status" id="f-status" label="Status">
      <Controller
        control={control}
        name="status"
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger id="f-status" className="bg-card w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s} className="min-h-10">
                  <span className={cn('size-2 rounded-full', STATUS_META[s].bg)} aria-hidden="true" />
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </Field>
  )

  const [tuition, livingMonth, currency] = useWatch({
    control,
    name: ['tuitionPerYear', 'livingPerMonth', 'currency'],
  })
  const costs = { tuitionPerYear: N(tuition), livingPerMonth: N(livingMonth) }

  const nameLabel = `${TYPE_META[type].label} name`

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-background max-h-[92dvh] gap-5 overflow-y-auto p-5 sm:max-w-2xl sm:p-6"
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          setFocus('name')
        }}
      >
        <DialogHeader>
          <DialogTitle className="pr-10 text-2xl font-bold">
            {editing
              ? `Edit ${TYPE_META[type].label.toLowerCase()}`
              : `Add ${TYPE_META[type].label.toLowerCase()}`}
          </DialogTitle>
          <DialogDescription className="text-subtle text-[13px]">
            Only the name is required. Enter saves, Escape closes.
          </DialogDescription>
        </DialogHeader>

        {!editing && (
          <div role="group" aria-label="Type" className="flex flex-wrap gap-2">
            {ITEM_TYPES.map((t) => {
              const { icon: Icon, label } = TYPE_META[t]
              const on = t === type
              return (
                <Button
                  key={t}
                  type="button"
                  variant={on ? 'default' : 'outline'}
                  aria-pressed={on}
                  onClick={() => setValue('type', t)}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </Button>
              )
            })}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {text('name', nameLabel, { wide: true })}
            {type === 'program' && (
              <>
                {text('university', 'University')}
                {text('country', 'Country', { list: 'dl-countries' })}
                {levelSelect}
                {text('language', 'Teaching language')}
                {text('currency', 'Currency', { list: 'dl-currencies', placeholder: 'EUR, USD, MRU…' })}
                {text('tuitionPerYear', 'Tuition / year', {
                  type: 'number',
                  inputMode: 'decimal',
                  mono: true,
                })}
                {text('livingPerMonth', 'Living cost / month', {
                  type: 'number',
                  inputMode: 'decimal',
                  mono: true,
                })}
                <p
                  className="bg-accent text-accent-foreground flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-xl px-3.5 py-3 text-[15px] sm:col-span-2"
                  aria-live="polite"
                >
                  <span>
                    Living <span className="num">{formatMoney(livingPerYear(costs), currency)}</span> / year
                    (month × 12)
                  </span>
                  <span>
                    Total / year{' '}
                    <span className="num font-semibold">{formatMoney(totalPerYear(costs), currency)}</span>
                  </span>
                </p>
                {text('deadline', 'Deadline', { type: 'date', mono: true })}
                {statusSelect}
                {area('requirements', 'Requirements (diplomas, grades, tests, documents)')}
                {area('potential', 'Potential (jobs, salary, chances)')}
                {text('website', 'Program website', {
                  wide: true,
                  inputMode: 'url',
                  placeholder: 'example.edu/program',
                })}
                {text('admissionUrl', 'Admission / application link', { wide: true, inputMode: 'url' })}
                {area('notes', 'Notes')}
              </>
            )}
            {type === 'scholarship' && (
              <>
                {text('provider', 'Provider')}
                {text('country', 'Country', { list: 'dl-countries' })}
                {levelSelect}
                {text('deadline', 'Deadline', { type: 'date', mono: true })}
                {statusSelect}
                {area('covers', 'What it covers')}
                {area('eligibility', 'Eligibility')}
                {text('url', 'Official link', { wide: true, inputMode: 'url' })}
                {area('notes', 'Notes')}
              </>
            )}
            {type === 'resource' && (
              <>
                {text('category', 'Category', {
                  list: 'dl-categories',
                  placeholder: 'Admission portal, Language test…',
                })}
                {text('country', 'Country', { list: 'dl-countries' })}
                {text('url', 'Link', { wide: true, inputMode: 'url' })}
                {area('notes', 'Notes')}
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button type="submit">
              <Check aria-hidden="true" />
              Save
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>

        <datalist id="dl-countries">
          {suggestions.countries.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <datalist id="dl-categories">
          {suggestions.categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <datalist id="dl-currencies">
          {suggestions.currencies.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </DialogContent>
    </Dialog>
  )
}
