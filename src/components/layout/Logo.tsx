import { NotebookTabs } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function Logo({ showName = true, className }: { showName?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        'focus-visible:ring-ring/50 flex items-center gap-2.5 rounded-xl text-lg font-bold outline-none focus-visible:ring-3',
        className,
      )}
      aria-label={showName ? undefined : 'Study Abroad Hub, dashboard'}
    >
      <span
        className="bg-primary text-on-primary grid size-9 flex-none place-items-center rounded-xl"
        aria-hidden="true"
      >
        <NotebookTabs className="size-5" />
      </span>
      {showName && <span>Study Abroad Hub</span>}
    </Link>
  )
}
