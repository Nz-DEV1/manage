import { Award, Building2, Link2, type LucideIcon } from 'lucide-react'
import type { ItemType, Status } from './types'

export interface TypeMeta {
  label: string
  plural: string
  path: string
  icon: LucideIcon
  /** Classes for the coloured top border and the type text. */
  border: string
  text: string
  tile: string
}

export const TYPE_META: Record<ItemType, TypeMeta> = {
  program: {
    label: 'Program',
    plural: 'Programs',
    path: '/programs',
    icon: Building2,
    border: 'border-t-tone-program',
    text: 'text-tone-program',
    tile: 'tile-program',
  },
  scholarship: {
    label: 'Scholarship',
    plural: 'Scholarships',
    path: '/scholarships',
    icon: Award,
    border: 'border-t-tone-scholarship',
    text: 'text-text-scholarship',
    tile: 'tile-scholarship',
  },
  resource: {
    label: 'Resource',
    plural: 'Resources',
    path: '/resources',
    icon: Link2,
    border: 'border-t-tone-resource',
    text: 'text-subtle',
    tile: 'tile-resource',
  },
}

/** Status colours (spec 7.1): text class for labels, bg class for dots and bars. */
export const STATUS_META: Record<Status, { text: string; bg: string }> = {
  Interested: { text: 'text-subtle', bg: 'bg-muted-foreground' },
  Preparing: { text: 'text-text-scholarship', bg: 'bg-chart-3' },
  Applied: { text: 'text-primary', bg: 'bg-primary' },
  Accepted: { text: 'text-success', bg: 'bg-success' },
  Refused: { text: 'text-text-urgent', bg: 'bg-destructive' },
}
