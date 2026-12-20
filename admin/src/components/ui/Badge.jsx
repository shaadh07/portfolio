import { cn } from '../../utils/cn'

/* Badge Variants */

const variants = {
  default: 'bg-white/5 text-secondary',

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
        'rounded-md px-2 py-1',
        'whitespace-nowrap',
        'text-[11px] font-semibold',

        variants[variant],

        className
      )}
    >

      {dot && (
        <span
          aria-hidden="true"
          className="
            h-1.5 w-1.5 shrink-0
            rounded-full bg-current
          "
        />
      )}

      {children}

    </span>
  )
}