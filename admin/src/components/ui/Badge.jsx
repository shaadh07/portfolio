
import { cn } from '../../utils/cn'

const variants = {
  default: 'bg-surface-muted text-secondary',
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  info: 'bg-info-light text-info',
  outline: 'border border-border text-secondary',
}

export default function Badge({
  children,
  variant = 'default',
  dot = false,
  className,
  ...props
}) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-1.5',
        'rounded-full px-2.5 py-1',
        'text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current"
        />
      )}

      {children}
    </span>
  )
}
