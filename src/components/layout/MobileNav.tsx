import { DatabaseBackup } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useDialogs, useStore } from '@/store/useStore'
import { Logo } from './Logo'
import { NAV } from './nav'

export function MobileNav() {
  const { openBackup } = useDialogs()
  const { saved } = useStore()
  return (
    <header className="border-sidebar-border bg-sidebar nav:hidden sticky top-0 z-30 border-b">
      <div className="flex items-center gap-1 px-3 py-2">
        <Logo showName={false} className="mr-1" />
        <nav aria-label="Main" className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'focus-visible:ring-ring/50 flex h-11 flex-none items-center gap-1.5 rounded-xl px-3 text-[15px] font-semibold outline-none focus-visible:ring-3 focus-visible:ring-inset',
                  isActive ? 'bg-primary text-on-primary' : 'text-secondary-foreground hover:bg-accent',
                )
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={openBackup} aria-label="Backup / restore">
              <DatabaseBackup />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Backup / restore</TooltipContent>
        </Tooltip>
        <ThemeToggle compact />
      </div>
      {!saved && (
        <p role="status" className="text-text-urgent px-4 pb-2 text-[13px] font-semibold">
          Could not save. Download a backup now.
        </p>
      )}
    </header>
  )
}
