
import Card, {
  CardContent,
} from '../ui/Card'

import { formatNumber } from '../../utils/formatters'

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  loading = false,
}) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col">

        {/* Card Header */}

        <div className="flex items-start justify-between gap-3">

          <h2 className="text-sm font-medium text-secondary">
            {title}
          </h2>

          {Icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-surface-muted text-secondary">

              <Icon
                size={20}
                strokeWidth={1.8}
                aria-hidden="true"
              />

            </div>
          )}

        </div>

        {/* Statistic Value */}

        <div className="mt-3">

          {loading ? (
            <div
              role="status"
              className="h-9 w-20 animate-pulse rounded-control bg-surface-muted"
            >
              <span className="sr-only">
                Loading {title}
              </span>
            </div>
          ) : (
            <p className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">
              {formatNumber(value)}
            </p>
          )}

        </div>

        {/* Description */}

        {description && (
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {description}
          </p>
        )}

      </CardContent>
    </Card>
  )
}
