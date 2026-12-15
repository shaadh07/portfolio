
import { cn } from '../../utils/cn'

export default function PageHeader({
  title,
  description,
  actions,
  className,
}) {
  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-4',
        'sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="min-w-0">

        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[32px]">
          {title}
        </h1>

        {description && (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}

      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}

    </div>
  )
}
