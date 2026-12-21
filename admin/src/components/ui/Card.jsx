import { cn } from '../../utils/cn'

/* ========================================
   CARD COMPONENT
======================================== */

export default function Card({
  children,
  className,
  animated = false,
  hoverable = false,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        /* Glass Surface */

        'glass-panel',
        'min-w-0 rounded-panel',
        'text-foreground',

        /* Entrance Motion */

        animated && 'motion-panel',

        /* Interactive Motion */

        hoverable && [
          'motion-card',
          'focus-within:border-border-strong',
        ].join(' '),

        /* Custom Styles */

        className
      )}
    >
      {children}
    </div>
  )
}

/* ========================================
   CARD HEADER
======================================== */

export function CardHeader({
  children,
  className,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        'min-w-0',
        'border-b border-border',
        'px-4 py-3.5',

        className
      )}
    >
      {children}
    </div>
  )
}

/* ========================================
   CARD CONTENT
======================================== */

export function CardContent({
  children,
  className,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        'min-w-0 p-4',

        className
      )}
    >
      {children}
    </div>
  )
}

/* ========================================
   CARD FOOTER
======================================== */

export function CardFooter({
  children,
  className,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        'min-w-0',
        'border-t border-border',
        'px-4 py-3.5',

        className
      )}
    >
      {children}
    </div>
  )
}