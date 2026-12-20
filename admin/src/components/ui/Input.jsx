import { useId } from 'react'

import { cn } from '../../utils/cn'

export default function Input({
  label,
  error,
  helperText,
  icon: Icon,
  className,
  wrapperClassName,
  id,
  required,
  'aria-describedby': describedBy,
  ...props
}) {
  const generatedId = useId()

  const inputId = id || generatedId

  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`

  const descriptionIds = cn(
    describedBy,
    error ? errorId : helperText ? helperId : ''
  )

  return (
    <div
      className={cn(
        'min-w-0 space-y-1.5',
        wrapperClassName
      )}
    >

      {/* Input Label */}

      {label && (
        <label
          htmlFor={inputId}
          className="
            block text-xs font-semibold
            text-secondary
          "
        >

          {label}

          {required && (
            <span
              className="ml-1 text-danger"
              aria-hidden="true"
            >
              *
            </span>
          )}

        </label>
      )}

      {/* Input Container */}

      <div className="relative">

        {/* Input Icon */}

        {Icon && (
          <Icon
            size={16}
            strokeWidth={1.7}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute left-3 top-1/2
              -translate-y-1/2
              text-muted
            "
          />
        )}

        {/* Input Field */}

        <input
          {...props}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptionIds || undefined}
          className={cn(
            'glass-input',
            'h-10 w-full min-w-0',
            'rounded-control border',
            'px-3 text-base sm:text-sm',
            'text-foreground',
            'placeholder:text-muted/70',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2',
            'disabled:cursor-not-allowed',
            'disabled:opacity-40',

            error
              ? [
                  'border-danger/60',
                  'focus:border-danger',
                  'focus:ring-danger/15',
                ].join(' ')
              : [
                  'border-border',
                  'focus:border-info/60',
                  'focus:ring-info/15',
                ].join(' '),

            Icon && 'pl-10',

            className
          )}
        />

      </div>

      {/* Validation Error */}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-danger"
        >
          {error}
        </p>
      ) : helperText ? (

        /* Helper Text */

        <p
          id={helperId}
          className="text-xs text-muted"
        >
          {helperText}
        </p>

      ) : null}

    </div>
  )
}