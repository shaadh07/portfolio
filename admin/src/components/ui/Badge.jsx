
import { cn } from '../../utils/cn'

const variants = {
  default: 'border border-white/50 bg-white/40 text-secondary',
  success: 'border border-success/15 bg-success/10 text-success',
  warning: 'border border-warning/15 bg-warning/10 text-warning',
  danger: 'border border-danger/15 bg-danger/10 text-danger',
  info: 'border border-info/15 bg-info/10 text-info',
  outline: 'border border-border bg-white/25 text-secondary',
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
