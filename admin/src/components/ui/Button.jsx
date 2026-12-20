import { LoaderCircle } from 'lucide-react'

import { cn } from '../../utils/cn'

/* Button Variants */

const variants = {
  primary: `
    border border-transparent
    bg-primary text-primary-foreground
    hover:bg-primary-hover
    active:opacity-90
  `,

  secondary: `
    border border-white/10
    bg-white/10 text-foreground
    hover:bg-white/15
    active:bg-white/5
  `,

  outline: `
    border border-border
    bg-white/5 text-secondary
    hover:border-border-strong
    hover:bg-white/10
    hover:text-foreground
  `,

  ghost: `
    border border-transparent
    text-secondary
    hover:bg-white/10
    hover:text-foreground
  `,

  danger: `
    border border-danger/20
    bg-danger-light text-danger
    hover:bg-danger/20
  `,
}

/* Button Sizes */

const sizes = {
  sm: 'h-8 px-3 text-xs',

  md: 'h-9 px-3.5 text-xs',

  lg: 'h-11 px-5 text-sm',

  icon: 'h-9 w-9',
}

/* Button Component */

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
        'inline-flex shrink-0',
        'items-center justify-center gap-2',
        'rounded-control whitespace-nowrap',
        'font-semibold',
        'transition-all duration-200',
        'disabled:pointer-events-none',
        'disabled:opacity-40',

        variants[variant],
        sizes[size],
        className
      )}
    >

      {/* Loading Icon */}

      {loading ? (
        <LoaderCircle
          size={15}
          strokeWidth={1.8}
          className="shrink-0 animate-spin"
          aria-hidden="true"
        />
      ) : Icon ? (
        <Icon
          size={15}
          strokeWidth={1.8}
          className="shrink-0"
          aria-hidden="true"
        />
      ) : null}

      {children}

    </button>
  )
}