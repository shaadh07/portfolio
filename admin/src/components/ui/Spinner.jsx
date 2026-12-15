
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

const sizes = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 40,
}

export default function Spinner({
  size = 'md',
  label = 'Loading...',
  fullPage = false,
  className,
}) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-center justify-center gap-3',
        fullPage && 'min-h-screen flex-col admin-glass-background',
        className
      )}
    >
      <LoaderCircle
        size={sizes[size] || sizes.md}
        className="animate-spin text-primary"
        aria-hidden="true"
      />

      {label ? (
        <span className="text-sm text-muted">
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  )
}
