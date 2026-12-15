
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
    <div className={cn('space-y-1.5', wrapperClassName)}>

      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-foreground"
        >
          {label}

          {required && (
            <span className="ml-1 text-danger">*</span>
          )}
        </label>
      )}

      <div className="relative">

        {Icon && (
          <Icon
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
        )}

        <input
          {...props}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptionIds || undefined}
          className={cn(
            'h-10 w-full rounded-control border',
            'glass-input px-3 text-sm text-foreground',
            'placeholder:text-muted',
            'transition-colors',
            'focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition-colors',
            'focus:ring-2 focus:ring-info/20',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error ? 'border-danger' : 'border-border',
            Icon && 'pl-10',
            className
          )}
        />

      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-danger"
        >
          {error}
        </p>
      ) : helperText ? (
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
