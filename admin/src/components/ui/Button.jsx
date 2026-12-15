
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

const variants = {
  primary:
    'bg-primary text-primary-foreground shadow-panel hover:bg-primary-hover',

  secondary:
    'border border-white/50 bg-white/40 text-foreground hover:bg-white/70',

  outline:
    'border border-border bg-white/25 text-foreground hover:bg-white/60',

  ghost:
    'text-secondary hover:bg-surface-muted hover:text-foreground',

  danger:
    'bg-danger text-white hover:bg-red-700',
}

const sizes = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-sm',
  icon: 'h-10 w-10',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2',
        'rounded-control font-medium transition-colors',
        'disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {loading ? (
        <LoaderCircle
          size={16}
          className="animate-spin"
          aria-hidden="true"
        />
      ) : Icon ? (
        <Icon size={16} aria-hidden="true" />
      ) : null}

      {children}
    </button>
  )
}
