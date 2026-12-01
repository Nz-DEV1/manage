import { Award, Building2, CalendarClock, LayoutDashboard, Link2, type LucideIcon } from 'lucide-react'
import { upcomingDeadlines } from '@/lib/calc'
import type { Item } from '@/lib/types'

export interface NavEntry {
  to: string
  label: string
  icon: LucideIcon
  count?: (items: Item[]) => number
}

export const NAV: NavEntry[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  {
    to: '/programs',
    label: 'Programs',
    icon: Building2,
    count: (i) => i.filter((x) => x.type === 'program').length,
  },
  {
    to: '/scholarships',
    label: 'Scholarships',
    icon: Award,
    count: (i) => i.filter((x) => x.type === 'scholarship').length,
  },
  {
    to: '/resources',
    label: 'Resources',
    icon: Link2,
    count: (i) => i.filter((x) => x.type === 'resource').length,
  },
  { to: '/deadlines', label: 'Deadlines', icon: CalendarClock, count: (i) => upcomingDeadlines(i).length },
]
