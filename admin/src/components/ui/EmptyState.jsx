
import { FolderOpen } from 'lucide-react'
import { cn } from '../../utils/cn'
import Button from './Button'

export default function EmptyState({
  icon: Icon = FolderOpen,
  title = 'No data available',
  description,
  actionLabel,
  actionIcon,
  onAction,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center',
        'px-6 py-14 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-panel bg-surface-muted">

        <Icon
          size={26}
          className="text-muted"
          aria-hidden="true"
        />

      </div>

      <h3 className="text-base font-semibold text-foreground">
        {title}
      </h3>

      {description && (
        <p className="mt-2 max-w-sm text-sm text-muted">
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <Button
          icon={actionIcon}
          onClick={onAction}
          className="mt-5"
        >
          {actionLabel}
        </Button>
      )}

    </div>
  )
}
