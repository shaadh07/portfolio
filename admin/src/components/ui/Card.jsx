
import { cn } from '../../utils/cn'

export default function Card({
  children,
  className,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-panel border border-border',
        'bg-surface shadow-panel',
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
        'border-b border-border px-5 py-4',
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
      className={cn('p-5', className)}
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
        'border-t border-border px-5 py-4',
        className
      )}
    >
      {children}
    </div>
  )
}
