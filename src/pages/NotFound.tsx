import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/EmptyState'
import { Button } from '@/components/ui/button'

export function NotFound({ what = 'This page does not exist.' }: { what?: string }) {
  return (
    <div className="flex flex-col items-center">
      <EmptyState title="Not found">{what}</EmptyState>
      <Button asChild variant="outline">
        <Link to="/">Go to the dashboard</Link>
      </Button>
    </div>
  )
}
