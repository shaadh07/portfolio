import { LoaderCircle } from 'lucide-react'

import { cn } from '../../utils/cn'

/* ========================================
   BUTTON VARIANTS
======================================== */

const variants = {
  /* Primary */

  primary: `
    border border-transparent
    bg-primary
    text-primary-foreground

    enabled:hover:bg-primary-hover
    enabled:active:opacity-90
  `,

  /* Secondary */

  secondary: `
    border border-white/10
    bg-white/10
    text-foreground

    enabled:hover:border-white/15
    enabled:hover:bg-white/15
    enabled:active:bg-white/5
  `,

  /* Outline */

  outline: `
    border border-border
    bg-white/5
    text-secondary

    enabled:hover:border-border-strong
    enabled:hover:bg-white/10
    enabled:hover:text-foreground

    enabled:active:bg-white/[0.07]
  `,

  /* Ghost */

  ghost: `
    border border-transparent
    bg-transparent
    text-secondary

    enabled:hover:bg-white/[0.08]
    enabled:hover:text-foreground

    enabled:active:bg-white/5
  `,

  /* Danger */

  danger: `
    border border-danger/20
    bg-danger-light
    text-danger

    enabled:hover:border-danger/30
    enabled:hover:bg-danger/20

    enabled:active:bg-danger/10
  `,
}

/* ========================================
   BUTTON SIZES
======================================== */

const sizes = {
  sm: 'h-8 px-3 text-xs',

  md: 'h-9 px-3.5 text-xs',

  lg: 'h-11 px-5 text-sm',

  icon: 'h-9 w-9',
}

/* ========================================
   ICON SIZES
======================================== */

const iconSizes = {
  sm: 14,
  md: 15,
  lg: 17,
  icon: 17,
}

/* ========================================
   BUTTON COMPONENT
======================================== */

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
  const isDisabled = disabled || loading

  const iconSize = iconSizes[size] || 15

  return (
    <button
      {...props}
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={cn(
        /* Layout */

        'group/button relative',
        'inline-flex shrink-0',
        'items-center justify-center',
        'gap-2 whitespace-nowrap',

        /* Appearance */

        'rounded-control',
        'font-semibold',
        'select-none',

        /* Interaction */

        'touch-manipulation',

        /* Disabled State */

        'disabled:cursor-not-allowed',

        loading
          ? 'disabled:opacity-70'
          : 'disabled:opacity-40',

        /* Loading State */

        loading && 'disabled:cursor-wait',

        /* Variant and Size */

        variants[variant] || variants.primary,
        sizes[size] || sizes.md,

        /* Custom Styles */

        className
      )}
    >

      {/* ====================================
          BUTTON ICON
      ==================================== */}

      {Icon && (
        <span
          className="
            inline-flex shrink-0
            items-center justify-center
          "
          aria-hidden="true"
        >

          {loading ? (

            <LoaderCircle
              size={iconSize}
              strokeWidth={1.8}
              className="
                shrink-0
                motion-safe:animate-spin
              "
            />

          ) : (

            <Icon
              size={iconSize}
              strokeWidth={1.8}
              className={cn(
                'shrink-0',

                !isDisabled && [
                  'motion-safe:transition-transform',
                  'motion-safe:duration-150',
                  'motion-safe:ease-out',
                  'motion-safe:group-hover/button:scale-105',
                ].join(' ')
              )}
            />

          )}

        </span>
      )}

      {/* ====================================
          BUTTON CONTENT
      ==================================== */}

      {children != null && (
        <span
          className={cn(
            'inline-flex min-w-0',
            'items-center justify-center',
            'gap-2',

            loading && !Icon && 'opacity-0'
          )}
        >
          {children}
        </span>
      )}

      {/* ====================================
          LOADING WITHOUT ICON
      ==================================== */}

      {loading && !Icon && (
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            flex items-center justify-center
          "
        >

          <LoaderCircle
            size={iconSize}
            strokeWidth={1.8}
            className="
              shrink-0
              motion-safe:animate-spin
            "
          />

        </span>
      )}

    </button>
  )
}