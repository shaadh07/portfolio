import { cn } from '../../utils/cn'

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
        'glass-panel',
        'min-w-0 rounded-panel',
        'text-foreground',

        animated && 'motion-panel',
        hoverable && 'motion-card',

        className
      )}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  children,
  className,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        'px-4 py-3.5',
        'border-b border-border',
        className
      )}
    >
      {children}
    </div>
  )
}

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

export function CardFooter({
  children,
  className,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        'border-t border-border',
        'px-4 py-3.5',
        className
      )}
    >
      {children}
    </div>
  )
}