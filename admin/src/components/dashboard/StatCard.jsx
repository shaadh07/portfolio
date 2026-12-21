import Card, {
  CardContent,
} from '../ui/Card'

import { cn } from '../../utils/cn'

import { formatNumber } from '../../utils/formatters'

/* ========================================
   STATISTICS CARD
======================================== */

export default function StatCard({
  title,
  value,
  icon: Icon,
  iconClassName = 'text-secondary',
  loading = false,
}) {
  return (
    <Card
      className="
        group h-full min-w-0
        transition-colors duration-100
        hover:border-border-strong
      "
    >

      <CardContent
        className="
          flex h-full min-h-[108px]
          flex-col justify-between
          gap-3
        "
      >

        {/* Statistic Header */}

        <div
          className="
            flex items-start
            justify-between gap-2
          "
        >

          <h2
            className="
              min-w-0 text-xs
              font-semibold leading-relaxed
              text-secondary
              transition-colors duration-100
              group-hover:text-foreground
            "
          >
            {title}
          </h2>

          {/* Statistic Icon */}

          {Icon && (
            <div
              className="
                flex h-7 w-7 shrink-0
                items-center justify-center
                rounded-control
                bg-white/[0.04]
                transition-colors duration-100
                group-hover:bg-white/[0.09]
              "
            >

              <Icon
                size={17}
                strokeWidth={1.7}
                aria-hidden="true"
                className={cn(
                  'shrink-0',
                  iconClassName
                )}
              />

            </div>
          )}

        </div>

        {/* Statistic Value */}

        <div>

          {loading ? (

            <div
              role="status"
              className="
                h-9 w-16 max-w-full
                animate-pulse
                rounded-control
                bg-white/[0.07]
              "
            >

              <span className="sr-only">
                Loading {title}
              </span>

            </div>

          ) : (

            <p
              className="
                text-[30px] font-medium
                leading-none tracking-tight
                text-foreground tabular-nums
                sm:text-[32px]
              "
            >
              {formatNumber(value)}
            </p>

          )}

        </div>

      </CardContent>

    </Card>
  )
}