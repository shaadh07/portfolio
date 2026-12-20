import { cn } from '../../utils/cn'

export default function PageHeader({
  title,
  actions,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        'sm:flex-row sm:items-center',
        'sm:justify-between',
        className
      )}
    >

      {/* Page Title */}

      <div className="min-w-0">

        <h1
          className="
            text-2xl font-extrabold
            tracking-tight text-foreground
            sm:text-[28px]
          "
        >
          {title}
        </h1>

      </div>

      {/* Page Actions */}

      {actions && (
        <div
          className="
            flex shrink-0 flex-wrap
            items-center gap-2
          "
        >
          {actions}
        </div>
      )}

    </div>
  )
}