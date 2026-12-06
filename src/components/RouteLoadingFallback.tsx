import { Spinner } from '@/components/ui/Spinner'

export function RouteLoadingFallback() {
  return (
    <div role="status" aria-live="polite" aria-label="Loading page">
      <Spinner />
      <span className="sr-only">Loading page</span>
    </div>
  )
}
