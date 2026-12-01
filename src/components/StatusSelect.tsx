import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { STATUS_META } from '@/lib/meta'
import { STATUSES, type Status } from '@/lib/types'
import { cn } from '@/lib/utils'

interface Props {
  value: Status
  onChange: (s: Status) => void
  id?: string
  className?: string
  'aria-label'?: string
}

export function StatusSelect({ value, onChange, id, className, ...rest }: Props) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Status)}>
      <SelectTrigger
        id={id}
        aria-label={rest['aria-label']}
        className={cn('min-w-40 font-semibold', className)}
      >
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
  )
}
