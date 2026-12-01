import { DatabaseBackup } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useDialogs, useStore } from '@/store/useStore'
import { Logo } from './Logo'
import { NAV } from './nav'

export function Sidebar() {
  const { items, saved } = useStore()
  const { openBackup } = useDialogs()
  return (
    <aside className="border-sidebar-border bg-sidebar text-sidebar-foreground nav:flex sticky top-0 hidden h-dvh w-[250px] flex-none flex-col gap-1 border-r px-3.5 py-5">
      <Logo className="mb-4 px-2" />
      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon, count }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'focus-visible:ring-ring/50 flex h-11 items-center gap-2.5 rounded-xl px-3 font-semibold outline-none focus-visible:ring-3',
                isActive ? 'bg-primary text-on-primary' : 'text-secondary-foreground hover:bg-accent',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="size-5" aria-hidden="true" />
                {label}
                {count && (
                  <span
                    className={cn(
                      'num ml-auto rounded-full px-2 text-[12px]',
                      isActive ? 'bg-background/25' : 'bg-card text-subtle',
                    )}
                  >
                    {count(items)}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="flex-1" />
      <Separator className="my-2" />
      <Button variant="outline" className="justify-start" onClick={openBackup}>
        <DatabaseBackup aria-hidden="true" />
        Backup / restore
      </Button>
      <ThemeToggle />
      <p
        className={cn('px-2 pt-1 text-[13px]', saved ? 'text-subtle' : 'text-text-urgent font-semibold')}
        role="status"
      >
        {saved ? 'Saved in this browser.' : 'Could not save. Download a backup now.'}
      </p>
    </aside>
  )
}
